import { Type } from 'class-transformer';
import { IsNumber, IsOptional, Max } from 'class-validator';
import { MasterDataDto } from '../master-data.dto.js';

export class TypeOfWorkDto extends MasterDataDto {
  // The client's text input sends this as a string.
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Max(9_999_999_999.99)
  basePrice?: number | null;
}
