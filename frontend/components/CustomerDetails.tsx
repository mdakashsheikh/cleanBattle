import type { CustomerInfo } from '@/types';
import { formatMoney } from '@/utils/formatMoney';
import { formatVisit, fromDayText } from '@/utils/workDay';

const STATUS_BADGES: Record<string, string> = {
    Booked: 'bg-green-100 text-green-800',
    'Team sent': 'bg-indigo-100 text-indigo-800',
    Completed: 'bg-green-700 text-white',
    'Soft booking': 'bg-green-100 text-green-800',
    'No answer': 'bg-amber-100 text-amber-800',
    'Phone off': 'bg-red-100 text-red-700',
    'Wrong number': 'bg-red-100 text-red-700'
};

/** The remark, and what is known about the building. */
const CustomerDetails = ({ customer }: { customer: CustomerInfo }) => {
    const { details, leadStatus, quotedPrice, building, tank, source, contactDates, lastWorkDate, plannedWork } = customer;
    const facts = [quotedPrice != null && `Quoted ${formatMoney(quotedPrice)}`, building && `Building ${building}`, tank && `Tank ${tank}`, source].filter(Boolean).join(' · ');

    return (
        <div className="flex flex-col items-start gap-1">
            {leadStatus && <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGES[leadStatus] ?? 'bg-gray-200 text-gray-800'}`}>{leadStatus}</span>}
            {plannedWork && <span className="text-sm font-medium wrap-anywhere text-gray-900">{formatVisit(plannedWork)}</span>}
            {lastWorkDate && <span className="text-sm font-medium text-gray-900">Last work: {fromDayText(lastWorkDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>}
            {details && (
                <span className="line-clamp-3 wrap-anywhere" title={details}>
                    {details}
                </span>
            )}
            {facts && <span className="text-sm wrap-anywhere text-gray-600">{facts}</span>}
            {contactDates && (
                <span className="line-clamp-1 text-sm wrap-anywhere text-gray-600" title={contactDates}>
                    Called: {contactDates}
                </span>
            )}
        </div>
    );
};

export default CustomerDetails;
