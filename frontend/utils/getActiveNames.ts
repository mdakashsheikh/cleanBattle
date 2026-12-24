import type { MasterData } from '@/types';

export const getActiveNames = (records: MasterData[]) => records.filter((record) => record.is_active === '1').map((record) => record.name);
