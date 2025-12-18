import {
  Entity,
  Column,
  OneToMany,
} from 'typeorm';
import { SubscriptionEntity } from './subscription.entity';
import { TagScoreEntity } from './tag-score.entity';
import { SoftDeletableEntity } from 'src/common/entities/soft-deletable.entity';

@Entity({ name: 'users' })
export class UserEntity extends SoftDeletableEntity {
  @Column()
  username: string;

  @Column()
  password: string;

  @Column({ nullable: true })
  refreshHash: string;

  @Column({ unique: true })
  email: string;

  @OneToMany(() => SubscriptionEntity, (sub) => sub.user)
  subscriptions: SubscriptionEntity[];

  @OneToMany(() => TagScoreEntity, (tagScore) => tagScore.user)
  tagScores: TagScoreEntity[];

  @Column()
  givenName: string;

  @Column()
  familyName: string;

  @Column()
  gender: boolean;

  @Column()
  city: string;

  @Column()
  dateOfBirth: Date;
}
