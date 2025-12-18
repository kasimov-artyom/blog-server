import { UserEntity } from 'src/users/entities/user.entity';
import {
  Entity,
  Column,
  JoinTable,
  ManyToMany,
  OneToMany,
  ManyToOne,
} from 'typeorm';
import { ViewEntity } from './view.entity';
import { SoftDeletableEntity } from 'src/common/entities/soft-deletable.entity';
import { PostLikeEntity } from './post-like.entity';

@Entity({ name: 'posts' })
export class PostEntity extends SoftDeletableEntity {
  @Column()
  authorId: string;

  @Column({ default: '' })
  text: string;

  @Column({ default: 'New post' })
  title: string;

  @Column({ default: '' })
  cover: string;

  @Column({ array: true, default: [], type: 'varchar' })
  tags: string[];

  @Column({ nullable: true })
  publishedAt: Date;

  @Column({ default: 0 })
  views: number;

  @OneToMany(() => ViewEntity, (view) => view.post)
  viewedBy: ViewEntity[];

  @OneToMany(() => PostLikeEntity, (like) => like.post)
  likes: PostLikeEntity[];

  @ManyToOne(() => UserEntity, (user) => user.id)
  author: UserEntity;

  @ManyToMany(() => UserEntity, (user) => user.id)
  @JoinTable({
    name: 'co_authors',
    joinColumn: {
      name: 'postId',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: {
      name: 'userId',
      referencedColumnName: 'id',
    },
  })
  coAuthors: UserEntity[];
}
