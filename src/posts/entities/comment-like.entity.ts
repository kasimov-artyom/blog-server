import {
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn
} from 'typeorm';
import { UserEntity } from 'src/users/entities/user.entity';
import { CommentEntity } from './comment.entity';

@Entity({ name: 'comment_likes' })
export class CommentLikeEntity {
  @PrimaryColumn()
  commentId: string;

  @PrimaryColumn()
  userId: string;

  @ManyToOne(() => CommentEntity, (comment) => comment.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'commentId' })
  comment!: CommentEntity;

  @ManyToOne(() => UserEntity, (user) => user.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: UserEntity;

  @CreateDateColumn()
  createdAt: Date;
}
