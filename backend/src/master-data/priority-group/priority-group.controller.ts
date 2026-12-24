import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ToggleDto } from '../../common/toggle.dto.js';
import { MasterDataDto } from '../master-data.dto.js';
import { PriorityGroupService } from './priority-group.service.js';

@Controller()
export class PriorityGroupController {
  constructor(private readonly priorityGroupService: PriorityGroupService) {}

  @Post('post-priority')
  @HttpCode(200)
  create(@Body() dto: MasterDataDto) {
    return this.priorityGroupService.create(dto);
  }

  @Post('edit-priority/:id')
  @HttpCode(200)
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: MasterDataDto) {
    return this.priorityGroupService.update(id, dto);
  }

  @Get('get-priority')
  findAll() {
    return this.priorityGroupService.findAll();
  }

  @Delete('delete-priority/:id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.priorityGroupService.remove(id);
  }

  @Post('toggle-priority/:id')
  @HttpCode(200)
  toggle(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ToggleDto) {
    return this.priorityGroupService.toggle(id, dto);
  }
}
