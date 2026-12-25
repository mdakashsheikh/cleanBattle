import { Button } from 'primereact/button';
import { Calendar } from 'primereact/calendar';
import { Dropdown } from 'primereact/dropdown';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { InputText } from 'primereact/inputtext';
import { useMemo, useState } from 'react';
import type { ActiveStatus, CustomerInfo, RowColor } from '@/types';
import { getCustomerOptions, getFloors, getSources, PRICE_RANGES, toTankKey } from '@/utils/customerOptions';
import { getNearbyDay, isInDays, type NearbyDay } from '@/utils/dashboardStats';
import ColorDropdown from './ColorDropdown';
import { DAY_STYLES } from './rowColors';

export interface Filters {
    search: string;
    days?: (Date | null)[] | null;
    color?: RowColor;
    zone?: string;
    category?: string;
    leadStatus?: string;
    source?: string;
    floors?: number;
    tank?: string;
    price?: string;
    priority?: string;
    potential?: string;
    active?: ActiveStatus;
}

export const NO_FILTERS: Filters = { search: '' };

const isInRange = (price: number | null, value: string) => {
    const range = PRICE_RANGES.find((item) => item.value === value);
    return price !== null && !!range && price >= range.min && price < range.max;
};

/** The search text is left to the table. */
export const matchesFilters = (customer: CustomerInfo, filters: Filters) => {
    const follow = customer.follows[0];

    return (
        (!filters.zone || customer.zone === filters.zone) &&
        (!filters.category || customer.category === filters.category) &&
        (!filters.leadStatus || customer.leadStatus === filters.leadStatus) &&
        (!filters.source || getSources(customer.source).includes(filters.source)) &&
        (!filters.floors || getFloors(customer.building) === filters.floors) &&
        (!filters.tank || toTankKey(customer.tank) === toTankKey(filters.tank)) &&
        (!filters.price || isInRange(customer.quotedPrice, filters.price)) &&
        (!filters.active || customer.is_active === filters.active) &&
        (!filters.color || follow?.color === filters.color) &&
        (!filters.priority || follow?.priority === filters.priority) &&
        (!filters.potential || follow?.potential === filters.potential) &&
        (!filters.days || isInDays(follow?.followDate, filters.days))
    );
};

const EXTRA_FILTERS = ['source', 'floors', 'tank', 'price', 'priority', 'potential'] as const;

const DAYS: { day: NearbyDay; offset: number }[] = [
    { day: 'yesterday', offset: -1 },
    { day: 'today', offset: 0 },
    { day: 'tomorrow', offset: 1 }
];

const dateFromToday = (offset: number) => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
};

interface CustomerFiltersProps {
    customers: CustomerInfo[];
    filters: Filters;
    onChange: (filters: Filters) => void;
    /** For a list that also has inactive customers. */
    showActive?: boolean;
}

const CustomerFilters = ({ customers, filters, onChange, showActive = false }: CustomerFiltersProps) => {
    const [showExtra, setShowExtra] = useState(false);
    const options = useMemo(() => getCustomerOptions(customers), [customers]);
    const extraCount = EXTRA_FILTERS.filter((key) => filters[key]).length;

    const update = (changes: Partial<Filters>) => onChange({ ...filters, ...changes });

    const renderDropdown = (key: keyof Filters, label: string, items: string[] | { value: string | number; label: string }[]) => (
        <Dropdown value={filters[key]} options={items} onChange={(e) => update({ [key]: e.value })} filter={items.length > 12} showClear placeholder={label} aria-label={label} className="w-full min-w-0" />
    );

    const [first, last] = filters.days ?? [];
    const activeDay = first && (!last || first.getTime() === last.getTime()) ? getNearbyDay(first) : undefined;

    return (
        <div className="flex flex-col gap-3 font-normal">
            <div className="flex min-h-9 flex-wrap items-center gap-2">
                {DAYS.map(({ day, offset }) => {
                    const isActive = day === activeDay;
                    const date = dateFromToday(offset);
                    const count = customers.filter((customer) => getNearbyDay(customer.follows[0]?.followDate) === day).length;

                    return (
                        <button
                            key={day}
                            type="button"
                            aria-pressed={isActive}
                            onClick={() => update({ days: isActive ? null : [date, date] })}
                            className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium ${
                                isActive ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-100'
                            }`}
                        >
                            <i className={`size-2.5 rounded-full ${DAY_STYLES[day].dot}`} aria-hidden />
                            {DAY_STYLES[day].label}
                            <span className="font-semibold">{count}</span>
                        </button>
                    );
                })}
                <Button
                    label={extraCount ? `More filters (${extraCount})` : 'More filters'}
                    icon={`pi ${showExtra ? 'pi-chevron-up' : 'pi-sliders-h'}`}
                    size="small"
                    text
                    className="ml-auto py-1.5"
                    aria-expanded={showExtra}
                    onClick={() => setShowExtra(!showExtra)}
                />
                {Object.values(filters).some(Boolean) && <Button label="Clear filters" icon="pi pi-times" size="small" text className="py-1.5" onClick={() => onChange(NO_FILTERS)} />}
            </div>

            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                <IconField iconPosition="left" className="min-w-0">
                    <InputIcon className="pi pi-search" />
                    <InputText type="search" className="w-full" value={filters.search} onChange={(e) => update({ search: e.target.value })} placeholder="Search..." aria-label="Search" />
                </IconField>
                <Calendar
                    value={filters.days}
                    onChange={(e) => update({ days: e.value })}
                    selectionMode="range"
                    readOnlyInput
                    hideOnRangeSelection
                    dateFormat="d M"
                    placeholder="Follow up date"
                    aria-label="Follow up date"
                    showIcon
                    className="w-full min-w-0"
                    inputClassName="min-w-0"
                />
                {renderDropdown('leadStatus', 'Status', options.leadStatuses)}
                <ColorDropdown value={filters.color} onChange={(color) => update({ color })} placeholder="Color" className="w-full min-w-0" />
                {renderDropdown('zone', 'Zone', options.zones)}
                {renderDropdown('category', 'Category', options.categories)}
                {showExtra && (
                    <>
                        {renderDropdown('source', 'Source', options.sources)}
                        {renderDropdown('floors', 'Building floors', options.floors)}
                        {renderDropdown('tank', 'Water tank', options.tanks)}
                        {renderDropdown('price', 'Quoted price', PRICE_RANGES)}
                        {renderDropdown('priority', 'Priority', options.priorities)}
                        {renderDropdown('potential', 'Potential', options.potentials)}
                    </>
                )}
                {showActive &&
                    renderDropdown('active', 'Active or inactive', [
                        { value: '1', label: 'Active' },
                        { value: '0', label: 'Inactive' }
                    ])}
            </div>
        </div>
    );
};

export default CustomerFilters;
