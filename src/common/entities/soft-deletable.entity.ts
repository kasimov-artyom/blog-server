import { DeleteDateColumn } from 'typeorm';
import { BaseColumnsEntity } from './base-columns.entity';

export abstract class SoftDeletableEntity extends BaseColumnsEntity {
  @DeleteDateColumn()
  deletedAt: Date;
}
