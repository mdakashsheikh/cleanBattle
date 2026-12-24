import { toResponse } from '../common/to-response.js';
import { ToggleDto } from '../common/toggle.dto.js';
import { MasterDataDto } from './master-data.dto.js';

export interface MasterDataRow {
  id: string;
  name: string;
  details: string | null;
  isActive: boolean;
  date: Date;
}

/** The part of a Prisma model delegate that the master data tables use. */
interface MasterDataDelegate {
  create(args: { data: MasterDataDto }): Promise<MasterDataRow>;
  findMany(args: { orderBy: { date: 'desc' } }): Promise<MasterDataRow[]>;
  update(args: {
    where: { id: string };
    data: Partial<MasterDataDto> & { isActive?: boolean };
  }): Promise<MasterDataRow>;
  delete(args: { where: { id: string } }): Promise<MasterDataRow>;
}

/** Shared CRUD for the tables that only hold a name, details and a status. */
export abstract class MasterDataService {
  protected constructor(private readonly model: MasterDataDelegate) {}

  async create(dto: MasterDataDto) {
    return toResponse(await this.model.create({ data: dto }));
  }

  async findAll() {
    const rows = await this.model.findMany({ orderBy: { date: 'desc' } });
    return { AllData: rows.map(toResponse) };
  }

  async update(id: string, dto: MasterDataDto) {
    return toResponse(await this.model.update({ where: { id }, data: dto }));
  }

  async remove(id: string) {
    await this.model.delete({ where: { id } });
    return 'Deleted';
  }

  async toggle(id: string, { is_active }: ToggleDto) {
    const data = { isActive: is_active === '1' };
    return toResponse(await this.model.update({ where: { id }, data }));
  }
}
