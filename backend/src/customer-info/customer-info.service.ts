import { Injectable } from '@nestjs/common';
import { toResponse } from '../common/to-response.js';
import { ToggleDto } from '../common/toggle.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CustomerInfoDto, ManagerPanelDto } from './customer-info.dto.js';

@Injectable()
export class CustomerInfoService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CustomerInfoDto) {
    return toResponse(await this.prisma.customerInfo.create({ data: dto }));
  }

  async findAll() {
    const rows = await this.prisma.customerInfo.findMany({
      orderBy: { date: 'desc' },
    });
    return { AllData: rows.map(toResponse) };
  }

  async update(id: string, dto: CustomerInfoDto) {
    return toResponse(
      await this.prisma.customerInfo.update({ where: { id }, data: dto }),
    );
  }

  async updateFollows(id: string, { follows }: ManagerPanelDto) {
    return toResponse(
      await this.prisma.customerInfo.update({
        where: { id },
        data: { follows },
      }),
    );
  }

  async remove(id: string) {
    await this.prisma.customerInfo.delete({ where: { id } });
    return 'Deleted';
  }

  async toggle(id: string, { is_active }: ToggleDto) {
    return toResponse(
      await this.prisma.customerInfo.update({
        where: { id },
        data: { isActive: is_active === '1' },
      }),
    );
  }
}
