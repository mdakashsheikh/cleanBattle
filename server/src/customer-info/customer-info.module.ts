import { Module } from '@nestjs/common';
import { CustomerInfoController } from './customer-info.controller.js';
import { CustomerInfoService } from './customer-info.service.js';

@Module({
  controllers: [CustomerInfoController],
  providers: [CustomerInfoService],
})
export class CustomerInfoModule {}
