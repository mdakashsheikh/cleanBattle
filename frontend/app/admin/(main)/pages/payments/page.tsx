'use client';
import { Button } from 'primereact/button';
import { Calendar } from 'primereact/calendar';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { InputText } from 'primereact/inputtext';
import { Toast } from 'primereact/toast';
import { useCallback, useEffect, useMemo, useState } from 'react';
import DialogFooter from '@/components/DialogFooter';
import { METHODS, METHOD_OPTIONS } from '@/components/payments/methods';
import InvoiceDialog from '@/components/payments/InvoiceDialog';
import PaymentForm from '@/components/payments/PaymentForm';
import PaymentSummary from '@/components/payments/PaymentSummary';
import TableSkeleton from '@/components/TableSkeleton';
import { tableProps } from '@/components/tableProps';
import { useNotify } from '@/hooks/useNotify';
import { customerInfoService } from '@/services/customerInfo';
import { masterDataServices } from '@/services/masterData';
import { teamService } from '@/services/teams';
import { mergeOptions } from '@/utils/customerOptions';
import { paymentService } from '@/services/payments';
import type { CustomerInfo, Payment, PaymentMethod, PaymentPayload } from '@/types';
import { isInDays } from '@/utils/dashboardStats';
import { getInvoiceNumber } from '@/utils/invoice';
import { getActiveNames } from '@/utils/getActiveNames';
import { formatMoney } from '@/utils/formatMoney';

interface Filters {
    search: string;
    days?: (Date | null)[] | null;
    method?: PaymentMethod;
    worker?: string;
    cash?: 'worker' | 'office';
}

const CASH_OPTIONS = [
    { value: 'worker', label: 'Cash with worker' },
    { value: 'office', label: 'Cash at office' }
];

const matchesFilters = (payment: Payment, { search, days, method, worker, cash }: Filters) => {
    const { customer, service, transactionId, receivedBy, note, paidAt } = payment;
    const cashIsWith = payment.method === 'cash' ? (payment.handedOverAt ? 'office' : 'worker') : undefined;
    const text = [getInvoiceNumber(payment), customer.name, customer.phone, service, transactionId, receivedBy, note].join('\n').toLowerCase();
    return text.includes(search.trim().toLowerCase()) && (!method || payment.method === method) && (!worker || receivedBy === worker) && (!cash || cashIsWith === cash) && (!days || isInDays(paidAt, days));
};

const PaymentsPage = () => {
    const { toast, notifySuccess, notifyError } = useNotify();
    const [payments, setPayments] = useState<Payment[] | null>(null);
    const [customers, setCustomers] = useState<CustomerInfo[]>([]);
    const [filters, setFilters] = useState<Filters>({ search: '' });
    /** The open form: a payment to edit, or "new". */
    const [editing, setEditing] = useState<Payment | 'new' | null>(null);
    const [services, setServices] = useState<string[]>([]);
    const [members, setMembers] = useState<string[]>([]);
    const [invoice, setInvoice] = useState<Payment | null>(null);
    const [toDelete, setToDelete] = useState<Payment | null>(null);

    const visible = useMemo(() => payments?.filter((payment) => matchesFilters(payment, filters)) ?? [], [payments, filters]);
    const usedWorkers = useMemo(() => [...new Set(payments?.flatMap((payment) => payment.receivedBy ?? []))].sort(), [payments]);

    const load = useCallback(() => paymentService.list().then(setPayments).catch(notifyError), [notifyError]);

    useEffect(() => {
        load();
        customerInfoService.list().then(setCustomers).catch(notifyError);
        teamService
            .list()
            .then((teams) => setMembers(teams.flatMap((team) => team.members.map((member) => member.name))))
            .catch(notifyError);
        masterDataServices.typeOfWork
            .list()
            .then((list) => setServices(getActiveNames(list).map((name) => name.trim())))
            .catch(notifyError);
    }, [load, notifyError]);

    const updateFilters = (changes: Partial<Filters>) => setFilters({ ...filters, ...changes });

    const run = async (action: Promise<unknown>, message: string) => {
        try {
            await action;
            setEditing(null);
            setToDelete(null);
            notifySuccess(message);
            await load();
        } catch (error) {
            notifyError(error);
        }
    };

    const save = (data: PaymentPayload) => (editing && editing !== 'new' ? run(paymentService.update(editing.id, data), 'Payment is Updated') : run(paymentService.create(data).then(setInvoice), 'New Payment is Created'));

    const renderReceived = ({ id, method, transactionId, receivedBy, handedOverAt }: Payment) => {
        if (method !== 'cash') return transactionId ? <span className="wrap-anywhere">{transactionId}</span> : <span className="text-sm text-gray-500">No transaction ID</span>;

        return (
            <div className="flex flex-col items-start gap-1">
                <span className="font-medium text-gray-900">{receivedBy}</span>
                {handedOverAt ? (
                    <Button label="At office" icon="pi pi-check" size="small" text severity="success" className="p-0" tooltip="Click to undo" onClick={() => run(paymentService.setHandedOver(id, false), 'Cash is with the worker again')} />
                ) : (
                    <Button label="Mark as given to office" size="small" outlined severity="warning" className="bg-white px-2 py-1" onClick={() => run(paymentService.setHandedOver(id, true), 'Cash is at the office')} />
                )}
            </div>
        );
    };

    return (
        <div className="card">
            <Toast ref={toast} />
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <h2 className="m-0">Payments</h2>
                <Button label="Add Payment" icon="pi pi-plus" onClick={() => setEditing('new')} />
            </div>

            {payments ? (
                <>
                    <PaymentSummary payments={visible} />
                    <DataTable
                        {...tableProps}
                        dataKey="id"
                        value={visible}
                        currentPageReportTemplate="Showing {first} to {last} Out of {totalRecords} Payments"
                        emptyMessage={payments.length ? 'No payments match your search.' : 'No payments yet.'}
                        header={
                            <div className="grid gap-2 font-normal sm:grid-cols-3">
                                <IconField iconPosition="left" className="min-w-0">
                                    <InputIcon className="pi pi-search" />
                                    <InputText type="search" className="w-full" value={filters.search} onChange={(e) => updateFilters({ search: e.target.value })} placeholder="Search..." aria-label="Search" />
                                </IconField>
                                <Calendar
                                    value={filters.days}
                                    onChange={(e) => updateFilters({ days: e.value })}
                                    selectionMode="range"
                                    readOnlyInput
                                    hideOnRangeSelection
                                    showButtonBar
                                    dateFormat="d M"
                                    placeholder="Date"
                                    aria-label="Date"
                                    showIcon
                                    className="w-full min-w-0"
                                    inputClassName="min-w-0"
                                />
                                <Dropdown value={filters.method} options={METHOD_OPTIONS} onChange={(e) => updateFilters({ method: e.value })} showClear placeholder="Paid by" aria-label="Paid by" className="w-full min-w-0" />
                                <Dropdown value={filters.worker} options={usedWorkers} onChange={(e) => updateFilters({ worker: e.value })} showClear placeholder="Worker" aria-label="Worker" emptyMessage="No workers yet" className="w-full min-w-0" />
                                <Dropdown value={filters.cash} options={CASH_OPTIONS} onChange={(e) => updateFilters({ cash: e.value })} showClear placeholder="Cash is with" aria-label="Cash is with" className="w-full min-w-0" />
                            </div>
                        }
                    >
                        <Column
                            field="paidAt"
                            header="Date"
                            sortable
                            bodyClassName="whitespace-nowrap"
                            body={(payment: Payment) => (
                                <>
                                    <div>{new Date(payment.paidAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                                    <div className="text-sm">{getInvoiceNumber(payment)}</div>
                                </>
                            )}
                        />
                        <Column
                            field="customer.name"
                            header="Customer"
                            sortable
                            body={({ customer }: Payment) => (
                                <>
                                    <div className="font-semibold text-gray-900">{customer.name}</div>
                                    <div className="text-sm">{customer.phone}</div>
                                </>
                            )}
                        />
                        <Column field="amount" header="Amount" sortable bodyClassName="font-semibold whitespace-nowrap text-gray-900" body={({ amount }: Payment) => formatMoney(amount)} />
                        <Column header="Paid By" body={({ method }: Payment) => <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${METHODS[method].badge}`}>{METHODS[method].label}</span>} />
                        <Column header="Transaction / Worker" body={renderReceived} />
                        <Column
                            header="Service"
                            body={({ service, note }: Payment) => (
                                <>
                                    <div>{service}</div>
                                    <div className="text-sm">{note}</div>
                                </>
                            )}
                        />
                        <Column
                            header="Action"
                            body={(payment: Payment) => (
                                <div className="flex gap-2">
                                    <Button icon="pi pi-file" rounded outlined severity="success" aria-label="Invoice" tooltip="Invoice" tooltipOptions={{ position: 'top' }} onClick={() => setInvoice(payment)} />
                                    <Button icon="pi pi-pencil" rounded outlined aria-label="Edit" onClick={() => setEditing(payment)} />
                                    <Button icon="pi pi-trash" rounded outlined severity="danger" aria-label="Delete" onClick={() => setToDelete(payment)} />
                                </div>
                            )}
                        />
                    </DataTable>
                </>
            ) : (
                <TableSkeleton />
            )}

            {invoice && <InvoiceDialog key={invoice.id} payment={invoice} onSuccess={notifySuccess} onError={notifyError} onClose={() => setInvoice(null)} />}

            {editing && <PaymentForm payment={editing === 'new' ? undefined : editing} customers={customers} workers={mergeOptions(usedWorkers, members)} services={services} onSave={save} onClose={() => setEditing(null)} />}

            <Dialog
                visible={toDelete !== null}
                header="Confirm"
                modal
                className="w-[450px] max-w-[95vw]"
                footer={<DialogFooter cancelLabel="No" confirmLabel="Yes" onCancel={() => setToDelete(null)} onConfirm={() => toDelete && run(paymentService.remove(toDelete.id), 'Payment is Deleted')} />}
                onHide={() => setToDelete(null)}
            >
                {toDelete && (
                    <p className="m-0">
                        Are you sure you want to delete the payment of <b>{formatMoney(toDelete.amount)}</b> from <b>{toDelete.customer.name}</b>?
                    </p>
                )}
            </Dialog>
        </div>
    );
};

export default PaymentsPage;
