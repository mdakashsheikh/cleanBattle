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
import { TypeOfWorkDto } from './type-of-work.dto.js';
import { TypeOfWorkService } from './type-of-work.service.js';

@Controller()
export class TypeOfWorkController {
  constructor(private readonly typeOfWorkService: TypeOfWorkService) {}

  @Post('post-type-work')
  @HttpCode(200)
  create(@Body() dto: TypeOfWorkDto) {
    return this.typeOfWorkService.create(dto);
  }

  @Post('edit-type-work/:id')
  @HttpCode(200)
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: TypeOfWorkDto) {
    return this.typeOfWorkService.update(id, dto);
  }

  @Get('get-type-work')
  findAll() {
    return this.typeOfWorkService.findAll();
  }

  @Delete('delete-type-work/:id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.typeOfWorkService.remove(id);
  }

  @Post('toggle-type-work/:id')
  @HttpCode(200)
  toggle(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ToggleDto) {
    return this.typeOfWorkService.toggle(id, dto);
  }
}
