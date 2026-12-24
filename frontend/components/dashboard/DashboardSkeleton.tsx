import { Skeleton } from 'primereact/skeleton';

const DashboardSkeleton = () => (
    <div className="flex flex-col gap-6">
        <Skeleton height="9rem" borderRadius="16px" />
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {['a', 'b', 'c', 'd'].map((key) => (
                <Skeleton key={key} height="9rem" borderRadius="16px" />
            ))}
        </div>
        <Skeleton height="24rem" borderRadius="16px" />
    </div>
);

export default DashboardSkeleton;
