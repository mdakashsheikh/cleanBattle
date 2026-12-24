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
import { CategoryService } from './category.service.js';

@Controller()
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post('post-category')
  @HttpCode(200)
  create(@Body() dto: MasterDataDto) {
    return this.categoryService.create(dto);
  }

  @Post('edit-category/:id')
  @HttpCode(200)
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: MasterDataDto) {
    return this.categoryService.update(id, dto);
  }

  @Get('get-category')
  findAll() {
    return this.categoryService.findAll();
  }

  @Delete('delete-category/:id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.categoryService.remove(id);
  }

  @Post('toggle-category/:id')
  @HttpCode(200)
  toggle(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ToggleDto) {
    return this.categoryService.toggle(id, dto);
  }
}
