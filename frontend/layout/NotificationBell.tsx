'use client';
import { useRouter } from 'next/navigation';
import { Button } from 'primereact/button';
import { OverlayPanel } from 'primereact/overlaypanel';
import { Toast } from 'primereact/toast';
import { useCallback, useRef, useState } from 'react';
import { useNotifications } from '@/hooks/useNotifications';
import { useNotify } from '@/hooks/useNotify';
import { notificationService } from '@/services/notifications';
import type { FollowUpNotification, QuoteNotification } from '@/types';
import { formatTime } from '@/utils/formatTime';
import { timeAgo } from '@/utils/timeAgo';

const MANAGER_PANEL = '/admin/pages/manager_panel';

const describe = ({ service, customer }: QuoteNotification) => `${service} · ${customer.zone} · ${customer.phone}`;

const canAskForAlerts = () => 'Notification' in window && Notification.permission === 'default';

/** Shown by the computer itself, so it is seen while another tab or program is open. */
function showDesktopAlert(title: string, body: string, tag: string) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    try {
        // The tag stops several open tabs from showing the same alert twice.
        const alert = new Notification(title, { body, icon: '/favicon1.png', tag });
        alert.onclick = () => window.focus();
    } catch {
        // Chrome on Android has no desktop alerts. The bell and the message still work.
    }
}

/** Minutes after midnight. The saved date can be another day. Without a time they come last. */
const getMinutes = ({ time }: FollowUpNotification) => {
    if (!time) return Infinity;
    const date = new Date(time);
    return date.getHours() * 60 + date.getMinutes();
};

interface FollowUpNotificationsProps {
    items: FollowUpNotification[];
    onOpen: (item: FollowUpNotification) => void;
    onOpenAll: () => void;
}

const FollowUpNotifications = ({ items, onOpen, onOpenAll }: FollowUpNotificationsProps) => {
    if (items.length === 0) return <p className="m-0 px-4 py-8 text-center text-gray-600">No follow ups today.</p>;

    const sorted = [...items].sort((a, b) => {
        const [first, second] = [getMinutes(a), getMinutes(b)];
        return first === second ? 0 : first - second;
    });

    return (
        <>
            <ul className="m-0 max-h-96 list-none divide-y divide-gray-100 overflow-y-auto p-0">
                {sorted.map((item) => (
                    <li key={item.customerId}>
                        <button type="button" onClick={() => onOpen(item)} className={`flex w-full cursor-pointer gap-3 px-4 py-3 text-left hover:bg-gray-100 ${item.isRead ? '' : 'bg-amber-50'}`}>
                            <i className={`pi pi-phone mt-1 ${item.isRead ? 'text-gray-400' : 'text-amber-700'}`} aria-hidden />
                            <span className="min-w-0 flex-1">
                                <span className={`block wrap-anywhere text-gray-900 ${item.isRead ? '' : 'font-semibold'}`}>
                                    {item.name}
                                    {!item.isRead && <span className="sr-only"> (unread)</span>}
                                </span>
                                <span className="block text-sm wrap-anywhere text-gray-600">{[item.time && formatTime(item.time), item.phone, item.zone].filter(Boolean).join(' · ')}</span>
                                {item.feedback && <span className="line-clamp-2 text-sm wrap-anywhere text-gray-600">{item.feedback}</span>}
                            </span>
                        </button>
                    </li>
                ))}
            </ul>
            <div className="border-t border-gray-200 p-2">
                <Button label="See all in the Manager Panel" text size="small" className="w-full" onClick={onOpenAll} />
            </div>
        </>
    );
};

const NotificationBell = () => {
    const router = useRouter();
    const panel = useRef<OverlayPanel>(null);
    const { toast, notifyError } = useNotify();
    const [askForAlerts, setAskForAlerts] = useState(canAskForAlerts);

    const announce = useCallback(
        (items: QuoteNotification[]) => {
            toast.current?.show(items.map((item) => ({ severity: 'info', summary: `New request from ${item.customer.name}`, detail: describe(item), life: 10_000 })));
            items.forEach((item) => showDesktopAlert(`New request from ${item.customer.name}`, describe(item), item.id));
        },
        [toast]
    );
    // One message for all: there can be dozens on one day.
    const announceFollowUps = useCallback(
        (followUps: FollowUpNotification[]) => {
            const title = followUps.length === 1 ? '1 follow up today' : `${followUps.length} follow ups today`;
            const names = followUps.slice(0, 3).map((item) => item.name);
            const more = followUps.length > 3 ? ` and ${followUps.length - 3} more` : '';
            toast.current?.show({ severity: 'info', summary: title, detail: names.join(', ') + more, life: 10_000 });
            showDesktopAlert(title, names.join(', ') + more, 'follow-ups');
        },
        [toast]
    );
    const { items, unread: unreadRequests, day, followUps, refresh } = useNotifications(announce, announceFollowUps);

    const unreadFollowUps = followUps.filter((item) => !item.isRead).length;
    const unread = unreadRequests + unreadFollowUps;
    const [tab, setTab] = useState<'followUps' | 'requests'>('followUps');
    const tabs = [
        { key: 'followUps', label: 'Follow ups today', count: unreadFollowUps },
        { key: 'requests', label: 'Website requests', count: unreadRequests }
    ] as const;

    const markRead = async (request: Promise<unknown>) => {
        try {
            await request;
            await refresh();
        } catch (error) {
            notifyError(error);
        }
    };

    const open = (item: QuoteNotification) => {
        panel.current?.hide();
        router.push(`/admin/pages/customer_info?search=${encodeURIComponent(item.customer.phone)}`);
        if (!item.readAt) markRead(notificationService.markRead(item.id));
    };

    const openFollowUp = ({ customerId, phone, name, isRead }: FollowUpNotification) => {
        panel.current?.hide();
        router.push(`${MANAGER_PANEL}?search=${encodeURIComponent(phone || name || '')}`);
        if (!isRead) markRead(notificationService.markFollowUpsRead(day, customerId));
    };

    const openToday = () => {
        panel.current?.hide();
        router.push(`${MANAGER_PANEL}?today=1`);
    };

    const markAllRead = () => markRead(tab === 'followUps' ? notificationService.markFollowUpsRead(day) : notificationService.markAllRead(items[0].createdAt));

    const turnOnAlerts = async () => {
        await Notification.requestPermission();
        setAskForAlerts(canAskForAlerts());
    };

    return (
        <>
            {/* Away from the top, where it would cover the bell. */}
            <Toast ref={toast} position="bottom-right" />
            <button type="button" className="p-link layout-topbar-button layout-topbar-bell" aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'} aria-haspopup="dialog" onClick={(e) => panel.current?.toggle(e)}>
                <i className="pi pi-bell" />
                {unread > 0 && <strong className="absolute top-0.5 right-0.5 min-w-5 rounded-full bg-red-600 px-1 text-center text-xs leading-5 text-white">{unread > 99 ? '99+' : unread}</strong>}
            </button>

            <OverlayPanel ref={panel} className="w-96 max-w-[95vw]" pt={{ content: { className: 'p-0' } }}>
                <div className="flex min-h-14 items-center justify-between gap-2 border-b border-gray-200 px-4">
                    <h2 className="m-0 text-lg font-semibold">Notifications</h2>
                    {(tab === 'followUps' ? unreadFollowUps : unreadRequests) > 0 && <Button label="Mark all as read" text size="small" onClick={markAllRead} />}
                </div>

                <div className="flex border-b border-gray-200">
                    {tabs.map(({ key, label, count }) => (
                        <button
                            key={key}
                            type="button"
                            aria-pressed={tab === key}
                            onClick={() => setTab(key)}
                            className={`flex-1 cursor-pointer border-b-2 px-2 py-3 text-sm font-medium ${tab === key ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-gray-600 hover:bg-gray-100'}`}
                        >
                            {label}
                            {count > 0 && <span className="ml-2 rounded-full bg-red-600 px-1.5 py-0.5 text-xs text-white">{count}</span>}
                        </button>
                    ))}
                </div>

                {tab === 'followUps' && <FollowUpNotifications items={followUps} onOpen={openFollowUp} onOpenAll={openToday} />}

                {tab === 'requests' &&
                    (items.length ? (
                        <ul className="m-0 max-h-96 list-none divide-y divide-gray-100 overflow-y-auto p-0">
                            {items.map((item) => (
                                <li key={item.id}>
                                    <button type="button" onClick={() => open(item)} className={`flex w-full cursor-pointer gap-3 px-4 py-3 text-left hover:bg-gray-100 ${item.readAt ? '' : 'bg-indigo-50'}`}>
                                        <i className={`pi pi-envelope mt-1 ${item.readAt ? 'text-gray-400' : 'text-indigo-600'}`} aria-hidden />
                                        <span className="min-w-0 flex-1">
                                            <span className={`block wrap-anywhere text-gray-900 ${item.readAt ? '' : 'font-semibold'}`}>
                                                {item.customer.name}
                                                {!item.readAt && <span className="sr-only"> (unread)</span>}
                                            </span>
                                            <span className="block text-sm wrap-anywhere text-gray-600">{describe(item)}</span>
                                            <span className="block text-xs text-gray-500">{timeAgo(item.createdAt)}</span>
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="m-0 px-4 py-8 text-center text-gray-600">No requests from the website yet.</p>
                    ))}

                {askForAlerts && (
                    <div className="border-t border-gray-200 p-2">
                        <Button label="Turn on desktop alerts" icon="pi pi-desktop" text size="small" className="w-full" onClick={turnOnAlerts} />
                    </div>
                )}
            </OverlayPanel>
        </>
    );
};

export default NotificationBell;
