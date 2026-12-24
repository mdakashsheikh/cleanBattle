import Link from 'next/link';
import type { FollowUpStatus, ScheduledFollowUp } from '@/utils/dashboardStats';

const STATUS: Record<FollowUpStatus, { label: string; icon: string; badge: string; dateBox: string }> = {
    overdue: { label: 'Overdue', icon: 'pi-exclamation-circle', badge: 'bg-red-100 text-red-700', dateBox: 'bg-red-50 text-red-700' },
    today: { label: 'Today', icon: 'pi-clock', badge: 'bg-amber-100 text-amber-800', dateBox: 'bg-amber-50 text-amber-800' },
    upcoming: { label: 'Upcoming', icon: 'pi-calendar', badge: 'bg-indigo-50 text-indigo-700', dateBox: 'bg-indigo-50 text-indigo-700' }
};

const MAX_ROWS = 4;

const formatTime = (value: string | Date) => new Date(value).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

const FollowUpList = ({ items }: { items: ScheduledFollowUp[] }) => {
    if (items.length === 0) {
        return (
            <div className="flex flex-col items-center gap-3 py-10 text-center text-gray-500">
                <i className="pi pi-calendar-plus text-4xl text-gray-400" aria-hidden />
                <p className="m-0">
                    No follow ups yet. Set a date in the <Link href="/admin/pages/manager_panel">Manager Panel</Link>.
                </p>
            </div>
        );
    }

    return (
        <>
            <ul className="flex flex-col gap-1">
                {items.slice(0, MAX_ROWS).map(({ customer, follow, date, status }) => {
                    const { label, icon, badge, dateBox } = STATUS[status];
                    const tags = [follow.priority && `${follow.priority} priority`, follow.potential].filter(Boolean).join(' · ');

                    return (
                        <li key={customer._id} className="-mx-3 flex items-start gap-4 rounded-xl p-3 hover:bg-gray-50">
                            <div className={`flex w-14 shrink-0 flex-col items-center rounded-xl py-2 ${dateBox}`}>
                                <span className="text-xl leading-tight font-semibold">{date.getDate()}</span>
                                <span className="text-xs font-medium">{date.toLocaleDateString('en-GB', { month: 'short' })}</span>
                            </div>
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                    <span className="font-semibold text-gray-900">{customer.name}</span>
                                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${badge}`}>
                                        <i className={`pi ${icon} text-xs`} aria-hidden />
                                        {label}
                                    </span>
                                </div>
                                <div className="mt-0.5 text-sm text-gray-600">{[follow.ptime && formatTime(follow.ptime), customer.phone, follow.add1 || customer.zone].filter(Boolean).join(' · ')}</div>
                                {follow.feedback && <div className="mt-0.5 text-sm text-gray-500">{follow.feedback}</div>}
                                {tags && <div className="mt-0.5 text-sm text-gray-500 sm:hidden">{tags}</div>}
                            </div>
                            {tags && <span className="hidden shrink-0 text-sm text-gray-500 sm:block">{tags}</span>}
                        </li>
                    );
                })}
            </ul>
            {items.length > MAX_ROWS && <p className="mt-3 mb-0 text-sm text-gray-500">{`Showing ${MAX_ROWS} of ${items.length}`}</p>}
        </>
    );
};

export default FollowUpList;
