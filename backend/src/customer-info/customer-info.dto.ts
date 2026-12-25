import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import type { Prisma } from '../generated/prisma/client.js';

export class CustomerInfoDto {
  @IsString()
  @IsNotEmpty()
  zone: string;

  @IsString()
  @IsNotEmpty()
  category: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsArray()
  @IsObject({ each: true })
  address?: Prisma.InputJsonObject[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  asset?: string[];

  @IsOptional()
  @IsString()
  phone?: string | null;

  @IsOptional()
  @IsString()
  email?: string | null;

  @IsOptional()
  @IsString()
  whatsapp?: string | null;

  @IsOptional()
  @IsString()
  details?: string | null;

  @IsOptional()
  @IsString()
  source?: string | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(9_999_999_999.99)
  quotedPrice?: number | null;

  @IsOptional()
  @IsString()
  building?: string | null;

  @IsOptional()
  @IsString()
  tank?: string | null;

  @IsOptional()
  @IsString()
  leadStatus?: string | null;

  @IsOptional()
  @IsString()
  contactDates?: string | null;
}

export class ManagerPanelDto {
  @IsArray()
  @IsObject({ each: true })
  follows: Prisma.InputJsonObject[];

  /** How the call went. Left as it is when not sent. */
  @IsOptional()
  @IsString()
  leadStatus?: string | null;
}
