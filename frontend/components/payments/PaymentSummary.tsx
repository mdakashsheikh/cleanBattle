import type { Payment } from '@/types';
import { formatMoney } from '@/utils/formatMoney';
import { getPaymentTotals } from '@/utils/paymentTotals';

/** Totals of the given payments, and which worker still has how much cash. */
const PaymentSummary = ({ payments }: { payments: Payment[] }) => {
    const { total, online, cashAtOffice, withWorkers, workers } = getPaymentTotals(payments);

    const cards = [
        { label: 'Total received', amount: total },
        { label: 'Mobile and bank', amount: online },
        { label: 'Cash at office', amount: cashAtOffice },
        { label: 'Cash with workers', amount: withWorkers, isDue: withWorkers > 0 }
    ];

    return (
        <div className="mb-6">
            <dl className="m-0 grid grid-cols-2 gap-3 xl:grid-cols-4">
                {cards.map(({ label, amount, isDue }) => (
                    <div key={label} className={`rounded-xl border p-4 ${isDue ? 'border-amber-300 bg-amber-50' : 'border-gray-200'}`}>
                        <dt className="text-sm text-gray-600">{label}</dt>
                        <dd className="m-0 mt-1 text-xl font-semibold wrap-anywhere text-gray-900">{formatMoney(amount)}</dd>
                    </div>
                ))}
            </dl>
            {workers.length > 0 && (
                <p className="mt-3 mb-0 text-sm text-gray-700">
                    Still with: <strong className="font-semibold">{workers.map(({ name, amount }) => `${name} ${formatMoney(amount)}`).join(' · ')}</strong>
                </p>
            )}
        </div>
    );
};

export default PaymentSummary;
