import { PickType } from '@nestjs/swagger';
import { Exclude } from 'class-transformer';
import { PostDTO } from './post.dto';

@Exclude()
export class ShortenedPostDTO extends PickType(PostDTO, [
  'id',
  'title',
  'cover',
  'tags',
  'author',
  'coAuthors',
  'views',
  'likes',
  'publishedAt',
  'updatedAt',
] as const) {}
