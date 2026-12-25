import type { PaymentMethod } from '@/types';

export const METHODS: Record<PaymentMethod, { label: string; badge: string }> = {
    bkash: { label: 'bKash', badge: 'bg-pink-100 text-pink-800' },
    nagad: { label: 'Nagad', badge: 'bg-orange-100 text-orange-800' },
    rocket: { label: 'Rocket', badge: 'bg-purple-100 text-purple-800' },
    bank: { label: 'Bank', badge: 'bg-blue-100 text-blue-800' },
    cash: { label: 'Cash', badge: 'bg-green-100 text-green-800' }
};

export const METHOD_OPTIONS = (Object.keys(METHODS) as PaymentMethod[]).map((value) => ({ value, label: METHODS[value].label }));
