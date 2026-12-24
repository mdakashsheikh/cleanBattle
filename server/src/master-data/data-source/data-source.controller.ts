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
import { DataSourceService } from './data-source.service.js';

@Controller()
export class DataSourceController {
  constructor(private readonly dataSourceService: DataSourceService) {}

  @Post('post-data-source')
  @HttpCode(200)
  create(@Body() dto: MasterDataDto) {
    return this.dataSourceService.create(dto);
  }

  @Post('edit-data-source/:id')
  @HttpCode(200)
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: MasterDataDto) {
    return this.dataSourceService.update(id, dto);
  }

  @Get('get-data-source')
  findAll() {
    return this.dataSourceService.findAll();
  }

  @Delete('delete-data-source/:id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.dataSourceService.remove(id);
  }

  @Post('toggle-source-data/:id')
  @HttpCode(200)
  toggle(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ToggleDto) {
    return this.dataSourceService.toggle(id, dto);
  }
}
