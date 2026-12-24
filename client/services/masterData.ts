import type { ActiveStatus, ListResponse, MasterData, MasterDataPayload } from '@/types';
import { api } from './api';

const createService = (path: string, togglePath = path) => ({
    list: async () => (await api.get<ListResponse<MasterData>>(`/get-${path}`)).data.AllData,
    create: (data: MasterDataPayload) => api.post(`/post-${path}`, data),
    update: (id: string, data: MasterDataPayload) => api.post(`/edit-${path}/${id}`, data),
    remove: (id: string) => api.delete(`/delete-${path}/${id}`),
    toggle: (id: string, is_active: ActiveStatus) => api.post(`/toggle-${togglePath}/${id}`, { is_active })
});

export const masterDataServices = {
    dataSource: createService('data-source', 'source-data'),
    dataGroup: createService('data-group'),
    priorityGroup: createService('priority'),
    potentialCustomer: createService('potential'),
    typeOfWork: createService('type-work'),
    zone: createService('zone'),
    category: createService('category')
};

export type MasterDataResource = keyof typeof masterDataServices;
