'use client';
import { useRouter } from 'next/navigation';
import { Button } from 'primereact/button';
import { OverlayPanel } from 'primereact/overlaypanel';
import { Toast } from 'primereact/toast';
import { useCallback, useRef, useState } from 'react';
import { useNotifications } from '@/hooks/useNotifications';
import { useNotify } from '@/hooks/useNotify';
import { notificationService } from '@/services/notifications';
import type { QuoteNotification } from '@/types';
import { timeAgo } from '@/utils/timeAgo';

const describe = ({ service, customer }: QuoteNotification) => `${service} · ${customer.zone} · ${customer.phone}`;

const canAskForAlerts = () => 'Notification' in window && Notification.permission === 'default';

/** Shown by the computer itself, so it is seen while another tab or program is open. */
function showDesktopAlert(item: QuoteNotification) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    try {
        // The tag stops several open tabs from showing the same request twice.
        const alert = new Notification(`New request from ${item.customer.name}`, { body: describe(item), icon: '/favicon1.png', tag: item.id });
        alert.onclick = () => window.focus();
    } catch {
        // Chrome on Android has no desktop alerts. The bell and the message still work.
    }
}

const NotificationBell = () => {
    const router = useRouter();
    const panel = useRef<OverlayPanel>(null);
    const { toast, notifyError } = useNotify();
    const [askForAlerts, setAskForAlerts] = useState(canAskForAlerts);

    const announce = useCallback(
        (items: QuoteNotification[]) => {
            toast.current?.show(items.map((item) => ({ severity: 'info', summary: `New request from ${item.customer.name}`, detail: describe(item), life: 10_000 })));
            items.forEach(showDesktopAlert);
        },
        [toast]
    );
    const { items, unread, refresh } = useNotifications(announce);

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
                    {unread > 0 && <Button label="Mark all as read" text size="small" onClick={() => markRead(notificationService.markAllRead(items[0].createdAt))} />}
                </div>

                {items.length ? (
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
                )}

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
