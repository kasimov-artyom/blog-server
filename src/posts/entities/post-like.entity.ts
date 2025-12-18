import {
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn
} from 'typeorm';
import { PostEntity } from './post.entity';
import { UserEntity } from 'src/users/entities/user.entity';

@Entity({ name: 'post_likes' })
export class PostLikeEntity {
  @PrimaryColumn()
  postId: string;

  @PrimaryColumn()
  userId: string;

  @ManyToOne(() => PostEntity, (post) => post.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'postId' })
  post!: PostEntity;

  @ManyToOne(() => UserEntity, (user) => user.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: UserEntity;

  @CreateDateColumn()
  createdAt: Date;
}
