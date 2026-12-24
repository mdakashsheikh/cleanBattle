import { Module } from '@nestjs/common';
import { DataGroupController } from './data-group.controller.js';
import { DataGroupService } from './data-group.service.js';

@Module({
  controllers: [DataGroupController],
  providers: [DataGroupService],
})
export class DataGroupModule {}
