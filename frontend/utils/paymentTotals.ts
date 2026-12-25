import type { Payment } from '@/types';

// Counted in paisa, because adding decimals gives rounding errors.
const sum = (payments: Payment[]) => payments.reduce((total, { amount }) => total + Math.round(amount * 100), 0) / 100;

export function getPaymentTotals(payments: Payment[], now = new Date()) {
    const isWithWorker = ({ method, handedOverAt }: Payment) => method === 'cash' && !handedOverAt;
    const withWorkers = payments.filter(isWithWorker);

    return {
        total: sum(payments),
        thisMonth: sum(
            payments.filter(({ paidAt }) => {
                const date = new Date(paidAt);
                return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
            })
        ),
        online: sum(payments.filter(({ method }) => method !== 'cash')),
        cashAtOffice: sum(payments.filter(({ method, handedOverAt }) => method === 'cash' && handedOverAt)),
        /** Mobile, bank, and the cash that workers gave to the office. */
        deposited: sum(payments.filter((payment) => !isWithWorker(payment))),
        withWorkers: sum(withWorkers),
        /** Who still has how much cash, the most first. */
        workers: [...Map.groupBy(withWorkers, (payment) => payment.receivedBy ?? '')].map(([name, items]) => ({ name, amount: sum(items) })).sort((a, b) => b.amount - a.amount)
    };
}
