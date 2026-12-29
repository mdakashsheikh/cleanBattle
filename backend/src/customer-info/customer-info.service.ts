import { Injectable } from '@nestjs/common';
import { toResponse } from '../common/to-response.js';
import { ToggleDto } from '../common/toggle.dto.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CustomerInfoDto, ManagerPanelDto } from './customer-info.dto.js';

/** Read from the work itself, so it follows when that work is edited or deleted. */
const include = {
  jobs: {
    where: { status: { in: ['planned', 'done'] } },
    orderBy: { workDate: 'desc' },
    select: {
      status: true,
      workDate: true,
      startTime: true,
      team: { select: { name: true } },
    },
  },
} satisfies Prisma.CustomerInfoInclude;

type CustomerRow = Prisma.CustomerInfoGetPayload<{ include: typeof include }>;

const toDay = (date: Date) => date.toISOString().slice(0, 10);

function toCustomerResponse({ jobs, ...row }: CustomerRow) {
  const lastDone = jobs.find(({ status }) => status === 'done');
  const nextPlanned = jobs.findLast(({ status }) => status === 'planned');

  return toResponse({
    ...row,
    // Prisma returns Decimal, which JSON would turn into a string.
    quotedPrice: row.quotedPrice?.toNumber() ?? null,
    /** As in "2026-12-25". */
    lastWorkDate: lastDone ? toDay(lastDone.workDate) : null,
    /** The first visit that is not done yet. */
    plannedWork: nextPlanned
      ? {
          team: nextPlanned.team.name,
          workDate: toDay(nextPlanned.workDate),
          startTime: nextPlanned.startTime,
        }
      : null,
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
