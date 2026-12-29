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

/** Lead statuses that follow the work of a customer. The admin sets the others. */
const TEAM_SENT = 'Team sent';
const COMPLETED = 'Completed';
const BOOKED = 'Booked';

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
    return this.prisma.$transaction(async (tx) => {
      const job = await tx.job.create({ data: toData(dto), include });
      await this.updateLeadStatus(tx, job.customerId, job.status === 'done');
      return toJobResponse(job);
    });
  }

  async update(id: string, dto: JobDto) {
    await this.requireTeamAndCustomer(dto);
    return this.prisma.$transaction(async (tx) => {
      const before = await tx.job.findUniqueOrThrow({ where: { id } });
      const job = await tx.job.update({
        where: { id },
        data: toData(dto),
        include,
      });
      const finished = job.status === 'done' && before.status !== 'done';
      await this.updateLeadStatus(tx, job.customerId, finished);
      if (before.customerId !== job.customerId) {
        await this.updateLeadStatus(tx, before.customerId);
      }
      return toJobResponse(job);
    });
  }

  async remove(id: string) {
    await this.prisma.$transaction(async (tx) => {
      const { customerId } = await tx.job.delete({ where: { id } });
      await this.updateLeadStatus(tx, customerId);
    });
  }

  /** `finished` is true when work of this customer was just done. */
  private async updateLeadStatus(
    tx: Prisma.TransactionClient,
    customerId: string,
    finished = false,
  ) {
    const [{ leadStatus }, planned, done] = await Promise.all([
      tx.customerInfo.findUniqueOrThrow({ where: { id: customerId } }),
      tx.job.count({ where: { customerId, status: 'planned' } }),
      tx.job.count({ where: { customerId, status: 'done' } }),
    ]);

    let next = leadStatus;
    if (planned) next = TEAM_SENT;
    else if (finished) next = COMPLETED;
    else if (leadStatus === TEAM_SENT) next = BOOKED;
    else if (leadStatus === COMPLETED && !done) next = BOOKED;

    if (next !== leadStatus) {
      await tx.customerInfo.update({
        where: { id: customerId },
        data: { leadStatus: next },
      });
    }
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
