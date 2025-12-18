import { PartialType } from '@nestjs/swagger';
import { Exclude } from 'class-transformer';
import { CreateCommentDTO } from './create-comment.dto';

@Exclude()
export class UpdateCommentDTO extends PartialType(CreateCommentDTO) {}
