import { Exclude, Expose } from 'class-transformer';
import { IdDTO } from './id.dto';

@Exclude()
export class BaseColumnsDTO extends IdDTO {
  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}
