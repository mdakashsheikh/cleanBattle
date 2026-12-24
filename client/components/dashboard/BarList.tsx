import type { CountItem } from '@/utils/dashboardStats';

interface BarListProps {
    items: CountItem[];
    emptyMessage: string;
}

/** Horizontal bars, each with its own name and number, so no axis or legend is needed. */
const BarList = ({ items, emptyMessage }: BarListProps) => {
    if (items.length === 0) return <p className="text-gray-500">{emptyMessage}</p>;

    const max = Math.max(...items.map((item) => item.count));
    const total = items.reduce((sum, item) => sum + item.count, 0);

    return (
        <ul className="flex flex-col gap-1">
            {items.map(({ label, count }) => (
                <li key={label} title={`${label}: ${count} of ${total} (${Math.round((count / total) * 100)}%)`} className="-mx-2 rounded-md px-2 py-1.5 hover:bg-gray-50">
                    <div className="mb-1 flex justify-between gap-4 text-sm">
                        <span className="truncate text-gray-600">{label}</span>
                        <span className="font-semibold text-gray-900 tabular-nums">{count}</span>
                    </div>
                    <div className="h-2.5 rounded-r bg-indigo-600" style={{ width: `${(count / max) * 100}%` }} />
                </li>
            ))}
        </ul>
    );
};

export default BarList;
