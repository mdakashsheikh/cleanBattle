import type { QuoteOptions, QuoteRequest } from '@/types';
import { api } from './api';

export const quoteRequestService = {
    options: async () => (await api.get<QuoteOptions>('/quote-request/options')).data,
    send: (data: QuoteRequest) => api.post('/quote-request', data)
};
