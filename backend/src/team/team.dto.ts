import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Trim } from '../common/trim.decorator.js';

export class TeamMemberDto {
  @IsString()
  @IsNotEmpty()
  id: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @Trim()
  @IsString()
  phone?: string;
}

export class TeamDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsArray()
  @ArrayMaxSize(4)
  @ValidateNested({ each: true })
  @Type(() => TeamMemberDto)
  members: TeamMemberDto[];

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
