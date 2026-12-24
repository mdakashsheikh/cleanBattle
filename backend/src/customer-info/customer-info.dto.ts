import {
  IsArray,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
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
}

export class ManagerPanelDto {
  @IsArray()
  @IsObject({ each: true })
  follows: Prisma.InputJsonObject[];
}
