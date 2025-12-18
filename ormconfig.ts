import { DataSource } from 'typeorm';
import { UserEntity } from 'src/users/entities/user.entity';
import 'dotenv/config';
import { PostEntity } from 'src/posts/entities/post.entity';
import { PostLikeEntity } from 'src/posts/entities/post-like.entity';
import { ViewEntity } from 'src/posts/entities/view.entity';
import { SubscriptionEntity } from 'src/users/entities/subscription.entity';
import { TagScoreEntity } from 'src/users/entities/tag-score.entity';
import { CommentEntity } from 'src/posts/entities/comment.entity';
import { CommentLikeEntity } from 'src/posts/entities/comment-like.entity';

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  entities: [
    UserEntity,
    PostEntity,
    PostLikeEntity,
    ViewEntity,
    SubscriptionEntity,
    TagScoreEntity,
    CommentEntity,
    CommentLikeEntity,
  ],
  migrations: ['src/migrations/*.ts'],
});
