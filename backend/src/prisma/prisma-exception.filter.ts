import { ArgumentsHost, Catch, NotFoundException } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { Prisma } from '../generated/prisma/client.js';

const RECORD_NOT_FOUND = 'P2025';

/** Turns Prisma's "record not found" into a 404; anything else stays a 500. */
@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter extends BaseExceptionFilter {
  catch(error: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    super.catch(
      error.code === RECORD_NOT_FOUND
        ? new NotFoundException('Record not found')
        : error,
      host,
    );
  }
}
