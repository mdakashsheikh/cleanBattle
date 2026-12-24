import type { NotificationList } from '@/types';
import { api } from './api';

export const notificationService = {
    list: async () => (await api.get<NotificationList>('/notifications')).data,
    markRead: (id: string) => api.post(`/notifications/${id}/read`),
    /** Marks everything created up to `until`. */
    markAllRead: (until: string) => api.post('/notifications/read-all', { until })
};
