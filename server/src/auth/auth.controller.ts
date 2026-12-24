import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import type { Response } from 'express';
import type { AdminRequest } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './login.dto.js';
import { Public } from './public.decorator.js';
import {
  REMEMBER_SECONDS,
  SESSION_COOKIE,
  SESSION_SECONDS,
  sessionCookieOptions,
} from './session-cookie.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('login')
  @HttpCode(200)
  async login(
    @Body() { email, password, remember }: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const admin = await this.authService.checkLogin(email, password);
    const seconds = remember ? REMEMBER_SECONDS : SESSION_SECONDS;

    response.cookie(
      SESSION_COOKIE,
      await this.authService.createToken(admin, seconds),
      {
        ...sessionCookieOptions(),
        // Without maxAge the browser forgets the cookie when it is closed.
        ...(remember && { maxAge: seconds * 1000 }),
      },
    );
    return admin;
  }

  @Public()
  @Post('logout')
  @HttpCode(204)
  logout(@Res({ passthrough: true }) response: Response) {
    response.clearCookie(SESSION_COOKIE, sessionCookieOptions());
  }

  @Get('me')
  me(@Req() request: AdminRequest) {
    return request.admin;
  }
}
