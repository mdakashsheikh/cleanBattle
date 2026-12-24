import type { Admin, ProfilePayload } from '@/types';
import { api } from './api';

export const authService = {
    login: (email: string, password: string, remember: boolean) => api.post<Admin>('/auth/login', { email, password, remember }),
    logout: () => api.post('/auth/logout'),
    updateProfile: async (data: ProfilePayload) => (await api.patch<Admin>('/auth/me', data)).data,
    changePassword: (currentPassword: string, newPassword: string) => api.post('/auth/change-password', { currentPassword, newPassword }),
    me: async () => (await api.get<Admin>('/auth/me')).data
};
