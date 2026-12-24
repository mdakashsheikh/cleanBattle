import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

const MAX_ITEMS = 20;

@Injectable()
export class NotificationService {
  constructor(private readonly prisma: PrismaService) {}

  /** The newest notifications, and how many are unread in total. */
  async list() {
    const [items, unread] = await Promise.all([
      this.prisma.notification.findMany({
        orderBy: { createdAt: 'desc' },
        take: MAX_ITEMS,
        select: {
          id: true,
          service: true,
          readAt: true,
          createdAt: true,
          customer: { select: { name: true, phone: true, zone: true } },
        },
      }),
      this.prisma.notification.count({ where: { readAt: null } }),
    ]);
    return { items, unread };
  }

  async markRead(id: string) {
    await this.prisma.notification.updateMany({
      where: { id, readAt: null },
      data: { readAt: new Date() },
    });
  }

  /** `until` keeps a request unread when it arrived after the admin's list was loaded. */
  async markAllRead(until: Date) {
    await this.prisma.notification.updateMany({
      where: { readAt: null, createdAt: { lte: until } },
      data: { readAt: new Date() },
    });
  }
}
