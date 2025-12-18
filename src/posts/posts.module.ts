import { Module } from '@nestjs/common';
import { PostsService } from './posts.service';
import { PostsController } from './posts.controller';
import { PostEntity } from './entities/post.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from 'src/auth/auth.module';
import { UsersModule } from 'src/users/users.module';
import { PostLikeEntity } from './entities/post-like.entity';
import { ViewEntity } from './entities/view.entity';
import { TagScoreEntity } from 'src/users/entities/tag-score.entity';
import { CommentEntity } from './entities/comment.entity';
import { CommentLikeEntity } from './entities/comment-like.entity';
import { CommentsService } from './comments.service';

@Module({
  imports: [TypeOrmModule.forFeature([
    PostEntity,
    PostLikeEntity,
    ViewEntity,
    TagScoreEntity,
    CommentEntity,
    CommentLikeEntity,
  ]), AuthModule, UsersModule],
  providers: [PostsService, CommentsService],
  controllers: [PostsController],
})

export class PostsModule {}
