import { randomUUID } from 'node:crypto';
import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { QuoteRequestDto } from './quote-request.dto.js';

/** Visitors can pick this when nothing in a list fits. */
const OTHER = 'Other';

const ACTIVE_NAMES = {
  where: { isActive: true },
  select: { name: true },
  orderBy: { name: 'asc' },
} as const;

const toNames = (rows: { name: string }[]) => rows.map((row) => row.name);

@Injectable()
export class QuoteRequestService {
  constructor(private readonly prisma: PrismaService) {}

  /** Names only: prices and notes stay inside the admin panel. */
  async getOptions() {
    const [zones, categories, services] = await Promise.all([
      this.prisma.zone.findMany(ACTIVE_NAMES),
      this.prisma.category.findMany(ACTIVE_NAMES),
      this.prisma.typeOfWork.findMany(ACTIVE_NAMES),
    ]);
    return {
      zones: toNames(zones),
      categories: toNames(categories),
      services: toNames(services),
    };
  }

  /** Saves the request as a customer and notifies the admin. */
  async create(dto: QuoteRequestDto) {
    const { zones, categories, services } = await this.getOptions();
    const isListed = (value: string, names: string[]) =>
      value === OTHER || names.includes(value);

    if (
      !isListed(dto.zone, zones) ||
      !isListed(dto.category, categories) ||
      !isListed(dto.service, services)
    ) {
      throw new BadRequestException('Choose an option from the list');
    }

    const message = dto.message?.trim();
    await this.prisma.customerInfo.create({
      data: {
        name: dto.name.trim(),
        phone: dto.phone.trim(),
        zone: dto.zone,
        category: dto.category,
        address: [{ id: randomUUID(), add: dto.address?.trim() ?? '' }],
        details: `Website request: ${dto.service}${message ? `. ${message}` : ''}`,
        notifications: { create: { service: dto.service } },
      },
    });
  }
}
