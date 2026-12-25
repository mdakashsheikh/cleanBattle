import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  Max,
  ValidateIf,
} from 'class-validator';
import { Trim } from '../common/trim.decorator.js';
import { PaymentMethod } from '../generated/prisma/client.js';

export class PaymentDto {
  @IsUUID()
  customerId: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  // The most the database column can hold.
  @Max(9_999_999_999.99)
  amount: number;

  @IsEnum(PaymentMethod)
  method: PaymentMethod;

  @IsOptional()
  @Trim()
  @IsString()
  transactionId?: string | null;

  /** Cash is always with someone, so the worker is needed. */
  @ValidateIf((dto: PaymentDto) => dto.method === PaymentMethod.cash)
  @Trim()
  @IsString()
  @IsNotEmpty()
  receivedBy?: string | null;

  @IsOptional()
  @Trim()
  @IsString()
  service?: string | null;

  @IsOptional()
  @Trim()
  @IsString()
  note?: string | null;

  @Type(() => Date)
  @IsDate()
  paidAt: Date;
}

export class HandoverDto {
  @IsBoolean()
  handedOver: boolean;
}
