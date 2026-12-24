import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class MasterDataDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  details?: string | null;
}
