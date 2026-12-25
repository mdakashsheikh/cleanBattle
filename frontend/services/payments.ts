import type { Payment, PaymentPayload } from '@/types';
import { api } from './api';

export const paymentService = {
    list: async () => (await api.get<Payment[]>('/payments')).data,
    create: async (data: PaymentPayload) => (await api.post<Payment>('/payments', data)).data,
    update: (id: string, data: PaymentPayload) => api.patch(`/payments/${id}`, data),
    remove: (id: string) => api.delete(`/payments/${id}`),
    setHandedOver: (id: string, handedOver: boolean) => api.patch(`/payments/${id}/handover`, { handedOver })
};
