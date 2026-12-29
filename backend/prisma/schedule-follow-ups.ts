import { randomUUID } from 'node:crypto';
import { parseArgs } from 'node:util';
import { prisma } from './seed-admin.js';

/**
 * Gives a follow up date to every active customer without one, a fixed number
 * per day from tomorrow, without Fridays. Shows the plan; add --apply to save.
 * Dates that are already set never change.
 *
 *   npm run db:schedule-follow-ups -- [--per-day 50] [--apply]
 */
const { values: options } = parseArgs({
  options: {
    apply: { type: 'boolean' },
    'per-day': { type: 'string', default: '50' },
  },
});
const perDay = Number(options['per-day']);
if (!Number.isInteger(perDay) || perDay < 1) {
  throw new Error('--per-day must be a whole number above 0');
}

/** Who to call first. Numbers that did not work come last. */
const ORDER = [
  'Website request',
  'Soft booking',
  'Booked',
  'No status',
  'No answer',
  'Team sent',
  'Completed',
  'Work already done',
  'Phone off',
  'Wrong number',
];
const FRIDAY = 5;

type Follow = { id?: string; followDate?: string | null };

const customers = await prisma.customerInfo.findMany({
  where: { isActive: true },
  orderBy: [{ date: 'desc' }, { id: 'asc' }],
});

const getGroup = ({ details, leadStatus }: (typeof customers)[number]) => {
  if (details?.startsWith('Website request')) return 'Website request';
  return leadStatus && ORDER.includes(leadStatus) ? leadStatus : 'No status';
};

// The made-up customers of the seed have an example.com address.
const waiting = customers
  .filter(
    ({ follows, email }) =>
      !(follows as Follow[])[0]?.followDate && !email?.endsWith('@example.com'),
  )
  .map((customer) => ({ customer, group: getGroup(customer) }))
  .sort((a, b) => ORDER.indexOf(a.group) - ORDER.indexOf(b.group));

// Midnight, as the date picker in the Manager Panel saves it.
const day = new Date();
day.setHours(0, 0, 0, 0);
const nextDay = () => {
  do day.setDate(day.getDate() + 1);
  while (day.getDay() === FRIDAY);
};

const plan = waiting.map(({ customer, group }, i) => {
  if (i % perDay === 0) nextDay();
  const [follow, ...rest] = customer.follows as Follow[];
  const followDate = day.toISOString();
  return {
    id: customer.id,
    group,
    followDate,
    follows: [{ id: randomUUID(), ...follow, followDate }, ...rest],
  };
});

const show = (date: string) => new Date(date).toDateString();
try {
  console.log(`Without a date: ${plan.length}, ${perDay} per day`);
  for (const group of ORDER) {
    const items = plan.filter((item) => item.group === group);
    if (items.length === 0) continue;
    const [first, last] = [items[0], items.at(-1)!];
    console.log(
      `${group}: ${items.length}, ${show(first.followDate)} to ${show(last.followDate)}`,
    );
  }

  if (!options.apply) {
    console.log('Nothing is saved yet. Add --apply to save.');
  } else {
    const rows = JSON.stringify(
      plan.map(({ id, follows }) => ({ id, follows })),
    );
    // One statement, so all are saved or none. Skips a date set in the meantime.
    const saved = await prisma.$executeRaw`
      UPDATE customer_infos AS c SET follows = plan.follows
      FROM jsonb_to_recordset(${rows}::jsonb) AS plan(id uuid, follows jsonb)
      WHERE c.id = plan.id AND c.follows->0->>'followDate' IS NULL`;
    console.log(`Saved ${saved} dates.`);
  }
} finally {
  await prisma.$disconnect();
}
