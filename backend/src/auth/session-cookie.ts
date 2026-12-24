import type { CookieOptions } from 'express';

export const SESSION_COOKIE = 'cleanbattle_session';

const HOUR = 60 * 60;
export const SESSION_SECONDS = 12 * HOUR;
export const REMEMBER_SECONDS = 30 * 24 * HOUR;

/** Page scripts cannot read the cookie, and other sites cannot send it. */
export const sessionCookieOptions = (): CookieOptions => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
});
