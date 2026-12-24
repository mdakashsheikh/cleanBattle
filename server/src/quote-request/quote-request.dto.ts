import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

export class QuoteRequestDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @Matches(/^\+?[0-9][0-9 -]{6,18}$/, { message: 'Enter a valid phone number' })
  phone: string;

  @IsString()
  zone: string;

  @IsString()
  category: string;

  @IsString()
  service: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  address?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  message?: string;
}
