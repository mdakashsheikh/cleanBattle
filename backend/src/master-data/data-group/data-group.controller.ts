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
import { DataGroupService } from './data-group.service.js';

@Controller()
export class DataGroupController {
  constructor(private readonly dataGroupService: DataGroupService) {}

  @Post('post-data-group')
  @HttpCode(200)
  create(@Body() dto: MasterDataDto) {
    return this.dataGroupService.create(dto);
  }

  @Post('edit-data-group/:id')
  @HttpCode(200)
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: MasterDataDto) {
    return this.dataGroupService.update(id, dto);
  }

  @Get('get-data-group')
  findAll() {
    return this.dataGroupService.findAll();
  }

  @Delete('delete-data-group/:id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.dataGroupService.remove(id);
  }

  @Post('toggle-data-group/:id')
  @HttpCode(200)
  toggle(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ToggleDto) {
    return this.dataGroupService.toggle(id, dto);
  }
}
