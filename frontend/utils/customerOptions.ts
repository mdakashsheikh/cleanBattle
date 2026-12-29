import type { CustomerInfo } from '@/types';

export const LEAD_STATUSES = ['Booked', 'Team sent', 'Completed', 'Soft booking', 'No answer', 'Phone off', 'Wrong number', 'Work already done'];

/** The remarks written most often in the lead sheet. */
export const FEEDBACKS = [
    'Booking confirm',
    'Call dhore nai',
    'Call dhuke na',
    'Call kete diche',
    'Number busy',
    'Number bondho',
    'Wrong number',
    'Visit korte hobe',
    'Uni kaj korale janaben',
    'Kotha bole janaben',
    '1 month por call dite hobe',
    '6 month por call dite hobe',
    'Eid er por call dite hobe',
    'Kaj kore felche',
    'Ekhon lagbe na',
    'Uni ekhon ar oikhane thaken na'
];

export const PRICE_RANGES = [
    { label: 'Under ৳3,000', value: 'under-3000', min: 0, max: 3000 },
    { label: '৳3,000 – 4,999', value: '3000-4999', min: 3000, max: 5000 },
    { label: '৳5,000 – 9,999', value: '5000-9999', min: 5000, max: 10000 },
    { label: '৳10,000 and more', value: 'from-10000', min: 10000, max: Infinity }
];

type Text = string | null | undefined;

/** "1+1 Gazi" and "1+1gazi" are the same. */
export const toKey = (value: Text) => (value ?? '').toLowerCase().replace(/\s+/g, '');

/** The same tanks are written in many ways, such as "1+1 All pipe" and "1+1+pipe(all)". */
export const toTankKey = (tank: Text) =>
    toKey(tank)
        .replace(/[+,]?(allpipe(line)?|pipe(line)?\(all\)|pipe(line)?all)$/, '+allpipe')
        .replace(/[+,]?pipe(line)?$/, (match, line, offset, text: string) => (text.endsWith('allpipe') ? match : '+pipe'))
        .replace(/^(only|1)?(under|underground)(tank)?(only)?$/, 'undertank')
        .replace(/^(only|1)?(over|overhead)(tank)?(only)?$/, 'overheadtank')
        .replace(/\+?gazi/, '+gazi');

/** Free text that fewer customers have is an exception or a typing mistake, so it is not offered. */
const MIN_CUSTOMERS = 5;

/** Each value once, in the spelling used most, the most used first. */
function countValues(values: Text[], { min = 1, getKey = toKey } = {}) {
    const groups = new Map<string, { total: number; spellings: Map<string, number> }>();
    for (const value of values) {
        const text = value?.trim();
        if (!text) continue;

        const group = groups.get(getKey(text)) ?? { total: 0, spellings: new Map<string, number>() };
        group.total += 1;
        group.spellings.set(text, (group.spellings.get(text) ?? 0) + 1);
        groups.set(getKey(text), group);
    }
    return [...groups.values()]
        .filter(({ total }) => total >= min)
        .sort((a, b) => b.total - a.total)
        .map(({ spellings }) => [...spellings].reduce((best, item) => (item[1] > best[1] ? item : best))[0]);
}

const byName = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true });

export const getSources = (source: Text) => source?.split(', ') ?? [];

/** Buildings are written as "6(10)" or "4 stored". Bigger numbers are the size of the floor. */
export function getFloors(building: Text) {
    const floors = Number(/^\d+/.exec(building?.trim() ?? '')?.[0]);
    return floors >= 1 && floors <= 30 ? floors : undefined;
}

/** What the dropdowns offer, taken from the saved customers. */
export function getCustomerOptions(customers: CustomerInfo[]) {
    return {
        zones: countValues(customers.map(({ zone }) => zone)).sort(byName),
        categories: countValues(customers.map(({ category }) => category)).sort(byName),
        sources: countValues(customers.flatMap(({ source }) => getSources(source))),
        leadStatuses: countValues([...customers.map(({ leadStatus }) => leadStatus), ...LEAD_STATUSES]),
        priorities: countValues(customers.map(({ follows }) => follows[0]?.priority)),
        potentials: countValues(customers.map(({ follows }) => follows[0]?.potential)),
        assets: countValues(customers.flatMap(({ asset }) => asset)),
        tanks: countValues(
            customers.map(({ tank }) => tank),
            { min: MIN_CUSTOMERS, getKey: toTankKey }
        ),
        buildings: countValues(
            customers.map(({ building }) => (getFloors(building) ? building : null)),
            { min: MIN_CUSTOMERS }
        ).sort(byName),
        floors: countValues(
            customers.map(({ building }) => getFloors(building)?.toString()),
            { min: MIN_CUSTOMERS }
        )
            .map(Number)
            .sort((a, b) => a - b)
            .map((value) => ({ value, label: value === 1 ? '1 floor' : `${value} floors` }))
    };
}

/** The first list, then what only the second one has. */
export const mergeOptions = (first: string[], second: string[]) => {
    const known = new Set(first.map(toKey));
    return [...first, ...second.filter((value) => !known.has(toKey(value)))];
};
