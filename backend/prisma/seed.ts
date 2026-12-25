import { prisma, seedFirstAdmin } from './seed-admin.js';

const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();

/** Lists show the newest first, so earlier rows get later dates to keep this order. */
const withDates = <T extends object>(rows: T[]) =>
  rows.map((row, i) => ({ ...row, date: new Date(now - i * 60_000) }));

const daysFromNow = (days: number, hour: number) => {
  const date = new Date(now + days * DAY);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
};

const dataSources = [
  { name: 'Facebook', details: 'Leads from the Facebook page and ads' },
  { name: 'Website', details: 'Contact form on the website' },
  { name: 'Referral', details: 'Sent by an existing customer' },
  { name: 'Phone Call', details: 'Customer called the office' },
];

const dataGroups = [
  { name: 'Residential', details: 'Homes and apartments' },
  { name: 'Commercial', details: 'Offices, shops and restaurants' },
  { name: 'Industrial', details: 'Factories and warehouses' },
];

const priorityGroups = [
  { name: 'High', details: 'Contact within 24 hours' },
  { name: 'Medium', details: 'Contact within 3 days' },
  { name: 'Low', details: 'Contact within a week' },
];

const potentialCustomers = [
  { name: 'Hot', details: 'Ready to book' },
  { name: 'Warm', details: 'Interested, needs a follow up' },
  { name: 'Cold', details: 'Not interested right now' },
];

const typesOfWork = [
  { name: 'Sofa Cleaning', basePrice: 1500, details: 'Per 5 seats' },
  { name: 'Carpet Cleaning', basePrice: 1200, details: 'Up to 100 sq ft' },
  { name: 'Deep Home Cleaning', basePrice: 6500, details: 'Up to 1200 sq ft' },
  { name: 'Kitchen Cleaning', basePrice: 2500, details: 'Includes the hood' },
  {
    name: 'Water Tank Cleaning',
    basePrice: 2000,
    details: 'Up to 1000 litres',
  },
];

const zones = [
  { name: 'Gulshan', details: 'Gulshan 1 and 2' },
  { name: 'Banani', details: 'Banani and Banani DOHS' },
  { name: 'Dhanmondi', details: 'Dhanmondi and Lalmatia' },
  { name: 'Uttara', details: 'All sectors' },
  { name: 'Mirpur', details: 'Mirpur 1 to 14' },
];

const categories = [
  { name: 'Home', details: 'Private homes' },
  { name: 'Office', details: 'Office space' },
  { name: 'Restaurant', details: 'Restaurants and cafes' },
  { name: 'Hospital', details: 'Hospitals and clinics' },
];

// Made-up people: the numbers and addresses do not belong to anyone.
const customers = [
  {
    zone: 'Gulshan',
    category: 'Home',
    name: 'Rahim Uddin',
    address: [
      { id: '101', add: 'House 12, Road 45, Gulshan 2' },
      { id: '102', add: 'House 8, Road 11, Gulshan 1' },
    ],
    asset: ['Sofa', 'Carpet'],
    phone: '01700000001',
    email: 'rahim@example.com',
    whatsapp: '01700000001',
    details: 'Prefers morning visits',
    follows: [
      {
        id: '901',
        aid: '101',
        add1: 'House 12, Road 45, Gulshan 2',
        priority: 'High',
        potential: 'Hot',
        followDate: daysFromNow(1, 0),
        ptime: daysFromNow(1, 11),
        feedback: 'Wants a price for sofa and carpet together',
      },
    ],
  },
  {
    zone: 'Banani',
    category: 'Office',
    name: 'Green Tech Ltd',
    address: [{ id: '103', add: 'Level 5, Road 17, Banani' }],
    asset: ['Office chairs', 'Carpet'],
    phone: '01700000002',
    email: 'office@example.com',
    whatsapp: '',
    details: 'Work only on Friday and Saturday',
    follows: [
      {
        id: '902',
        aid: '103',
        add1: 'Level 5, Road 17, Banani',
        priority: 'Medium',
        potential: 'Warm',
        followDate: daysFromNow(3, 0),
        ptime: daysFromNow(3, 15),
        feedback: 'Asked for a monthly contract',
      },
    ],
  },
  {
    zone: 'Dhanmondi',
    category: 'Restaurant',
    name: 'Spice Garden',
    address: [{ id: '104', add: 'House 30, Road 27, Dhanmondi' }],
    asset: ['Kitchen hood'],
    phone: '01700000003',
    email: 'spice@example.com',
    whatsapp: '01700000003',
    details: 'Clean after 11 PM',
  },
  {
    zone: 'Uttara',
    category: 'Home',
    name: 'Nusrat Jahan',
    address: [{ id: '105', add: 'House 5, Road 7, Sector 4, Uttara' }],
    asset: ['Water tank'],
    phone: '01700000004',
    email: 'nusrat@example.com',
    whatsapp: '01700000004',
    details: '',
  },
  // Yesterday, today and tomorrow: the Manager Panel colors these rows.
  {
    zone: 'Mirpur',
    category: 'Home',
    name: 'Karim Hossain',
    address: [{ id: '107', add: 'House 3, Road 2, Mirpur 6' }],
    asset: ['Sofa'],
    phone: '01700000006',
    email: 'karim@example.com',
    whatsapp: '',
    details: 'Follow up was yesterday',
    follows: [
      {
        id: '903',
        aid: '107',
        add1: 'House 3, Road 2, Mirpur 6',
        priority: 'High',
        potential: 'Warm',
        followDate: daysFromNow(-1, 0),
        ptime: daysFromNow(-1, 12),
        feedback: 'Did not pick up the phone',
      },
    ],
  },
  {
    zone: 'Dhanmondi',
    category: 'Home',
    name: 'Farhana Akter',
    address: [{ id: '108', add: 'House 14, Road 9, Dhanmondi' }],
    asset: ['Carpet'],
    phone: '01700000007',
    email: 'farhana@example.com',
    whatsapp: '',
    details: 'Follow up is today',
    follows: [
      {
        id: '904',
        aid: '108',
        add1: 'House 14, Road 9, Dhanmondi',
        priority: 'High',
        potential: 'Hot',
        followDate: daysFromNow(0, 0),
        ptime: daysFromNow(0, 16),
        feedback: 'Wants to book this week',
      },
    ],
  },
  {
    zone: 'Uttara',
    category: 'Office',
    name: 'Blue Sky Travels',
    address: [{ id: '109', add: 'Level 2, Sector 7, Uttara' }],
    asset: ['Office chairs'],
    phone: '01700000008',
    email: 'blue@example.com',
    whatsapp: '',
    details: 'Follow up is tomorrow',
    follows: [
      {
        id: '905',
        aid: '109',
        add1: 'Level 2, Sector 7, Uttara',
        priority: 'Medium',
        potential: 'Warm',
        followDate: daysFromNow(1, 0),
        ptime: daysFromNow(1, 11),
        feedback: 'Asked for a price list',
      },
    ],
  },
  {
    zone: 'Mirpur',
    category: 'Hospital',
    name: 'City Care Clinic',
    address: [{ id: '106', add: 'Block C, Mirpur 10' }],
    asset: ['Floor', 'Curtains'],
    phone: '01700000005',
    email: 'clinic@example.com',
    whatsapp: '',
    details: 'Inactive example, hidden in the Manager Panel',
    isActive: false,
  },
];

interface NamedTable<T> {
  findMany(args: {
    select: { name: true };
  }): Promise<{ name: string | null }[]>;
  createMany(args: { data: T[] }): Promise<{ count: number }>;
}

/** Adds only the names a table does not have yet, and never changes existing rows. */
async function seed<T extends { name: string }>(
  label: string,
  table: NamedTable<T>,
  rows: T[],
) {
  const existing = await table.findMany({ select: { name: true } });
  const names = new Set(existing.map((row) => row.name));
  const missing = rows.filter((row) => !names.has(row.name));
  const { count } = await table.createMany({ data: withDates(missing) });
  console.log(`${label}: added ${count}, kept ${existing.length}`);
}

try {
  await seedFirstAdmin();
  await seed('Data sources', prisma.dataSource, dataSources);
  await seed('Data groups', prisma.dataGroup, dataGroups);
  await seed('Priority groups', prisma.priorityGroup, priorityGroups);
  await seed(
    'Potential customers',
    prisma.potentialCustomer,
    potentialCustomers,
  );
  await seed('Types of work', prisma.typeOfWork, typesOfWork);
  await seed('Zones', prisma.zone, zones);
  await seed('Categories', prisma.category, categories);
  await seed('Customers', prisma.customerInfo, customers);
} finally {
  await prisma.$disconnect();
}
