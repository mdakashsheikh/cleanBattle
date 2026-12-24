import { Module } from '@nestjs/common';
import { TypeOfWorkController } from './type-of-work.controller.js';
import { TypeOfWorkService } from './type-of-work.service.js';

@Module({
  controllers: [TypeOfWorkController],
  providers: [TypeOfWorkService],
})
export class TypeOfWorkModule {}
