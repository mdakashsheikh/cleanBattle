import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { hashPassword, verifyPassword } from './password.js';

export interface AdminProfile {
  id: string;
  email: string;
}

@Injectable()
export class AuthService {
  /** Checked for unknown emails, so they take as long as a wrong password. */
  private readonly dummyHash = hashPassword('no such admin');

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async checkLogin(email: string, password: string): Promise<AdminProfile> {
    const admin = await this.prisma.admin.findUnique({ where: { email } });
    const matches = await verifyPassword(
      password,
      admin?.passwordHash ?? (await this.dummyHash),
    );
    if (!admin || !matches) {
      throw new UnauthorizedException('Wrong email or password');
    }
    return { id: admin.id, email: admin.email };
  }

  createToken(admin: AdminProfile, seconds: number) {
    return this.jwt.signAsync({ sub: admin.id }, { expiresIn: seconds });
  }

  /** The admin a token belongs to, or null when it is invalid or expired. */
  async findByToken(token: string): Promise<AdminProfile | null> {
    try {
      const { sub } = await this.jwt.verifyAsync<{ sub: string }>(token);
      return await this.prisma.admin.findUnique({
        where: { id: sub },
        select: { id: true, email: true },
      });
    } catch (error) {
      if (error instanceof Error && TOKEN_ERRORS.has(error.name)) return null;
      throw error;
    }
  }
}

const TOKEN_ERRORS = new Set([
  'JsonWebTokenError',
  'TokenExpiredError',
  'NotBeforeError',
]);
