import { Exclude, Expose } from 'class-transformer';
import {
  IsString,
  MinLength,
} from 'class-validator';

@Exclude()
export class UpdatePasswordDTO {
  @Expose()
  @IsString()
  oldPassword: string;

  @Expose()
  @MinLength(10, {
    message: 'New password is too short. Minimal length is $constraint1 characters, but actual is $value',
  })
  newPassword: string;

  @Expose()
  @IsString()
  confirmPassword: string;
}
