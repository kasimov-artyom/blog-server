import { Exclude, Expose, Type } from 'class-transformer';
import { IsNumber, IsOptional, Max, Min } from 'class-validator';
import { DEFAULT_MAX_COUNT, DEFAULT_MIN_COUNT, DEFAULT_MIN_OFFSET } from 'src/common/constants/constants';

@Exclude()
export class GetLatestPostsDTO {
  @Expose()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(DEFAULT_MIN_COUNT)
  @Max(DEFAULT_MAX_COUNT)
  count?: number;

  @Expose()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(DEFAULT_MIN_OFFSET)
  offset?: number;
}
