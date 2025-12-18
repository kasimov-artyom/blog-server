import { OmitType } from '@nestjs/swagger';
import { Exclude } from 'class-transformer';
import { PrivateUserInfoDTO } from './private-user-info.dto';

@Exclude()
export class PublicUserInfoDTO extends OmitType(PrivateUserInfoDTO, ['email'] as const) {}
