import { Injectable } from '@nestjs/common';
import { toResponse } from '../../common/to-response.js';
import { ToggleDto } from '../../common/toggle.dto.js';
import type { TypeOfWork } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { TypeOfWorkDto } from './type-of-work.dto.js';

/** Prisma returns Decimal, which JSON would turn into a string. */
function toTypeOfWorkResponse(row: TypeOfWork) {
  return toResponse({ ...row, basePrice: row.basePrice?.toNumber() ?? null });
}

@Injectable()
export class TypeOfWorkService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: TypeOfWorkDto) {
    return toTypeOfWorkResponse(
      await this.prisma.typeOfWork.create({ data: dto }),
    );
  }

  async findAll() {
    const rows = await this.prisma.typeOfWork.findMany({
      orderBy: { date: 'desc' },
    });
    return { AllData: rows.map(toTypeOfWorkResponse) };
  }

  async update(id: string, dto: TypeOfWorkDto) {
    return toTypeOfWorkResponse(
      await this.prisma.typeOfWork.update({ where: { id }, data: dto }),
    );
  }

  async remove(id: string) {
    await this.prisma.typeOfWork.delete({ where: { id } });
    return 'Deleted';
  }

  async toggle(id: string, { is_active }: ToggleDto) {
    return toTypeOfWorkResponse(
      await this.prisma.typeOfWork.update({
        where: { id },
        data: { isActive: is_active === '1' },
      }),
    );
  }
}
