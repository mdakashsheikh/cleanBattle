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
import { PotentialCustomerService } from './potential-customer.service.js';

@Controller()
export class PotentialCustomerController {
  constructor(
    private readonly potentialCustomerService: PotentialCustomerService,
  ) {}

  @Post('post-potential')
  @HttpCode(200)
  create(@Body() dto: MasterDataDto) {
    return this.potentialCustomerService.create(dto);
  }

  @Post('edit-potential/:id')
  @HttpCode(200)
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: MasterDataDto) {
    return this.potentialCustomerService.update(id, dto);
  }

  @Get('get-potential')
  findAll() {
    return this.potentialCustomerService.findAll();
  }

  @Delete('delete-potential/:id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.potentialCustomerService.remove(id);
  }

  @Post('toggle-potential/:id')
  @HttpCode(200)
  toggle(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ToggleDto) {
    return this.potentialCustomerService.toggle(id, dto);
  }
}
