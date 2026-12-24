'use client';
import Link from 'next/link';
import { Calendar, type CalendarDateTemplateEvent } from 'primereact/calendar';
import { OverlayPanel } from 'primereact/overlaypanel';
import { Toast } from 'primereact/toast';
import { useMemo, useRef, useState } from 'react';
import { useNotify } from '@/hooks/useNotify';
import { customerInfoService } from '@/services/customerInfo';
import type { CustomerInfo } from '@/types';
import { getScheduledFollowUps } from '@/utils/dashboardStats';
import { formatTime } from '@/utils/formatTime';

const FollowUpCalendar = () => {
    const panel = useRef<OverlayPanel>(null);
    const { toast, notifyError } = useNotify();
    const [customers, setCustomers] = useState<CustomerInfo[] | null>(null);
    const [day, setDay] = useState(() => new Date());

    const followUpsByDay = useMemo(() => Map.groupBy(getScheduledFollowUps(customers ?? []), (item) => item.date.toDateString()), [customers]);
    const selected = followUpsByDay.get(day.toDateString()) ?? [];

    // Loaded on every opening, so new dates from the Manager Panel show up.
    const load = () => customerInfoService.list().then(setCustomers).catch(notifyError);

    const close = () => panel.current?.hide();

    /** Marks the days that have follow ups with a dot, red when they are late. No `span`: the theme gives those a hover color. */
    const renderDay = ({ day: date, month, year }: CalendarDateTemplateEvent) => {
        const items = followUpsByDay.get(new Date(year, month, date).toDateString());
        if (!items) return date;

        return (
            <strong className="relative flex size-full items-center justify-center font-semibold">
                {date}
                <i className={`absolute bottom-0.5 size-1.5 rounded-full [.p-highlight_&]:bg-white ${items[0].status === 'overdue' ? 'bg-red-600' : 'bg-indigo-600'}`} />
                <span className="sr-only">{`, follow ups: ${items.length}`}</span>
            </strong>
        );
    };

    return (
        <>
            <Toast ref={toast} />
            <button type="button" className="p-link layout-topbar-button" aria-label="Calendar" aria-haspopup="dialog" onClick={(e) => panel.current?.toggle(e)}>
                <i className="pi pi-calendar" />
                <span>Calendar</span>
            </button>

            <OverlayPanel ref={panel} onShow={load} className="w-96 max-w-[95vw]" pt={{ content: { className: 'p-0' } }}>
                <Calendar inline value={day} onChange={(e) => e.value && setDay(e.value)} dateTemplate={renderDay} className="w-full" panelClassName="border-0 [&_.p-highlight]:bg-indigo-600 [&_.p-highlight]:text-white [&_td]:px-0 [&_td]:py-1" />

                <div className="border-t border-gray-200 p-4">
                    <h2 className="m-0 mb-2 text-base font-semibold">{day.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</h2>
                    {selected.length ? (
                        <ul className="-mx-2 my-0 max-h-48 list-none overflow-y-auto p-0">
                            {selected.map(({ customer, follow }) => (
                                <li key={customer._id}>
                                    <Link href={`/admin/pages/customer_info?search=${encodeURIComponent(customer.phone || customer.name)}`} onClick={close} className="block rounded-lg px-2 py-2 hover:bg-gray-100">
                                        <span className="block font-semibold wrap-anywhere text-gray-900">{customer.name}</span>
                                        <span className="block text-sm wrap-anywhere text-gray-600">{[follow.ptime && formatTime(follow.ptime), customer.phone, follow.add1 || customer.zone].filter(Boolean).join(' · ')}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="m-0 text-sm text-gray-600">{customers ? 'No follow ups on this day.' : 'Loading follow ups...'}</p>
                    )}
                    <Link href="/admin/pages/manager_panel" onClick={close} className="mt-3 inline-block text-sm font-medium">
                        Set dates in the Manager Panel
                    </Link>
                </div>
            </OverlayPanel>
        </>
    );
};

export default FollowUpCalendar;
