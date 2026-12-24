import { Module } from '@nestjs/common';
import { PriorityGroupController } from './priority-group.controller.js';
import { PriorityGroupService } from './priority-group.service.js';

@Module({
  controllers: [PriorityGroupController],
  providers: [PriorityGroupService],
})
export class PriorityGroupModule {}
