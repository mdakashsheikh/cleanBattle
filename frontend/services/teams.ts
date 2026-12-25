import type { Job, JobPayload, Team, TeamPayload } from '@/types';
import { api } from './api';

export const teamService = {
    list: async () => (await api.get<Team[]>('/teams')).data,
    create: (data: TeamPayload) => api.post('/teams', data),
    update: (id: string, data: TeamPayload) => api.patch(`/teams/${id}`, data)
};

export const jobService = {
    /** The work of one day, as in "2026-12-25". */
    list: async (date: string) => (await api.get<Job[]>('/jobs', { params: { date } })).data,
    create: (data: JobPayload) => api.post('/jobs', data),
    update: (id: string, data: JobPayload) => api.patch(`/jobs/${id}`, data),
    remove: (id: string) => api.delete(`/jobs/${id}`)
};
