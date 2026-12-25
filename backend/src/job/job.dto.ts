import {
  IsEnum,
  IsISO8601,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
} from 'class-validator';
import { Trim } from '../common/trim.decorator.js';
import { JobStatus } from '../generated/prisma/client.js';

/** A day without a time, so it is the same day in every time zone. */
const DAY = /^\d{4}-\d{2}-\d{2}$/;

export class JobListDto {
  @Matches(DAY)
  @IsISO8601({ strict: true })
  date: string;
}

export class JobDto {
  @IsUUID()
  teamId: string;

  @IsUUID()
  customerId: string;

  @Matches(DAY)
  @IsISO8601({ strict: true })
  workDate: string;

  @IsOptional()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/)
  startTime?: string | null;

  @IsOptional()
  @Trim()
  @IsString()
  address?: string | null;

  @IsOptional()
  @Trim()
  @IsString()
  service?: string | null;

  @IsOptional()
  @Trim()
  @IsString()
  note?: string | null;

  @IsOptional()
  @IsEnum(JobStatus)
  status?: JobStatus;
}
