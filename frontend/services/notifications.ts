import type { NotificationList } from '@/types';
import { api } from './api';

export const notificationService = {
    list: async () => (await api.get<NotificationList>('/notifications')).data,
    markRead: (id: string) => api.post(`/notifications/${id}/read`),
    /** Without a customer, marks all follow ups of the day. */
    markFollowUpsRead: (day: string, customerId?: string) => api.post('/notifications/follow-ups/read', { day, customerId }),
    /** Marks everything created up to `until`. */
    markAllRead: (until: string) => api.post('/notifications/read-all', { until })
};
