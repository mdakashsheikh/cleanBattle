import { claimDailyAlert } from '@/utils/followUpAlert';
import { useCallback, useEffect, useRef, useState } from 'react';
import { notificationService } from '@/services/notifications';
import type { FollowUpNotification, NotificationList, QuoteNotification } from '@/types';

const POLL_MS = 15_000;

/**
 * Keeps the notifications up to date. Calls `onNew` for requests that arrive while the page is open,
 * and `onFollowUps` once per day: at midnight, or when the admin opens the panel after it.
 */
export function useNotifications(onNew: (items: QuoteNotification[]) => void, onFollowUps: (items: FollowUpNotification[]) => void) {
    const [list, setList] = useState<NotificationList>({ items: [], unread: 0, day: '', followUps: [] });
    const newestSeen = useRef<string | null>(null);

    const refresh = useCallback(async () => {
        const next = await notificationService.list();
        const seen = newestSeen.current;
        newestSeen.current = next.items[0]?.createdAt ?? seen ?? '';
        setList(next);

        // The first load only fills the list.
        const arrived = seen === null ? [] : next.items.filter((item) => !item.readAt && item.createdAt > seen);
        if (arrived.length) onNew(arrived);

        const waiting = next.followUps.filter((item) => !item.isRead);
        if (waiting.length && claimDailyAlert(next.day)) onFollowUps(waiting);
    }, [onNew, onFollowUps]);

    useEffect(() => {
        // A failed check is not shown: the next one follows soon.
        const check = () => refresh().catch(() => {});
        check();
        const timer = setInterval(check, POLL_MS);
        return () => clearInterval(timer);
    }, [refresh]);

    return { ...list, refresh };
}
