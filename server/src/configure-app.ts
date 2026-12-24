import type { INestApplication } from '@nestjs/common';
import cookieParser from 'cookie-parser';

/** Setup shared by the server and the e2e tests. */
export function configureApp(app: INestApplication) {
  app.use(cookieParser());
  app.enableCors({
    origin: process.env.CLIENT_URL ?? 'http://localhost:3000',
    credentials: true,
  });
}
