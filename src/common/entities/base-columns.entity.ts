import { CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { IdEntity } from './id.entity';

export abstract class BaseColumnsEntity extends IdEntity {
  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

