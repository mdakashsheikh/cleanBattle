import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { getBusinessDay, getDayRange } from './business-day.js';
import { ReadFollowUpsDto } from './read-follow-ups.dto.js';

const MAX_ITEMS = 20;

export interface FollowUpNotification {
  customerId: string;
  name: string | null;
  phone: string | null;
  zone: string | null;
  /** When to call, if the admin chose a time. */
  time: string | null;
  feedback: string | null;
  isRead: boolean;
}

@Injectable()
export class NotificationService {
  constructor(private readonly prisma: PrismaService) {}

  /** The newest website requests, how many are unread, and the follow ups of today. */
  async list() {
    const day = getBusinessDay();
    const [items, unread, followUps] = await Promise.all([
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
      this.listFollowUps(day),
    ]);
    return { items, unread, day, followUps };
  }

  /**
   * Read from the customers each time, so it changes at midnight by itself and
   * a follow up that gets a new date is gone from the list.
   */
  private listFollowUps(day: string) {
    const { start, end } = getDayRange(day);
    return this.prisma.$queryRaw<FollowUpNotification[]>`
      SELECT c.id AS "customerId", c.name, c.phone, c.zone,
        c.follows->0->>'ptime' AS time,
        c.follows->0->>'feedback' AS feedback,
        r.customer_id IS NOT NULL AS "isRead"
      FROM customer_infos c
      LEFT JOIN follow_up_reads r
        ON r.customer_id = c.id AND r.day = ${day}::date
      WHERE c.is_active
        AND c.follows->0->>'followDate' >= ${start}
        AND c.follows->0->>'followDate' < ${end}
      ORDER BY c.name, c.id`;
  }

  async markFollowUpsRead({ day, customerId }: ReadFollowUpsDto) {
    const ids = (await this.listFollowUps(day)).map((item) => item.customerId);
    await this.prisma.followUpRead.createMany({
      data: ids
        .filter((id) => !customerId || id === customerId)
        .map((id) => ({ customerId: id, day: new Date(day) })),
      skipDuplicates: true,
    });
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
