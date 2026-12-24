import { Module } from '@nestjs/common';
import { PotentialCustomerController } from './potential-customer.controller.js';
import { PotentialCustomerService } from './potential-customer.service.js';

@Module({
  controllers: [PotentialCustomerController],
  providers: [PotentialCustomerService],
})
export class PotentialCustomerModule {}
