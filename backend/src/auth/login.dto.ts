import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { NormalizedEmail } from './normalized-email.decorator.js';

export class LoginDto {
  @NormalizedEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  password: string;

  @IsOptional()
  @IsBoolean()
  remember?: boolean;
}
