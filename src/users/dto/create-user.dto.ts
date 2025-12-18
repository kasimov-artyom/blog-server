import { OmitType } from '@nestjs/swagger';
import { UserDTO } from './user.dto';
import { Exclude, Expose } from 'class-transformer';
import { IsString } from 'class-validator';

@Exclude()
export class CreateUserDTO extends OmitType(UserDTO, ['refreshHash', 'id'] as const) {
  @Expose()
  @IsString()
  confirmPassword: string;
}
