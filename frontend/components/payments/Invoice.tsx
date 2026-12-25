import type { Ref } from 'react';
import { contact } from '@/landing/contact';
import type { Payment } from '@/types';
import { formatMoney } from '@/utils/formatMoney';
import { formatInvoiceDate, getInvoiceNumber } from '@/utils/invoice';
import { METHODS } from './methods';

/** The paper the customer gets. It has the shape of an A5 page. */
const Invoice = ({ payment, ref }: { payment: Payment; ref: Ref<HTMLDivElement> }) => {
    const { customer, service, amount, method, transactionId, receivedBy } = payment;
    const company = [contact.phone, contact.email].filter(Boolean).join(' · ');
    const paidWith = [METHODS[method].label, transactionId && `Transaction ID ${transactionId}`, receivedBy && `Received by ${receivedBy}`].filter(Boolean);

    return (
        <div ref={ref} className="flex min-h-[794px] w-[560px] flex-col bg-white p-10 text-gray-700">
            <div className="flex items-start justify-between border-b-2 border-navy pb-6">
                <div>
                    {/* A plain image, so it can be copied into the PDF. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/layout/images/logo.png" alt="CleanBattle" className="h-10" />
                    {company && <div className="mt-2 text-sm">{company}</div>}
                </div>
                <div className="text-right">
                    <div className="text-2xl font-semibold text-navy">Invoice</div>
                    <div className="mt-1 text-lg font-semibold whitespace-nowrap text-gray-900">{getInvoiceNumber(payment)}</div>
                    <div className="text-sm">{formatInvoiceDate(payment)}</div>
                </div>
            </div>

            <div className="mt-8">
                <div className="text-sm text-gray-500">Billed to</div>
                <div className="mt-1 text-lg font-semibold wrap-anywhere text-gray-900">{customer.name}</div>
                <div>{customer.phone?.split(',')[0]}</div>
                <div className="wrap-anywhere">{customer.address[0]?.add}</div>
            </div>

            <div className="mt-8 flex justify-between gap-6 border-b border-gray-300 pb-2 text-sm text-gray-500">
                <span>Service</span>
                <span>Amount</span>
            </div>
            <div className="flex justify-between gap-6 border-b border-gray-200 py-4 text-gray-900">
                <span className="wrap-anywhere">{service || 'Cleaning service'}</span>
                <span className="whitespace-nowrap">{formatMoney(amount)}</span>
            </div>

            <div className="mt-6 flex items-center justify-between rounded-lg bg-mist px-5 py-4">
                <span className="font-medium text-navy">Amount paid</span>
                <span className="text-2xl font-semibold text-navy">{formatMoney(amount)}</span>
            </div>

            <div className="mt-6 text-sm">
                <div className="text-gray-500">Paid with</div>
                {paidWith.map((line) => (
                    <div key={line} className="wrap-anywhere text-gray-900">
                        {line}
                    </div>
                ))}
            </div>

            <div className="mt-auto pt-10 text-center text-sm">Thank you for choosing CleanBattle.</div>
        </div>
    );
};

export default Invoice;
