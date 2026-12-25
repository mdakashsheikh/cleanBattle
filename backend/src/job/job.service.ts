import { Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { JobDto } from './job.dto.js';

const include = {
  customer: { select: { name: true, phone: true } },
} satisfies Prisma.JobInclude;

type JobRow = Prisma.JobGetPayload<{ include: typeof include }>;

const toJobResponse = (row: JobRow) => ({
  ...row,
  workDate: row.workDate.toISOString().slice(0, 10),
});

const toData = (dto: JobDto) => ({ ...dto, workDate: new Date(dto.workDate) });

@Injectable()
export class JobService {
  constructor(private readonly prisma: PrismaService) {}

  async list(date: string) {
    const rows = await this.prisma.job.findMany({
      where: { workDate: new Date(date) },
      orderBy: [
        { startTime: { sort: 'asc', nulls: 'last' } },
        { createdAt: 'asc' },
      ],
      include,
    });
    return rows.map(toJobResponse);
  }

  async create(dto: JobDto) {
    await this.requireTeamAndCustomer(dto);
    return toJobResponse(
      await this.prisma.job.create({ data: toData(dto), include }),
    );
  }

  async update(id: string, dto: JobDto) {
    await this.requireTeamAndCustomer(dto);
    return toJobResponse(
      await this.prisma.job.update({
        where: { id },
        data: toData(dto),
        include,
      }),
    );
  }

  async remove(id: string) {
    await this.prisma.job.delete({ where: { id } });
  }

  private async requireTeamAndCustomer({ teamId, customerId }: JobDto) {
    const [teams, customers] = await Promise.all([
      this.prisma.team.count({ where: { id: teamId } }),
      this.prisma.customerInfo.count({ where: { id: customerId } }),
    ]);
    if (!teams) throw new NotFoundException('Team not found');
    if (!customers) throw new NotFoundException('Customer not found');
  }
}
