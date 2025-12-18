import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PostEntity } from './entities/post.entity';
import {
  IsNull,
  Not,
  Repository,
} from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { CommentEntity } from './entities/comment.entity';
import { CreateCommentDTO } from './dto/create-comment.dto';
import { UpdateCommentDTO } from './dto/update-comment.dto';
import { CommentLikeEntity } from './entities/comment-like.entity';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(PostEntity)
    private readonly postsRepository: Repository<PostEntity>,
    @InjectRepository(CommentEntity)
    private readonly commentsRepository: Repository<CommentEntity>,
    @InjectRepository(CommentLikeEntity)
    private readonly commentLikesRepository: Repository<CommentLikeEntity>,
  ) {}

  async create(
    postId: string,
    userId: string,
    commentFields: CreateCommentDTO,
  ): Promise<CommentEntity> {
    const postExists = await this.postsRepository.existsBy({ id: postId, publishedAt: Not(IsNull()) });

    if (!postExists) {
      throw new NotFoundException('Post not found');
    }

    return this.commentsRepository.save({
      postId,
      author: { id: userId },
      text: commentFields.text,
    });
  }

  async getRoot(take: number, skip: number): Promise<CommentEntity[]> {
    const comments = await this.postsRepository.createQueryBuilder()
      .select('comment')
      .from(CommentEntity, 'comment')
      .where('comment.parent is null')
      .take(take)
      .skip(skip)
      .leftJoinAndSelect('comment.author', 'author')
      .leftJoinAndSelect('comment.replies', 'replies')
      .loadRelationCountAndMap('comment.likes', 'comment.likes')
      .leftJoinAndSelect('replies.author', 'replies_author')
      .loadRelationCountAndMap('replies.likes', 'replies.likes')
      .getMany();

    return comments;
  }

  async reply(
    postId: string,
    commentId: string,
    userId: string,
    commentFields: CreateCommentDTO,
  ): Promise<CommentEntity> {
    const post = await this.postsRepository.existsBy({ id: postId });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    const comment = await this.commentsRepository.findOne({
      where: {
        id: commentId,
        post: { id: postId },
      },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    return this.commentsRepository.save({
      post: { id: postId },
      parent: comment,
      author: { id: userId },
      text: commentFields.text,
    });
  }

  async getReplies(postId: string, commentId: string): Promise<CommentEntity[]> {
    const commentExists = await this.commentsRepository.existsBy({ id: commentId });
    if (!commentExists) {
      throw new NotFoundException('Comment not found');
    }

    const replies = await this.commentsRepository.createQueryBuilder()
      .select('comment')
      .from(CommentEntity, 'comment')
      .where('comment.parent.id = :commentId and comment.post.id = :postId', { commentId, postId })
      .leftJoinAndSelect('comment.author', 'author')
      .loadRelationCountAndMap('comment.likes', 'comment.likes')
      .getMany();

    return replies;
  }

  async delete(postId: string, commentId: string, userId: string): Promise<void> {
    const comment = await this.commentsRepository.findOne({
      select: {
        authorId: true,
      },
      where: {
        id: commentId,
        post: { id: postId },
      },
    });

    const isAuthor = userId === comment.authorId;
    if (!isAuthor) {
      throw new ForbiddenException('Only the author can delete this comment');
    }

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    comment.authorId = null;
    comment.text = '[deleted comment]';
    await this.commentsRepository.manager.transaction(async (transactionalEntityManager) => {
      await transactionalEntityManager.delete(CommentLikeEntity, { commentId });
      await transactionalEntityManager.save(CommentEntity, comment);
    });
  }

  async edit(
    postId: string,
    commentId: string,
    userId: string,
    commentFields: UpdateCommentDTO,
  ): Promise<void> {
    const comment = await this.commentsRepository.findOne({
      where: {
        id: commentId,
        post: { id: postId },
      },
      select: {
        authorId: true,
      },
    });

    const isAuthor = userId === comment.authorId;
    if (!isAuthor) {
      throw new ForbiddenException('Only the author can edit this comment');
    }

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    comment.text = commentFields.text;
    await comment.save();
  }

  async like(
    postId: string,
    commentId: string,
    userId: string,
  ): Promise<void> {
    const comment = await this.commentsRepository.findOne({
      where: {
        id: commentId,
        post: { id: postId },
      },
      select: {
        authorId: true,
      },
    });

    if (comment.authorId === null) {
      throw new BadRequestException('You can\'t like a deleted comment');
    }

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    await this.commentLikesRepository.save({ commentId, userId });
  }

  async unlike(
    postId: string,
    commentId: string,
    userId: string,
  ): Promise<void> {
    const comment = await this.commentsRepository.findOne({
      where: {
        id: commentId,
        post: { id: postId },
      },
      select: {
        authorId: true,
      },
    });

    if (comment.authorId === null) {
      throw new BadRequestException('You can\'t unlike a deleted comment');
    }

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    await this.commentLikesRepository.delete({ commentId, userId });
  }
}
