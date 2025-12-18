import { OmitType, PartialType } from '@nestjs/swagger';
import { UserDTO } from './user.dto';
import { Exclude } from 'class-transformer';

@Exclude()
export class UpdateUserDTO extends PartialType(OmitType(UserDTO, ['id', 'email', 'password'] as const)) {}
