import { PickType } from '@nestjs/swagger';
import { Exclude } from 'class-transformer';
import { CommentDTO } from './comment.dto';

@Exclude()
export class CreateCommentDTO extends PickType(CommentDTO, ['text'] as const) {}
