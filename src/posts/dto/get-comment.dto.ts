import { PickType } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';
import { GetPostDTO } from './get-post.dto';
import { IsUUID } from 'class-validator';

@Exclude()
export class GetCommentDTO extends PickType(GetPostDTO, ['id'] as const) {
  @Expose()
  @IsUUID()
  commentId: string;
}
