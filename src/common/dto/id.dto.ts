import { Exclude, Expose } from 'class-transformer';
import { IsUUID } from 'class-validator';

@Exclude()
export class IdDTO {
  @Expose()
  @IsUUID()
  id: string;
}
