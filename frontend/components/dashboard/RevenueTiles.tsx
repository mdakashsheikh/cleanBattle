import type { Payment } from '@/types';
import { formatMoney } from '@/utils/formatMoney';
import { getPaymentTotals } from '@/utils/paymentTotals';
import StatTile from './StatTile';

const PAYMENTS = '/admin/pages/payments';

/** `payments` is null until they are loaded. */
const RevenueTiles = ({ payments }: { payments: Payment[] | null }) => {
    const { total, thisMonth, deposited, withWorkers, workers } = getPaymentTotals(payments ?? []);
    const show = (amount: number) => (payments ? formatMoney(amount) : '–');
    const isDue = withWorkers > 0;

    return (
        <div className="grid gap-6 xl:grid-cols-3">
            <StatTile label="Total revenue" value={show(total)} note={`${show(thisMonth)} this month`} icon="pi-wallet" tone="indigo" href={PAYMENTS} />
            <StatTile label="Deposited at office" value={show(deposited)} note="Mobile, bank and cash" icon="pi-check-circle" tone="green" href={PAYMENTS} />
            <StatTile
                label="Not deposited yet"
                value={show(withWorkers)}
                note={isDue ? `With ${workers.map(({ name, amount }) => `${name} ${formatMoney(amount)}`).join(', ')}` : 'No cash with workers'}
                icon="pi-exclamation-circle"
                tone={isDue ? 'red' : 'gray'}
                href={PAYMENTS}
            />
        </div>
    );
};

export default RevenueTiles;
