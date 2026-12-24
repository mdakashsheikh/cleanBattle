import type { Admin } from '@/types';
import { api } from './api';

export const authService = {
    login: (email: string, password: string, remember: boolean) => api.post<Admin>('/auth/login', { email, password, remember }),
    logout: () => api.post('/auth/logout'),
    me: async () => (await api.get<Admin>('/auth/me')).data
};
