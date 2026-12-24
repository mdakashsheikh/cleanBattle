import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { hashPassword, verifyPassword } from './password.js';
import { REMEMBER_SECONDS, SESSION_SECONDS } from './session-cookie.js';
import type { UpdateProfileDto } from './update-profile.dto.js';

const PROFILE = {
  id: true,
  email: true,
  name: true,
  createdAt: true,
} satisfies Prisma.AdminSelect;

export type AdminProfile = Prisma.AdminGetPayload<{ select: typeof PROFILE }>;

export interface Session {
  admin: AdminProfile;
  /** The admin chose to stay logged in after closing the browser. */
  remember: boolean;
}

interface TokenPayload {
  sub: string;
  version?: number;
  remember?: boolean;
}

const TOKEN_ERRORS = new Set([
  'JsonWebTokenError',
  'TokenExpiredError',
  'NotBeforeError',
]);

const UNIQUE_VIOLATION = 'P2002';

@Injectable()
export class AuthService {
  /** Checked for unknown emails, so they take as long as a wrong password. */
  private readonly dummyHash = hashPassword('no such admin');

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async checkLogin(email: string, password: string): Promise<AdminProfile> {
    const admin = await this.prisma.admin.findUnique({
      where: { email },
      select: { ...PROFILE, passwordHash: true },
    });
    const matches = await verifyPassword(
      password,
      admin?.passwordHash ?? (await this.dummyHash),
    );
    if (!admin || !matches) {
      throw new UnauthorizedException('Wrong email or password');
    }
    const { passwordHash: _, ...profile } = admin;
    return profile;
  }

  async createToken({ admin, remember }: Session) {
    const { loginVersion } = await this.prisma.admin.findUniqueOrThrow({
      where: { id: admin.id },
      select: { loginVersion: true },
    });
    const payload: TokenPayload = {
      sub: admin.id,
      version: loginVersion,
      remember,
    };
    return this.jwt.signAsync(payload, {
      expiresIn: remember ? REMEMBER_SECONDS : SESSION_SECONDS,
    });
  }

  /** The session of a token, or null when it is invalid, expired or replaced. */
  async findSession(token: string): Promise<Session | null> {
    try {
      const payload = await this.jwt.verifyAsync<TokenPayload>(token);
      const admin = await this.prisma.admin.findUnique({
        where: { id: payload.sub, loginVersion: payload.version ?? 0 },
        select: PROFILE,
      });
      return admin && { admin, remember: payload.remember ?? false };
    } catch (error) {
      if (error instanceof Error && TOKEN_ERRORS.has(error.name)) return null;
      throw error;
    }
  }

  async updateProfile(
    admin: AdminProfile,
    { name, email, currentPassword }: UpdateProfileDto,
  ): Promise<AdminProfile> {
    if (email !== admin.email) {
      await this.checkCurrentPassword(admin.id, currentPassword ?? '');
    }

    try {
      return await this.prisma.admin.update({
        where: { id: admin.id },
        data: { name: name.trim(), email },
        select: PROFILE,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === UNIQUE_VIOLATION
      ) {
        throw new ConflictException('Another admin already uses this email');
      }
      throw error;
    }
  }

  /** Also ends every login made with the old password. */
  async changePassword(id: string, current: string, next: string) {
    await this.checkCurrentPassword(id, current);
    await this.prisma.admin.update({
      where: { id },
      data: {
        passwordHash: await hashPassword(next),
        loginVersion: { increment: 1 },
      },
    });
  }

  /** Answers 400, because the client treats 401 as "logged out". */
  private async checkCurrentPassword(id: string, password: string) {
    const { passwordHash } = await this.prisma.admin.findUniqueOrThrow({
      where: { id },
    });
    if (!(await verifyPassword(password, passwordHash))) {
      throw new BadRequestException('The current password is wrong');
    }
  }
}
