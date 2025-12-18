import { Exclude, Expose } from 'class-transformer';
import { IsUuidOrEmail } from '../../common/decorators/is-uuid-or-email.decorator';

@Exclude()
export class IdOrEmailDTO {
  @Expose()
  @IsUuidOrEmail()
  idOrEmail: string;
}
