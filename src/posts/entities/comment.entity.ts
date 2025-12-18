import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany
} from 'typeorm';
import { PostEntity } from './post.entity';
import { UserEntity } from 'src/users/entities/user.entity';
import { CommentLikeEntity } from './comment-like.entity';
import { BaseColumnsEntity } from 'src/common/entities/base-columns.entity';

@Entity({ name: 'comments' })
export class CommentEntity extends BaseColumnsEntity {
  @Column()
  text: string;

  @Column()
  postId: string;

  @Column({ nullable: true })
  authorId: string;

  @Column({ nullable: true })
  parentId: string;

  @OneToMany(() => CommentLikeEntity, (like) => like.comment)
  likes: CommentLikeEntity[];

  @OneToMany(() => CommentEntity, (comment) => comment.parent)
  replies: CommentEntity[];

  @ManyToOne(() => CommentEntity)
  parent: CommentEntity;

  @ManyToOne(() => UserEntity, (user) => user.id, { nullable: true })
  author?: UserEntity | null;

  @ManyToOne(() => PostEntity)
  @JoinColumn()
  post: PostEntity;
}
