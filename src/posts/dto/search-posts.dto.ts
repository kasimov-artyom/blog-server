import { Exclude, Expose, Transform } from 'class-transformer';
import { IsArray, IsOptional, IsString } from 'class-validator';
import { GetLatestPostsDTO } from './get-latest-posts.dto';
import { PickType } from '@nestjs/swagger';

export interface SearchOptions {
  title: string,
  tags: string[]
}

@Exclude()
export class SearchPostsDTO extends PickType(GetLatestPostsDTO, ['count', 'offset']) {
  @Expose()
  @IsString()
  @IsOptional()
  title?: string;

  @Expose()
  @Transform(({ value }) => value?.split(','))
  @IsArray()
  @IsOptional()
  tags?: string[];
}
