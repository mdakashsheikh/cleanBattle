import { Calendar } from 'primereact/calendar';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { useState } from 'react';
import DialogFooter from '@/components/DialogFooter';
import FormField from '@/components/FormField';
import MoneyInput from '@/components/MoneyInput';
import type { CustomerInfo, Payment, PaymentPayload } from '@/types';
import { METHOD_OPTIONS } from './methods';

type Form = Partial<PaymentPayload>;

const toForm = (payment?: Payment): Form =>
    payment
        ? {
              customerId: payment.customerId,
              amount: payment.amount,
              method: payment.method,
              transactionId: payment.transactionId ?? '',
              receivedBy: payment.receivedBy ?? '',
              service: payment.service ?? '',
              note: payment.note ?? '',
              paidAt: new Date(payment.paidAt)
          }
        : { method: 'bkash', paidAt: new Date() };

interface PaymentFormProps {
    /** Empty for a new payment. */
    payment?: Payment;
    customers: CustomerInfo[];
    /** Names used before, offered as suggestions. */
    workers: string[];
    services: string[];
    onSave: (data: PaymentPayload) => Promise<void>;
    onClose: () => void;
}

const PaymentForm = ({ payment, customers, workers, services, onSave, onClose }: PaymentFormProps) => {
    const [form, setForm] = useState(() => toForm(payment));
    const [submitted, setSubmitted] = useState(false);
    const [saving, setSaving] = useState(false);

    const update = (changes: Form) => setForm({ ...form, ...changes });

    const isCash = form.method === 'cash';
    const receivedBy = form.receivedBy?.trim() ?? '';
    const missing = {
        customer: submitted && !form.customerId,
        amount: submitted && !form.amount,
        paidAt: submitted && !form.paidAt,
        receivedBy: submitted && !receivedBy
    };

    const save = async () => {
        setSubmitted(true);
        const { customerId, amount, method, paidAt, transactionId = '', service = '', note = '' } = form;
        if (saving || !customerId || !amount || !method || !paidAt || (isCash && !receivedBy)) return;

        setSaving(true);
        await onSave({ customerId, amount, method, paidAt, transactionId, receivedBy, service, note });
        setSaving(false);
    };

    return (
        <Dialog visible header={payment ? 'Edit Payment' : 'Add Payment'} modal className="p-fluid w-[550px] max-w-[95vw]" footer={<DialogFooter onCancel={onClose} onConfirm={save} />} onHide={onClose}>
            <FormField label="Customer" htmlFor="customer" error={missing.customer && 'Customer is required.'}>
                <Dropdown
                    inputId="customer"
                    value={form.customerId}
                    options={customers.map(({ _id, name, phone }) => ({ value: _id, label: [name, phone].filter(Boolean).join(' · ') }))}
                    onChange={(e) => update({ customerId: e.value })}
                    filter
                    // Thousands of customers: only the visible ones are drawn.
                    virtualScrollerOptions={{ itemSize: 44 }}
                    placeholder="Select a Customer"
                    invalid={missing.customer}
                />
            </FormField>

            <FormField label="Service" htmlFor="service">
                <Dropdown inputId="service" value={form.service} options={services} onChange={(e) => update({ service: e.value })} editable placeholder="Select or type, shown on the invoice" emptyMessage="Type a service" />
            </FormField>

            <div className="grid gap-x-4 sm:grid-cols-2">
                <FormField label="Amount" htmlFor="amount" error={missing.amount && 'Amount is required.'}>
                    <MoneyInput id="amount" value={form.amount} onChange={(amount) => update({ amount: amount ?? undefined })} invalid={missing.amount} />
                </FormField>
                <FormField label="Date" htmlFor="paidAt" error={missing.paidAt && 'Date is required.'}>
                    <Calendar inputId="paidAt" value={form.paidAt} onChange={(e) => update({ paidAt: e.value ?? undefined })} dateFormat="dd/mm/yy" showIcon invalid={missing.paidAt} />
                </FormField>
                <FormField label="Paid By" htmlFor="method">
                    <Dropdown inputId="method" value={form.method} options={METHOD_OPTIONS} onChange={(e) => update({ method: e.value })} />
                </FormField>
                {isCash ? (
                    <FormField label="Cash Taken By" htmlFor="receivedBy" error={missing.receivedBy && 'Name of the worker is required.'}>
                        <Dropdown inputId="receivedBy" value={form.receivedBy} options={workers} onChange={(e) => update({ receivedBy: e.value })} editable placeholder="Name of the worker" emptyMessage="Type a name" invalid={missing.receivedBy} />
                    </FormField>
                ) : (
                    <FormField label="Transaction ID" htmlFor="transactionId">
                        <InputText id="transactionId" value={form.transactionId ?? ''} onChange={(e) => update({ transactionId: e.target.value })} autoComplete="off" />
                    </FormField>
                )}
            </div>

            <FormField label="Note" htmlFor="note">
                <InputText id="note" value={form.note ?? ''} onChange={(e) => update({ note: e.target.value })} />
            </FormField>
        </Dialog>
    );
};

export default PaymentForm;
