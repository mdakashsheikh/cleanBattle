import Link from 'next/link';

const TONES = {
    indigo: 'bg-indigo-100 text-indigo-700',
    amber: 'bg-amber-100 text-amber-800',
    red: 'bg-red-100 text-red-700',
    green: 'bg-green-100 text-green-800',
    gray: 'bg-gray-100 text-gray-700'
};

interface StatTileProps {
    label: string;
    /** Money comes as text. */
    value: number | string;
    note: string;
    icon: string;
    tone: keyof typeof TONES;
    href: string;
}

const StatTile = ({ label, value, note, icon, tone, href }: StatTileProps) => (
    <Link href={href} className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
        <span className={`flex size-14 shrink-0 items-center justify-center rounded-xl ${TONES[tone]}`}>
            <i className={`pi ${icon} text-2xl`} aria-hidden />
        </span>
        <span className="min-w-0">
            <span className="block text-sm font-medium text-gray-600">{label}</span>
            <span className={`block font-semibold wrap-anywhere text-gray-900 ${typeof value === 'string' ? 'text-2xl' : 'text-3xl'}`}>{value}</span>
            <span className="block text-sm wrap-anywhere text-gray-500">{note}</span>
        </span>
    </Link>
);

export default StatTile;
