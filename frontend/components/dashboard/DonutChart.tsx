import type { CountItem } from '@/utils/dashboardStats';

interface DonutChartProps {
    items: CountItem[];
    totalLabel: string;
    emptyMessage: string;
}

/** Checked for colour blindness in this order, so keep the order when changing one. */
const COLORS = ['#4f46e5', '#eb6834', '#0d9488', '#eda100', '#e87ba4'];
const OTHER_COLOR = '#9ca3af';

const RADIUS = 40;
const GAP = 1.5;

const DonutChart = ({ items, totalLabel, emptyMessage }: DonutChartProps) => {
    if (items.length === 0) return <p className="text-gray-500">{emptyMessage}</p>;

    const total = items.reduce((sum, item) => sum + item.count, 0);

    // Sorted by name, so a group does not change colour when its count changes.
    const sorted = [...items].sort((a, b) => Number(a.label === 'Other') - Number(b.label === 'Other') || a.label.localeCompare(b.label));
    const slices = sorted.map((item, i) => ({
        ...item,
        color: item.label === 'Other' ? OTHER_COLOR : COLORS[i],
        percent: (item.count / total) * 100,
        start: (sorted.slice(0, i).reduce((sum, previous) => sum + previous.count, 0) / total) * 100
    }));
    const gap = slices.length > 1 ? GAP : 0;

    return (
        <div className="flex flex-wrap items-center justify-center gap-6">
            <div className="relative size-40 shrink-0">
                <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
                    {slices.map(({ label, count, color, percent, start }) => (
                        <circle key={label} cx="50" cy="50" r={RADIUS} fill="none" stroke={color} strokeWidth="13" pathLength="100" strokeDasharray={`${percent - gap} 200`} strokeDashoffset={-start} className="transition-opacity hover:opacity-80">
                            <title>{`${label}: ${count} (${Math.round(percent)}%)`}</title>
                        </circle>
                    ))}
                </svg>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-semibold text-gray-900">{total}</span>
                    <span className="text-xs text-gray-500">{totalLabel}</span>
                </div>
            </div>
            <ul className="flex min-w-32 flex-1 flex-col gap-2 text-sm">
                {slices.map(({ label, count, color, percent }) => (
                    <li key={label} className="flex items-center gap-2">
                        <span className="size-3 shrink-0 rounded-sm" style={{ backgroundColor: color }} aria-hidden />
                        <span className="min-w-0 flex-1 truncate text-gray-600">{label}</span>
                        <span className="font-semibold text-gray-900">{count}</span>
                        <span className="w-10 text-right text-gray-500">{Math.round(percent)}%</span>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default DonutChart;
