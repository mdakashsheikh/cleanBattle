import {
  ArgumentsHost,
  Catch,
  ConflictException,
  type HttpException,
  NotFoundException,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { Prisma } from '../generated/prisma/client.js';

/** Prisma error codes that the admin can do something about. */
const RESPONSES: Record<string, () => HttpException> = {
  P2002: () => new ConflictException('This is already saved'),
  P2003: () =>
    new ConflictException('Other records use this, so it cannot be deleted'),
  P2025: () => new NotFoundException('Record not found'),
};

/** Turns known Prisma errors into a 404 or 409; anything else stays a 500. */
@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter extends BaseExceptionFilter {
  catch(error: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    super.catch(RESPONSES[error.code]?.() ?? error, host);
  }
}
