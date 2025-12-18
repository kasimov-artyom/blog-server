import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn
} from 'typeorm';
import { UserEntity } from 'src/users/entities/user.entity';

@Entity({ name: 'scores' })
export class TagScoreEntity {
  @PrimaryColumn()
  userId: string;

  @PrimaryColumn()
  tag: string;

  @ManyToOne(() => UserEntity, (user) => user.id)
  @JoinColumn({ name: 'userId' })
  user!: UserEntity;

  @Column()
  score: number;
}
