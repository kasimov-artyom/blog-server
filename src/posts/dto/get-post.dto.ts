import { PickType } from '@nestjs/swagger';
import { Exclude } from 'class-transformer';
import { PostDTO } from './post.dto';

@Exclude()
export class GetPostDTO extends PickType(PostDTO, ['id'] as const) {}
