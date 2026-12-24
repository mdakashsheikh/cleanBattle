import { Module } from '@nestjs/common';
import { QuoteRequestController } from './quote-request.controller.js';
import { QuoteRequestService } from './quote-request.service.js';

@Module({
  controllers: [QuoteRequestController],
  providers: [QuoteRequestService],
})
export class QuoteRequestModule {}
