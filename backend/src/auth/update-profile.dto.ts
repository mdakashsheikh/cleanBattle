import { IsOptional, IsString, MaxLength } from 'class-validator';
import { NormalizedEmail } from './normalized-email.decorator.js';

export class UpdateProfileDto {
  @IsString()
  @MaxLength(100)
  name: string;

  @NormalizedEmail()
  email: string;

  /** Only needed to change the email, because that is the login. */
  @IsOptional()
  @IsString()
  @MaxLength(200)
  currentPassword?: string;
}
