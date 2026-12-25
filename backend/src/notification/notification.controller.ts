import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { MarkAllReadDto } from './mark-all-read.dto.js';
import { ReadFollowUpsDto } from './read-follow-ups.dto.js';
import { NotificationService } from './notification.service.js';

@Controller('notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get()
  list() {
    return this.notificationService.list();
  }

  @Post('read-all')
  @HttpCode(204)
  markAllRead(@Body() { until }: MarkAllReadDto) {
    return this.notificationService.markAllRead(until);
  }

  // Before ':id/read', which would match this path too.
  @Post('follow-ups/read')
  @HttpCode(204)
  markFollowUpsRead(@Body() dto: ReadFollowUpsDto) {
    return this.notificationService.markFollowUpsRead(dto);
  }

  @Post(':id/read')
  @HttpCode(204)
  markRead(@Param('id', ParseUUIDPipe) id: string) {
    return this.notificationService.markRead(id);
  }
}
