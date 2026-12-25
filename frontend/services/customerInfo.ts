import type { ActiveStatus, CustomerInfo, CustomerInfoPayload, FollowUp, ListResponse } from '@/types';
import { api } from './api';

export const customerInfoService = {
    list: async () => (await api.get<ListResponse<CustomerInfo>>('/get-customer-info')).data.AllData,
    create: (data: CustomerInfoPayload) => api.post('/post-customer-info', data),
    update: (id: string, data: CustomerInfoPayload) => api.post(`/edit-customer-info/${id}`, data),
    toggle: (id: string, is_active: ActiveStatus) => api.post(`/toggle-customer-info/${id}`, { is_active }),
    updateFollows: (id: string, follows: FollowUp[], leadStatus: string) => api.post(`/edit-manager-panel/${id}`, { follows, leadStatus })
};
