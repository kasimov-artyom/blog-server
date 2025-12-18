import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PostEntity } from './entities/post.entity';
import {
  In,
  IsNull,
  LessThan,
  Not,
  Repository,
} from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { CreatePostDTO } from './dto/create-post.dto';
import { UsersService } from 'src/users/users.service';
import { instanceToPlain } from 'class-transformer';
import { ViewEntity } from './entities/view.entity';
import { PostLikeEntity } from './entities/post-like.entity';
import { SearchOptions } from './dto/search-posts.dto';
import { TagScoreEntity } from 'src/users/entities/tag-score.entity';
import { Cron, CronExpression } from '@nestjs/schedule';
import { RECYCLE_BIN_RETENTION_PERIOD } from 'src/common/constants/constants';

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(PostEntity)
    private readonly postsRepository: Repository<PostEntity>,
    @InjectRepository(ViewEntity)
    private readonly viewsRepository: Repository<ViewEntity>,
    @InjectRepository(PostLikeEntity)
    private readonly likesRepository: Repository<PostLikeEntity>,
    @InjectRepository(TagScoreEntity)
    private readonly scoresRepository: Repository<TagScoreEntity>,
    private readonly usersService: UsersService,
  ) {}

  async create(postFields: CreatePostDTO, userId: string): Promise<PostEntity> {
    const createData = instanceToPlain(postFields);
    createData.authorId = userId;
    createData.coAuthors = await this.formatCoAuthors(postFields.coAuthorIds, userId);
    createData.tags = createData.tags.map((tag) => tag.toLowerCase());

    return this.postsRepository.save(createData);
  }

  async get(take: number, skip: number): Promise<PostEntity[]> {
    const posts = await this.postsRepository.createQueryBuilder()
      .select([
        'post.id',
        'post.title',
        'post.cover',
        'post.tags',
        'post.views',
        'post.publishedAt',
        'post.updatedAt',
      ])
      .from(PostEntity, 'post')
      .where('post.publishedAt is not null')
      .orderBy('post.publishedAt', 'DESC')
      .take(take)
      .skip(skip)
      .leftJoinAndSelect('post.author', 'users')
      .loadRelationCountAndMap('post.likes', 'post.likes')
      .getMany();

    return posts;
  }

  async search(options: SearchOptions, take: number, skip: number): Promise<PostEntity[]> {
    const posts = await this.postsRepository.createQueryBuilder()
      .select([
        'post.id',
        'post.title',
        'post.cover',
        'post.tags',
        'post.views',
        'post.publishedAt',
        'post.updatedAt',
      ])
      .addSelect(`
        CASE
          WHEN post.title ilike :title and post.tags && :tags THEN 1
          WHEN post.title ilike :title THEN 2
          WHEN post.tags && :tags THEN 3
          ELSE 4
        END
      `, 'rank')
      .addSelect('array_length(array_intersect(post.tags, :tags), 1)', 'rank_tags')
      .setParameter('title', options.title && `%${options.title}%`)
      .setParameter('tags', options.tags)
      .from(PostEntity, 'post')
      .where('post.publishedAt is not null and (post.title ilike :title or post.tags && :tags)')
      .orderBy('rank', 'ASC')
      .addOrderBy('rank_tags', 'DESC')
      .take(take)
      .skip(skip)
      .leftJoinAndSelect('post.author', 'users')
      .leftJoinAndSelect('post.coAuthors', 'co_authors')
      .loadRelationCountAndMap('post.likes', 'post.likes')
      .getMany();

    return posts;
  }

  async getRecommended(userId: string): Promise<PostEntity[]> {
    const posts = await this.postsRepository.createQueryBuilder()
      .select([
        'post.id',
        'post.title',
        'post.cover',
        'post.tags',
        'post.views',
        'post.publishedAt',
        'post.updatedAt',
      ])
      .addSelect(`(select sum(scores.score) from scores where "userId" = :userId and tag = any(post.tags))`, 'rank_tags')
      .addSelect(`
        CASE
          WHEN (post.author.id in (select "authorId" from subscriptions where "userId" = :userId)) THEN 1
          ELSE 0
        END
      `, 'rank_author')
      .setParameter('userId', userId)
      .from(PostEntity, 'post')
      .where(`
        (post.publishedAt is not null)
        and (post.id not in (select "postId" from views where "userId" = :userId))
      `)
      .orderBy('rank_tags', 'DESC')
      .addOrderBy('rank_author', 'DESC')
      .take(50)
      .leftJoinAndSelect('post.author', 'users')
      .leftJoinAndSelect('post.coAuthors', 'co_authors')
      .loadRelationCountAndMap('post.likes', 'post.likes')
      .getMany();

    return posts;
  }

  async getDeleted(userId: string, take: number, skip: number): Promise<PostEntity[]> {
    const posts = await this.postsRepository.createQueryBuilder()
      .select([
        'post.id',
        'post.title',
        'post.cover',
        'post.tags',
        'post.views',
        'post.publishedAt',
        'post.updatedAt',
      ])
      .withDeleted()
      .from(PostEntity, 'post')
      .where('post.author.id = :userId and post.deletedAt is not null', { userId })
      .orderBy('post.deletedAt', 'DESC')
      .take(take)
      .skip(skip)
      .loadRelationCountAndMap('post.likes', 'post.likes')
      .getMany();

    return posts;
  }

  async getDrafts(userId: string, take: number, skip: number): Promise<PostEntity[]> {
    const posts = await this.postsRepository.find({
      select: {
        id: true,
        title: true,
        cover: true,
        tags: true,
        updatedAt: true,
      },
      where: {
        author: {
          id: userId,
        },
        publishedAt: IsNull(),
      },
      take: take,
      skip: skip,
    });

    return posts;
  }

  async getOne(postId: string, userId?: string): Promise<PostEntity> {
    const post = await this.postsRepository.createQueryBuilder()
      .select('post')
      .from(PostEntity, 'post')
      .withDeleted()
      .where('post.id = :postId and (post.deletedAt is null or post.author.id = :userId)', { postId, userId })
      .leftJoinAndSelect('post.author', 'users')
      .leftJoinAndSelect('post.coAuthors', 'co_authors')
      .loadRelationCountAndMap('post.likes', 'post.likes')
      .getOne();

    const isPublished = post?.publishedAt;
    const isAuthor = post?.author.id === userId;
    const isCoAuthor = post?.coAuthors.find((coAuthor) => coAuthor.id === userId);

    if (!post || (!isPublished && !isAuthor && !isCoAuthor)) {
      throw new NotFoundException('Post not found');
    }

    if (!post.deletedAt && post.publishedAt) {
      await this.addView(postId, userId);
    }

    return post;
  }

  async edit(postId: string, postFields: CreatePostDTO, userId: string): Promise<PostEntity> {
    const post = await this.postsRepository.findOne({
      where: { id: postId },
      select: {
        id: true,
        publishedAt: true,
        authorId: true,
        coAuthors: {
          id: true,
        },
      },
      relations: {
        coAuthors: true,
      },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    const isPublished = post.publishedAt;
    const isAuthor = post.authorId === userId;
    const isCoAuthor = post.coAuthors.find((coAuthor) => coAuthor.id === userId);

    if (!isAuthor && !isCoAuthor) {
      if (post.publishedAt) {
        throw new ForbiddenException('Only the author can edit this post');
      } else {
        throw new NotFoundException('Post not found');
      }
    }

    if (isPublished) {
      throw new BadRequestException('You can\'t update a published post');
    }

    const updateData = instanceToPlain(postFields);
    delete updateData.coAuthorIds;
    if (isAuthor) {
      updateData.coAuthors = await this.formatCoAuthors(postFields.coAuthorIds, userId);
    }
    updateData.id = postId;
    updateData.tags = updateData.tags?.map((tag) => tag.toLowerCase());

    return this.postsRepository.save(updateData);
  }

  async delete(postId: string, userId: string): Promise<void> {
    const post = await this.postsRepository.findOne({
      where: { id: postId },
      select: {
        authorId: true,
      },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    const isAuthor = post.authorId === userId;
    if (!isAuthor) {
      if (post.publishedAt) {
        throw new ForbiddenException('Only the author can delete this post');
      } else {
        throw new NotFoundException('Post not found');
      }
    }

    await this.postsRepository.softDelete({ id: postId });
  }

  async publish(postId: string, userId: string): Promise<void> {
    const post = await this.postsRepository.findOne({
      where: { id: postId },
      select: {
        id: true,
        publishedAt: true,
        authorId: true,
      },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (post.publishedAt) {
      throw new BadRequestException('This post is already published');
    }

    const isAuthor = userId === post.authorId;
    if (!isAuthor) {
      throw new NotFoundException('Post not found');
    }

    post.publishedAt = new Date();
    await this.postsRepository.save(post);
  }

  async restore(postId: string, userId: string): Promise<void> {
    const post = await this.postsRepository.findOne({
      select: {
        authorId: true,
        deletedAt: true,
        publishedAt: true,
      },
      where: {
        id: postId,
      },
      withDeleted: true,
    });

    const isAuthor = userId === post.authorId;
    if (!post || (!isAuthor && !post.publishedAt)) {
      throw new NotFoundException('Post not found');
    }

    if (!isAuthor) {
      throw new ForbiddenException('Only the author can restore this post');
    }

    if (!post.deletedAt) {
      throw new BadRequestException('This post is not deleted');
    }

    await this.postsRepository.restore({ id: postId });
  }

  async like(postId: string, userId: string): Promise<void> {
    const post = await this.postsRepository.findOne({
      where: { id: postId, publishedAt: Not(IsNull()) },
      select: {
        id: true,
        tags: true,
      },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    const like = { postId, userId };
    const likeExists = await this.likesRepository.findOneBy(like);

    if (!likeExists) {
      const existingTagScores = await this.scoresRepository.find({
        where: {
          userId,
          tag: In(post.tags),
        },
        select: {
          tag: true,
          userId: true,
          score: true,
        },
      });
      const updatedExistingTagScores = existingTagScores.map((tag) => {
        tag.score += 1;

        return tag;
      });
      const newTagScores = post.tags
        .filter((tag) => {
          return !existingTagScores.find((existingScore) => tag === existingScore.tag);
        })
        .map((tag) => ({ userId, tag, score: 1 }));
      const allTagScores = [...updatedExistingTagScores, ...newTagScores];

      await this.likesRepository.manager.transaction(async (transactionalEntityManager) => {
        await transactionalEntityManager.save(PostLikeEntity, like);
        await transactionalEntityManager.save(TagScoreEntity, allTagScores);
      });
    }
  }

  async unlike(postId: string, userId: string): Promise<void> {
    const post = await this.postsRepository.findOne({
      where: { id: postId, publishedAt: Not(IsNull()) },
      select: {
        id: true,
        tags: true,
      },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    await this.likesRepository.manager.transaction(async (transactionalEntityManager) => {
      const res = await transactionalEntityManager.delete(PostLikeEntity, { postId, userId });
      if (res.affected !== 0) {
        await transactionalEntityManager.getRepository(TagScoreEntity).createQueryBuilder()
          .update()
          .set({ score: () => 'score - 1' })
          .where({ tag: In(post.tags) })
          .execute();
      }
    });
  }

  private async addView(postId: string, userId: string, incCount: boolean = true) {
    if (incCount) {
      await this.postsRepository.update({ id: postId }, {
        views: () => 'views + 1',
        updatedAt: () => '"updatedAt"',
      });
    }
    if (userId) {
      const viewData = { postId, userId };
      await this.viewsRepository.save(viewData);
    }
  }

  private async formatCoAuthors(coAuthorIds: string[], userId: string): Promise<{id: string}[]> {
    if (coAuthorIds?.length > 0) {
      if (coAuthorIds.includes(userId)) {
        throw new BadRequestException([`Co-author ${userId} is also an author`]);
      }

      const invalidAuthors = await this.usersService.checkIds(coAuthorIds);
      if (invalidAuthors.length > 0) {
        throw new NotFoundException(invalidAuthors.map((id) => `Co-author ${id} not found`));
      }
    }

    return coAuthorIds?.map((id) => ({ id }));
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async deleteSoftDeleted() {
    await this.postsRepository.delete({
      deletedAt: LessThan(new Date(Date.now() - RECYCLE_BIN_RETENTION_PERIOD)),
    });
  }
}
