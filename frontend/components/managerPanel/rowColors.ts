import type { CustomerInfo, RowColor } from '@/types';
import { getNearbyDay, type NearbyDay } from '@/utils/dashboardStats';

/** Light tints for follow ups close to today. Same colors as the follow up list on the dashboard. */
export const DAY_STYLES: Record<NearbyDay, { label: string; row: string; badge: string; dot: string }> = {
    yesterday: { label: 'Yesterday', row: 'bg-red-50', badge: 'bg-red-100 text-red-700', dot: 'bg-red-500' },
    today: { label: 'Today', row: 'bg-amber-50', badge: 'bg-amber-100 text-amber-800', dot: 'bg-amber-500' },
    tomorrow: { label: 'Tomorrow', row: 'bg-indigo-50', badge: 'bg-indigo-100 text-indigo-700', dot: 'bg-indigo-500' }
};

/** Colors the admin can pick. These rows also get a bar on the left, to tell them apart from the day tints. */
export const PICKED_STYLES: Record<RowColor, { row: string; dot: string }> = {
    green: { row: 'bg-green-100/70 [&>td:first-child]:shadow-[inset_4px_0_0_var(--color-green-500)]', dot: 'bg-green-500' },
    red: { row: 'bg-red-100/70 [&>td:first-child]:shadow-[inset_4px_0_0_var(--color-red-500)]', dot: 'bg-red-500' },
    yellow: { row: 'bg-yellow-100/70 [&>td:first-child]:shadow-[inset_4px_0_0_var(--color-yellow-400)]', dot: 'bg-yellow-400' },
    blue: { row: 'bg-blue-100/70 [&>td:first-child]:shadow-[inset_4px_0_0_var(--color-blue-500)]', dot: 'bg-blue-500' },
    purple: { row: 'bg-purple-100/70 [&>td:first-child]:shadow-[inset_4px_0_0_var(--color-purple-500)]', dot: 'bg-purple-500' },
    gray: { row: 'bg-gray-100 [&>td:first-child]:shadow-[inset_4px_0_0_var(--color-gray-500)]', dot: 'bg-gray-500' }
};

/** A picked color wins over the color of the follow up day. */
export const getRowColor = ({ follows: [follow] }: CustomerInfo) => {
    if (follow?.color) return PICKED_STYLES[follow.color].row;

    const day = getNearbyDay(follow?.followDate);
    return day && DAY_STYLES[day].row;
};
