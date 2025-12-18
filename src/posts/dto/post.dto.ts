import { Exclude, Expose, Type } from 'class-transformer';
import {
  IsAlphanumeric,
  IsArray,
  IsString,
  ValidateNested
} from 'class-validator';
import { SoftDeletableDTO } from 'src/common/dto/soft-deletable.dto';
import { PublicUserInfoDTO } from 'src/users/dto/public-user-info';

@Exclude()
export class PostDTO extends SoftDeletableDTO {
  @Expose()
  @IsString()
  title: string;

  @Expose()
  @IsString()
  cover: string;

  @Expose()
  @IsString()
  text: string;

  @Expose()
  @IsArray()
  @IsString({ each: true })
  @IsAlphanumeric(undefined, { each: true })
  tags: string[];

  @Expose()
  @ValidateNested({ each: true })
  @Type(() => PublicUserInfoDTO)
  coAuthors: PublicUserInfoDTO[];

  @Expose()
  @ValidateNested()
  @Type(() => PublicUserInfoDTO)
  author: PublicUserInfoDTO;

  @Expose()
  views: number;

  @Expose()
  likes: number;

  @Expose()
  publishedAt: Date;
}
