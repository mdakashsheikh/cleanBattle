import { Module, ValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { AppController } from './app.controller.js';
import { AuthModule } from './auth/auth.module.js';
import { DataSourceModule } from './master-data/data-source/data-source.module.js';
import { DataGroupModule } from './master-data/data-group/data-group.module.js';
import { PriorityGroupModule } from './master-data/priority-group/priority-group.module.js';
import { PotentialCustomerModule } from './master-data/potential-customer/potential-customer.module.js';
import { ZoneModule } from './master-data/zone/zone.module.js';
import { CategoryModule } from './master-data/category/category.module.js';
import { TypeOfWorkModule } from './master-data/type-of-work/type-of-work.module.js';
import { CustomerInfoModule } from './customer-info/customer-info.module.js';
import { JobModule } from './job/job.module.js';
import { NotificationModule } from './notification/notification.module.js';
import { PaymentModule } from './payment/payment.module.js';
import { QuoteRequestModule } from './quote-request/quote-request.module.js';
import { TeamModule } from './team/team.module.js';
import { PrismaExceptionFilter } from './prisma/prisma-exception.filter.js';
import { PrismaModule } from './prisma/prisma.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    DataSourceModule,
    DataGroupModule,
    PriorityGroupModule,
    PotentialCustomerModule,
    ZoneModule,
    CategoryModule,
    TypeOfWorkModule,
    CustomerInfoModule,
    QuoteRequestModule,
    NotificationModule,
    PaymentModule,
    TeamModule,
    JobModule,
  ],
  controllers: [AppController],
  providers: [
    { provide: APP_FILTER, useClass: PrismaExceptionFilter },
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({ whitelist: true, transform: true }),
    },
  ],
})
export class AppModule {}
