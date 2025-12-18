import { PartialType, PickType } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';
import { PostDTO } from './post.dto';
import { IsArray, IsOptional, IsUUID } from 'class-validator';

@Exclude()
export class CreatePostDTO extends PartialType(PickType(PostDTO, ['title', 'cover', 'text', 'tags'] as const)) {
  @Expose()
  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  coAuthorIds?: string[];
}
