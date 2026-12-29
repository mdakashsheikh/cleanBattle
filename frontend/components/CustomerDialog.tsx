import type { DataTableRowClickEvent } from 'primereact/datatable';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import type { ReactNode } from 'react';
import type { CustomerInfo } from '@/types';
import { formatMoney } from '@/utils/formatMoney';
import { formatTime } from '@/utils/formatTime';
import { toWhatsAppNumber } from '@/utils/invoice';
import { formatVisit, fromDayText } from '@/utils/workDay';

const formatDay = (date: string | Date) => new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

/** Opens a customer, unless the click was on a control in the row or selected text to copy. */
export const onCustomerRowClick = (open: (customer: CustomerInfo) => void) => (event: DataTableRowClickEvent) => {
    const target = event.originalEvent.target as Element;
    if (target.closest('button, a, input, .p-togglebutton') || window.getSelection()?.toString()) return;
    open(event.data as CustomerInfo);
};

/** The name in a table. A button, so the details also open with the keyboard. */
export const CustomerName = ({ customer, onOpen }: { customer: CustomerInfo; onOpen: (customer: CustomerInfo) => void }) => (
    <button type="button" aria-haspopup="dialog" className="cursor-pointer text-left font-semibold wrap-anywhere text-gray-900 hover:underline" onClick={() => onOpen(customer)}>
        {customer.name}
    </button>
);

const Section = ({ title, rows }: { title: string; rows: [label: string, value: ReactNode][] }) => {
    const filled = rows.filter(([, value]) => value);
    if (filled.length === 0) return null;

    return (
        <section className="border-t border-gray-200 py-4">
            <h3 className="mt-0 mb-3 text-base font-semibold text-gray-900">{title}</h3>
            <dl className="m-0 grid gap-x-4 gap-y-1 sm:grid-cols-[9rem_1fr] sm:gap-y-2">
                {filled.map(([label, value]) => (
                    <div key={label} className="contents">
                        <dt className="text-gray-600">{label}</dt>
                        <dd className="m-0 mb-2 min-w-0 wrap-anywhere whitespace-pre-line text-gray-900 sm:mb-0">{value}</dd>
                    </div>
                ))}
            </dl>
        </section>
    );
};

const Lines = ({ items }: { items: string[] }) => items.map((item, i) => <div key={i}>{item}</div>);

interface CustomerDialogProps {
    customer: CustomerInfo;
    onEdit: () => void;
    onClose: () => void;
}

/** Everything that is saved about one customer. Empty fields are left out. */
const CustomerDialog = ({ customer, onEdit, onClose }: CustomerDialogProps) => {
    const { name, phone, whatsapp, email, zone, category, address, asset, building, tank, details, source, leadStatus, quotedPrice, contactDates, lastWorkDate, plannedWork, follows, date, is_active } = customer;
    const [follow] = follows;
    const numbers =
        phone
            ?.split(',')
            .map((number) => number.trim())
            .filter(Boolean) ?? [];
    const addresses = address.flatMap((item) => item.add || []);
    const assets = asset.filter(Boolean);
    const whatsappNumber = toWhatsAppNumber(whatsapp || phone);

    const footer = (
        <>
            <Button label="Close" text onClick={onClose} />
            <Button label="Edit" icon="pi pi-pencil" onClick={onEdit} />
        </>
    );

    return (
        <Dialog visible header={name || 'Customer'} modal dismissableMask className="w-[640px] max-w-[95vw]" footer={footer} onHide={onClose}>
            <Section
                title="Contact"
                rows={[
                    [
                        'Phone',
                        numbers.length > 0 &&
                            numbers.map((number) => (
                                <a key={number} href={`tel:${number.replace(/[^\d+]/g, '')}`} className="block w-fit text-indigo-700 underline">
                                    {number}
                                </a>
                            ))
                    ],
                    [
                        'WhatsApp',
                        whatsappNumber ? (
                            <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer" className="text-indigo-700 underline">
                                {whatsapp || 'Open chat'}
                            </a>
                        ) : (
                            whatsapp
                        )
                    ],
                    ['Email', email],
                    ['Address', addresses.length > 0 && <Lines items={addresses} />],
                    ['Zone', zone],
                    ['Category', category]
                ]}
            />
            <Section
                title="Work"
                rows={[
                    ['Team sent', plannedWork && formatVisit(plannedWork)],
                    ['Last work', lastWorkDate && formatDay(fromDayText(lastWorkDate))],
                    ['Quoted price', quotedPrice != null && formatMoney(quotedPrice)],
                    ['Building', building],
                    ['Tank', tank],
                    ['Assets', assets.length > 0 && <Lines items={assets} />]
                ]}
            />
            <Section
                title="Follow up"
                rows={[
                    ['Date', follow?.followDate && formatDay(follow.followDate)],
                    ['Time', follow?.ptime && formatTime(follow.ptime)],
                    ['For address', follow?.add1],
                    ['Priority', follow?.priority],
                    ['Potential', follow?.potential],
                    ['Feedback', follow?.feedback],
                    ['Last call', leadStatus],
                    ['Called on', contactDates]
                ]}
            />
            <Section
                title="Other"
                rows={[
                    ['Details', details],
                    ['Source', source],
                    ['Added on', formatDay(date)],
                    ['Status', is_active === '1' ? 'Active' : 'Inactive']
                ]}
            />
        </Dialog>
    );
};

export default CustomerDialog;
