import {
  Body,
  Controller,
  Get,
  HttpCode,
  Patch,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { Response } from 'express';
import type { AdminRequest } from './auth.guard.js';
import { AuthService, type Session } from './auth.service.js';
import { ChangePasswordDto } from './change-password.dto.js';
import { LoginDto } from './login.dto.js';
import { Public } from './public.decorator.js';
import {
  REMEMBER_SECONDS,
  SESSION_COOKIE,
  sessionCookieOptions,
} from './session-cookie.js';
import { UpdateProfileDto } from './update-profile.dto.js';

/** Routes that check a password use ThrottlerGuard, to stop guessing. */
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @UseGuards(ThrottlerGuard)
  @Post('login')
  @HttpCode(200)
  async login(
    @Body() { email, password, remember = false }: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const admin = await this.authService.checkLogin(email, password);
    await this.setCookie(response, { admin, remember });
    return admin;
  }

  @Public()
  @Post('logout')
  @HttpCode(204)
  logout(@Res({ passthrough: true }) response: Response) {
    response.clearCookie(SESSION_COOKIE, sessionCookieOptions());
  }

  @Get('me')
  me(@Req() { session }: AdminRequest) {
    return session.admin;
  }

  @UseGuards(ThrottlerGuard)
  @Patch('me')
  updateProfile(
    @Req() { session }: AdminRequest,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.authService.updateProfile(session.admin, dto);
  }

  @UseGuards(ThrottlerGuard)
  @Post('change-password')
  @HttpCode(204)
  async changePassword(
    @Req() { session }: AdminRequest,
    @Body() { currentPassword, newPassword }: ChangePasswordDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.authService.changePassword(
      session.admin.id,
      currentPassword,
      newPassword,
    );
    // Keeps this browser logged in. All others have to log in again.
    await this.setCookie(response, session);
  }

  private async setCookie(response: Response, session: Session) {
    response.cookie(
      SESSION_COOKIE,
      await this.authService.createToken(session),
      {
        ...sessionCookieOptions(),
        // Without maxAge the browser forgets the cookie when it is closed.
        ...(session.remember && { maxAge: REMEMBER_SECONDS * 1000 }),
      },
    );
  }
}
