import { Exclude, Expose, Type } from 'class-transformer';
import { IsString, MaxLength } from 'class-validator';
import { PublicUserInfoDTO } from 'src/users/dto/public-user-info';
import { BaseColumnsDTO } from 'src/common/dto/base-columns.dto';

@Exclude()
export class CommentDTO extends BaseColumnsDTO {
  @Expose()
  @Type(() => PublicUserInfoDTO)
  author: PublicUserInfoDTO;

  @Expose()
  likes: number;

  @Expose()
  @IsString()
  @MaxLength(200)
  text: string;

  @Expose()
  @Type(() => CommentDTO)
  replies: CommentDTO[];
}
