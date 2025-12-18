import { ApiHideProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import {
  IsBoolean,
  IsString,
  IsEmail,
  MinLength,
  IsDate,
} from 'class-validator';
import { IdDTO } from 'src/common/dto/id.dto';

@Exclude()
export class UserDTO extends IdDTO {
  @Expose()
  @IsString()
  username: string;

  @Expose()
  @IsString()
  @MinLength(10, {
    message: 'Password is too short. Minimal length is $constraint1 characters, but actual is $value',
  })
  password: string;

  @ApiHideProperty()
  @Expose()
  @IsString()
  refreshHash: string;

  @Expose()
  @IsEmail()
  email: string;

  @Expose()
  @IsString()
  givenName: string;

  @Expose()
  @IsString()
  familyName: string;

  @Expose()
  @IsBoolean()
  gender: boolean;

  @Expose()
  @IsString()
  city: string;

  @Type(() => Date)
  @Expose()
  @IsDate()
  dateOfBirth: Date;
}
