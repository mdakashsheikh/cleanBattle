import { Injectable } from '@nestjs/common';
import { toResponse } from '../common/to-response.js';
import { ToggleDto } from '../common/toggle.dto.js';
import type { CustomerInfo } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CustomerInfoDto, ManagerPanelDto } from './customer-info.dto.js';

/** Prisma returns Decimal, which JSON would turn into a string. */
function toCustomerResponse(row: CustomerInfo) {
  return toResponse({
    ...row,
    quotedPrice: row.quotedPrice?.toNumber() ?? null,
  });
}

@Injectable()
export class CustomerInfoService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CustomerInfoDto) {
    return toCustomerResponse(
      await this.prisma.customerInfo.create({ data: dto }),
    );
  }

  async findAll() {
    const rows = await this.prisma.customerInfo.findMany({
      orderBy: { date: 'desc' },
    });
    return { AllData: rows.map(toCustomerResponse) };
  }

  async update(id: string, dto: CustomerInfoDto) {
    return toCustomerResponse(
      await this.prisma.customerInfo.update({ where: { id }, data: dto }),
    );
  }

  async updateFollows(id: string, { follows, leadStatus }: ManagerPanelDto) {
    return toCustomerResponse(
      await this.prisma.customerInfo.update({
        where: { id },
        data: { follows, leadStatus },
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
      }),
    );
  }
}
