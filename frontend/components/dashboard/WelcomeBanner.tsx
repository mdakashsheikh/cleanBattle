import Link from 'next/link';

interface WelcomeBannerProps {
    todayCount: number;
    overdueCount: number;
    weekCount: number;
}

const getGreeting = (hour: number) => {
    if (hour < 12) return 'Good morning';
    return hour < 17 ? 'Good afternoon' : 'Good evening';
};

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

const getSummary = ({ todayCount, overdueCount, weekCount }: WelcomeBannerProps) => {
    if (overdueCount > 0) return `${plural(overdueCount, 'follow up')} overdue and ${todayCount} due today.`;
    if (todayCount > 0) return `You have ${plural(todayCount, 'follow up')} to make today.`;
    if (weekCount > 0) return `Nothing due today. ${plural(weekCount, 'follow up')} coming up in the next 7 days.`;
    return 'No follow ups planned for the next 7 days.';
};

const linkClass = 'inline-flex items-center gap-2 rounded-lg px-4 py-2.5 font-semibold transition-colors';

const WelcomeBanner = (props: WelcomeBannerProps) => {
    const now = new Date();

    return (
        <div className="relative overflow-hidden rounded-2xl bg-linear-to-r from-indigo-700 to-indigo-500 p-6 text-white sm:p-8">
            <div className="absolute -top-20 -right-12 size-64 rounded-full bg-white/10" aria-hidden />
            <div className="absolute right-40 -bottom-28 size-52 rounded-full bg-white/5" aria-hidden />

            <div className="relative flex flex-wrap items-center justify-between gap-6">
                <div>
                    <div className="text-sm text-indigo-100">{now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
                    <h2 className="mt-1 mb-2 text-3xl font-semibold text-white">{getGreeting(now.getHours())}!</h2>
                    <p className="m-0 text-indigo-50">{getSummary(props)}</p>
                </div>
                <div className="flex flex-wrap gap-3">
                    <Link href="/admin/pages/manager_panel" className={`${linkClass} bg-white text-indigo-700 hover:bg-indigo-50`}>
                        <i className="pi pi-phone" aria-hidden />
                        Follow ups
                    </Link>
                    <Link href="/admin/pages/customer_info" className={`${linkClass} border border-white/40 text-white hover:bg-white/10`}>
                        <i className="pi pi-users" aria-hidden />
                        Customers
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default WelcomeBanner;
