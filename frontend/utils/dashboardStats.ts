import type { CustomerInfo, FollowUp } from '@/types';

export type FollowUpStatus = 'overdue' | 'today' | 'upcoming';

export interface ScheduledFollowUp {
    customer: CustomerInfo;
    follow: FollowUp;
    date: Date;
    status: FollowUpStatus;
}

export interface CountItem {
    label: string;
    count: number;
}

export interface DayCount {
    date: Date;
    count: number;
    isToday: boolean;
}

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

const getStatus = (date: Date, today: number): FollowUpStatus => {
    const day = startOfDay(date);
    if (day < today) return 'overdue';
    return day === today ? 'today' : 'upcoming';
};

/** Largest first. Groups past the limit are added up as "Other". */
export function countBy(values: (string | undefined)[], limit = 6): CountItem[] {
    const counts = new Map<string, number>();
    for (const value of values) {
        if (value) counts.set(value, (counts.get(value) ?? 0) + 1);
    }

    const items = [...counts].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
    if (items.length <= limit) return items;

    const rest = items.slice(limit - 1).reduce((sum, item) => sum + item.count, 0);
    return [...items.slice(0, limit - 1), { label: 'Other', count: rest }];
}

/** Follow ups per day, for today and the six days after it. */
function countWeek(scheduled: ScheduledFollowUp[], now: Date): DayCount[] {
    return Array.from({ length: 7 }, (_, offset) => {
        const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
        const count = scheduled.filter((item) => startOfDay(item.date) === date.getTime()).length;
        return { date, count, isToday: offset === 0 };
    });
}

const getActive = (customers: CustomerInfo[]) => customers.filter((customer) => customer.is_active === '1');

/** Follow ups that have a date, earliest first. Inactive customers are left out, as in the Manager Panel. */
export function getScheduledFollowUps(customers: CustomerInfo[], now = new Date()) {
    const today = startOfDay(now);

    return getActive(customers)
        .flatMap((customer): ScheduledFollowUp[] => {
            const follow = customer.follows[0];
            if (!follow?.followDate) return [];

            const date = new Date(follow.followDate);
            return [{ customer, follow, date, status: getStatus(date, today) }];
        })
        .sort((a, b) => a.date.getTime() - b.date.getTime());
}

/** Everything the dashboard shows. */
export function getDashboardStats(allCustomers: CustomerInfo[], now = new Date()) {
    const customers = getActive(allCustomers);
    const scheduled = getScheduledFollowUps(allCustomers, now);

    return {
        activeCount: customers.length,
        inactiveCount: allCustomers.length - customers.length,
        todayCount: scheduled.filter((item) => item.status === 'today').length,
        overdueCount: scheduled.filter((item) => item.status === 'overdue').length,
        unscheduledCount: customers.length - scheduled.length,
        scheduled,
        week: countWeek(scheduled, now),
        byZone: countBy(customers.map((customer) => customer.zone)),
        byCategory: countBy(customers.map((customer) => customer.category)),
        byPotential: countBy(
            customers.map((customer) => customer.follows[0]?.potential),
            5
        )
    };
}
