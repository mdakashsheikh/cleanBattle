import { Injectable } from '@nestjs/common';
import { toResponse } from '../common/to-response.js';
import { ToggleDto } from '../common/toggle.dto.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CustomerInfoDto, ManagerPanelDto } from './customer-info.dto.js';

/** The newest finished work, so the date follows when that work is edited or deleted. */
const include = {
  jobs: {
    where: { status: 'done' },
    orderBy: { workDate: 'desc' },
    take: 1,
    select: { workDate: true },
  },
} satisfies Prisma.CustomerInfoInclude;

type CustomerRow = Prisma.CustomerInfoGetPayload<{ include: typeof include }>;

function toCustomerResponse({ jobs, ...row }: CustomerRow) {
  return toResponse({
    ...row,
    // Prisma returns Decimal, which JSON would turn into a string.
    quotedPrice: row.quotedPrice?.toNumber() ?? null,
    /** As in "2026-12-25". */
    lastWorkDate: jobs[0]?.workDate.toISOString().slice(0, 10) ?? null,
  });
}

@Injectable()
export class CustomerInfoService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CustomerInfoDto) {
    return toCustomerResponse(
      await this.prisma.customerInfo.create({ data: dto, include }),
    );
  }

  async findAll() {
    const rows = await this.prisma.customerInfo.findMany({
      orderBy: { date: 'desc' },
      include,
    });
    return { AllData: rows.map(toCustomerResponse) };
  }

  async update(id: string, dto: CustomerInfoDto) {
    return toCustomerResponse(
      await this.prisma.customerInfo.update({
        where: { id },
        data: dto,
        include,
      }),
    );
  }

  async updateFollows(id: string, { follows, leadStatus }: ManagerPanelDto) {
    return toCustomerResponse(
      await this.prisma.customerInfo.update({
        where: { id },
        data: { follows, leadStatus },
        include,
      }),
    );
  }

  async remove(id: string) {
    await this.prisma.customerInfo.delete({ where: { id } });
    return 'Deleted';
  }

  async toggle(id: string, { is_active }: ToggleDto) {
    return toCustomerResponse(
      await this.prisma.customerInfo.update({
        where: { id },
        data: { isActive: is_active === '1' },
        include,
      }),
    );
  }
}
