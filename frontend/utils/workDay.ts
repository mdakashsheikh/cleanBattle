/** The local day as "2026-12-25". `toISOString` would give the day in London. */
export const toDayText = (date: Date) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');

export function fromDayText(text: string) {
    const [year, month, day] = text.split('-').map(Number);
    return new Date(year, month - 1, day);
}

export const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

/** "14:30" as "2:30 PM". */
export function formatStartTime(time: string) {
    const [hour, minute] = time.split(':').map(Number);
    return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
}

/** A visit as "Team A, 30 Dec 2026, 2:30 PM". */
export const formatVisit = ({ team, workDate, startTime }: { team: string; workDate: string; startTime: string | null }) =>
    [team, fromDayText(workDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }), startTime && formatStartTime(startTime)].filter(Boolean).join(', ');

/** Every half hour from 7 AM to 11 PM. */
export const START_TIMES = Array.from({ length: 33 }, (_, i) => {
    const value = `${String(7 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`;
    return { value, label: formatStartTime(value) };
});
