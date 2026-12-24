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
import { ZoneService } from './zone.service.js';

@Controller()
export class ZoneController {
  constructor(private readonly zoneService: ZoneService) {}

  @Post('post-zone')
  @HttpCode(200)
  create(@Body() dto: MasterDataDto) {
    return this.zoneService.create(dto);
  }

  @Post('edit-zone/:id')
  @HttpCode(200)
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: MasterDataDto) {
    return this.zoneService.update(id, dto);
  }

  @Get('get-zone')
  findAll() {
    return this.zoneService.findAll();
  }

  @Delete('delete-zone/:id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.zoneService.remove(id);
  }

  @Post('toggle-zone/:id')
  @HttpCode(200)
  toggle(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ToggleDto) {
    return this.zoneService.toggle(id, dto);
  }
}
