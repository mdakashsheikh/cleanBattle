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
import { ToggleDto } from '../common/toggle.dto.js';
import { CustomerInfoDto, ManagerPanelDto } from './customer-info.dto.js';
import { CustomerInfoService } from './customer-info.service.js';

@Controller()
export class CustomerInfoController {
  constructor(private readonly customerInfoService: CustomerInfoService) {}

  @Post('post-customer-info')
  @HttpCode(200)
  create(@Body() dto: CustomerInfoDto) {
    return this.customerInfoService.create(dto);
  }

  @Post('edit-customer-info/:id')
  @HttpCode(200)
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: CustomerInfoDto) {
    return this.customerInfoService.update(id, dto);
  }

  @Get('get-customer-info')
  findAll() {
    return this.customerInfoService.findAll();
  }

  @Delete('delete-customer-info/:id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.customerInfoService.remove(id);
  }

  @Post('toggle-customer-info/:id')
  @HttpCode(200)
  toggle(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ToggleDto) {
    return this.customerInfoService.toggle(id, dto);
  }

  @Post('edit-manager-panel/:id')
  @HttpCode(200)
  updateFollows(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ManagerPanelDto,
  ) {
    return this.customerInfoService.updateFollows(id, dto);
  }
}
