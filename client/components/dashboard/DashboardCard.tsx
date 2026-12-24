interface DashboardCardProps {
    title: string;
    subtitle: string;
    /** Shown at the top right, for example a link. */
    action?: React.ReactNode;
    className?: string;
    children: React.ReactNode;
}

const DashboardCard = ({ title, subtitle, action, className = '', children }: DashboardCardProps) => (
    <section className={`flex min-w-0 flex-col rounded-2xl border border-gray-200 bg-white p-6 shadow-xs ${className}`}>
        <div className="mb-5 flex items-start justify-between gap-4">
            <div>
                <h5 className="m-0 font-semibold">{title}</h5>
                <p className="mt-1 mb-0 text-sm text-gray-500">{subtitle}</p>
            </div>
            {action}
        </div>
        {children}
    </section>
);

export default DashboardCard;
