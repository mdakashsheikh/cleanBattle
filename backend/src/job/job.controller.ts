import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { JobDto, JobListDto } from './job.dto.js';
import { JobService } from './job.service.js';

@Controller('jobs')
export class JobController {
  constructor(private readonly jobService: JobService) {}

  @Get()
  list(@Query() { date }: JobListDto) {
    return this.jobService.list(date);
  }

  @Post()
  create(@Body() dto: JobDto) {
    return this.jobService.create(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: JobDto) {
    return this.jobService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.jobService.remove(id);
  }
}
