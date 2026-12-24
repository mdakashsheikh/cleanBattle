import { Skeleton } from 'primereact/skeleton';

const TableSkeleton = () => (
    <div className="rounded-md border border-gray-200 p-6">
        <div className="mb-4 flex gap-2">
            <Skeleton shape="circle" size="4rem" />
            <div className="flex flex-col gap-2">
                <Skeleton width="10rem" />
                <Skeleton width="5rem" />
                <Skeleton height=".5rem" />
            </div>
        </div>
        <Skeleton height="570px" />
        <div className="mt-4 flex justify-between">
            <Skeleton width="4rem" height="2rem" />
            <Skeleton width="4rem" height="2rem" />
        </div>
    </div>
);

export default TableSkeleton;
