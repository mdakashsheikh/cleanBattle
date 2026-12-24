import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { Public } from '../auth/public.decorator.js';
import { QuoteRequestDto } from './quote-request.dto.js';
import { QuoteRequestService } from './quote-request.service.js';

/** Used by the public landing page, so nothing here may return customer data. */
@Public()
@Controller('quote-request')
export class QuoteRequestController {
  constructor(private readonly quoteRequestService: QuoteRequestService) {}

  @Get('options')
  getOptions() {
    return this.quoteRequestService.getOptions();
  }

  // Counted per IP address. Many mobile users share one, so keep this generous.
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 30, ttl: 10 * 60_000 } })
  @Post()
  @HttpCode(204)
  create(@Body() dto: QuoteRequestDto) {
    return this.quoteRequestService.create(dto);
  }
}
