import { Exclude, Expose } from 'class-transformer';
import { BaseColumnsDTO } from './base-columns.dto';

@Exclude()
export class SoftDeletableDTO extends BaseColumnsDTO {
  @Expose()
  deletedAt: Date;
}
