import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { TeamDto } from './team.dto.js';
import { TeamService } from './team.service.js';

@Controller('teams')
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @Get()
  list() {
    return this.teamService.list();
  }

  @Post()
  create(@Body() dto: TeamDto) {
    return this.teamService.create(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: TeamDto) {
    return this.teamService.update(id, dto);
  }
}
