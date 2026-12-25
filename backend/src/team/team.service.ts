import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { TeamDto } from './team.dto.js';

/** Plain objects, because Prisma does not save class instances as JSON. */
const toData = ({ members, ...dto }: TeamDto) => ({
  ...dto,
  members: members.map(({ id, name, phone = '' }) => ({ id, name, phone })),
});

@Injectable()
export class TeamService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.team.findMany({ orderBy: { createdAt: 'asc' } });
  }

  create(dto: TeamDto) {
    return this.prisma.team.create({ data: toData(dto) });
  }

  update(id: string, dto: TeamDto) {
    return this.prisma.team.update({ where: { id }, data: toData(dto) });
  }
}
