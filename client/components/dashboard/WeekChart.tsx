import type { DayCount } from '@/utils/dashboardStats';

/** One column per day. Every column has its own number, so there is no axis. */
const WeekChart = ({ days }: { days: DayCount[] }) => {
    const max = Math.max(...days.map((day) => day.count), 1);

    return (
        <ul className="grid flex-1 grid-cols-7 gap-1">
            {days.map(({ date, count, isToday }) => {
                const fullDate = date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

                return (
                    <li key={date.getTime()} title={`${fullDate}: ${count}`} className="flex flex-col rounded-lg py-2 text-center hover:bg-gray-50">
                        <div className="flex min-h-32 flex-1 flex-col items-center justify-end border-b border-gray-200">
                            {count > 0 && <span className="mb-1 text-sm font-semibold text-gray-900">{count}</span>}
                            {count > 0 && <span className="w-5 rounded-t bg-indigo-600" style={{ height: `${(count / max) * 75}%` }} />}
                        </div>
                        <div className={`mt-2 text-xs ${isToday ? 'font-semibold text-indigo-700' : 'text-gray-500'}`}>{isToday ? 'Today' : date.toLocaleDateString('en-GB', { weekday: 'short' })}</div>
                        <div className={`text-sm ${isToday ? 'font-semibold text-indigo-700' : 'text-gray-700'}`}>{date.getDate()}</div>
                    </li>
                );
            })}
        </ul>
    );
};

export default WeekChart;
