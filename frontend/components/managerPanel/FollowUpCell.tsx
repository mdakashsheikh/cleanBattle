import type { FollowUp } from '@/types';
import { getNearbyDay } from '@/utils/dashboardStats';
import { formatTime } from '@/utils/formatTime';
import { DAY_STYLES } from './rowColors';

const FollowUpCell = ({ follow }: { follow?: FollowUp }) => {
    if (!follow?.followDate) return <span className="text-sm text-gray-500">Not set</span>;

    const day = getNearbyDay(follow.followDate);
    const date = new Date(follow.followDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

    return (
        <div className="flex flex-col items-start gap-1 whitespace-nowrap">
            {day && <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${DAY_STYLES[day].badge}`}>{DAY_STYLES[day].label}</span>}
            <span className="font-medium text-gray-900">{date}</span>
            {follow.ptime && <span className="text-sm">{formatTime(follow.ptime)}</span>}
        </div>
    );
};

export default FollowUpCell;
