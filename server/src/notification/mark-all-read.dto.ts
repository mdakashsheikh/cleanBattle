import { Type } from 'class-transformer';
import { IsDate } from 'class-validator';

export class MarkAllReadDto {
  @Type(() => Date)
  @IsDate()
  until: Date;
}
