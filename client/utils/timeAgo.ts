const format = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

/** For example "5 minutes ago" or "yesterday". */
export function timeAgo(date: string) {
    const minutes = Math.floor((Date.now() - Date.parse(date)) / 60_000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return format.format(-minutes, 'minute');
    if (minutes < 24 * 60) return format.format(-Math.floor(minutes / 60), 'hour');
    return format.format(-Math.floor(minutes / (24 * 60)), 'day');
}
