import { IsISO8601, IsOptional, IsUUID, Matches } from 'class-validator';

export class ReadFollowUpsDto {
  /** The day of the list the admin is looking at, also when it just turned midnight. */
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  @IsISO8601({ strict: true })
  day: string;

  /** Leave out to mark all follow ups of the day. */
  @IsOptional()
  @IsUUID()
  customerId?: string;
}
