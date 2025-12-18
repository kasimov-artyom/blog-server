import {
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn
} from 'typeorm';
import { UserEntity } from 'src/users/entities/user.entity';

@Entity({ name: 'subscriptions' })
export class SubscriptionEntity {
  @PrimaryColumn()
  userId: string;

  @PrimaryColumn()
  authorId: string;

  @ManyToOne(() => UserEntity, (user) => user.id)
  @JoinColumn({ name: 'userId' })
  user!: UserEntity;

  @ManyToOne(() => UserEntity, (author) => author.id)
  @JoinColumn({ name: 'authorId' })
  author!: UserEntity;
}
