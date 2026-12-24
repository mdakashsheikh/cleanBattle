import { Module } from '@nestjs/common';
import { DataSourceController } from './data-source.controller.js';
import { DataSourceService } from './data-source.service.js';

@Module({
  controllers: [DataSourceController],
  providers: [DataSourceService],
})
export class DataSourceModule {}
