import { randomUUID } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { prisma } from './seed-admin.js';
import {
  findCategory,
  findLeadStatus,
  findPhones,
  findPrice,
  findSource,
  findZone,
  OTHER_ZONE,
} from './lead-rules.js';

/**
 * Adds the customers of the lead sheet (saved as CSV). Shows what it would do;
 * add --apply to save. Phone numbers that are already in the system are skipped,
 * so running it twice adds nothing.
 *
 *   npm run db:import-leads -- leads.csv --review skipped.csv [--apply]
 */
const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: { apply: { type: 'boolean' }, review: { type: 'string' } },
});
const [file] = positionals;
if (!file) throw new Error('Give the CSV file of the lead sheet');

function parseCsv(text: string) {
  const rows: string[][] = [[]];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char !== '"') cell += char;
      else if (text[i + 1] === '"') cell += text[++i];
      else quoted = false;
    } else if (char === '"') quoted = true;
    else if (char === ',' || char === '\n') {
      rows.at(-1)!.push(cell);
      cell = '';
      if (char === '\n') rows.push([]);
    } else if (char !== '\r') cell += char;
  }
  rows.at(-1)!.push(cell);
  return rows;
}

const clean = (text = '') => text.replace(/\s+/g, ' ').trim();
const toCsv = (rows: string[][]) =>
  rows
    .map((row) => row.map((c) => `"${c.replaceAll('"', '""')}"`).join(','))
    .join('\n');
const unique = (values: string[]) => {
  const seen = new Set<string>();
  return values.filter((value) => {
    const key = value.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    return key && !seen.has(key) && seen.add(key);
  });
};

/** The sheet writes day first, except where that is not a real date. */
function firstDate(text: string) {
  for (const [, a, b, y] of text.matchAll(
    /(\d{1,2})[/.](\d{1,2})[/.](\d{4}|\d{2})/g,
  )) {
    const [day, month] = Number(b) > 12 ? [b, a] : [a, b];
    const year = Number(y) % 100;
    if (year < 22 || year > 25 || Number(month) > 12 || Number(day) > 31) {
      continue;
    }
    return new Date(2000 + year, Number(month) - 1, Number(day), 12);
  }
  return undefined;
}

interface Lead {
  line: number;
  phones: string[];
  area: string;
  name: string;
  price: string;
  source: string;
  building: string;
  tank: string;
  address: string;
  remark: string;
  dates: string;
}

const [header, ...rows] = parseCsv(readFileSync(file, 'utf8'));
const leads: Lead[] = [];
const skipped: string[][] = [];
rows.forEach((row, i) => {
  const [area, name, phone, price, source, building, tank, address, ...rest] =
    row.map(clean);
  const [remark = '', dates = '', ...extra] = rest;
  if (![name, phone, address].some(Boolean)) return;

  const phones = findPhones(phone ?? '');
  if (phones.length === 0) phones.push(...findPhones(name));
  if (phones.length === 0) {
    skipped.push([String(i + 2), ...row.slice(0, 12).map(clean)]);
    return;
  }
  leads.push({
    line: i + 2,
    phones,
    area,
    name,
    price,
    source,
    building,
    tank,
    address,
    remark: [remark, ...extra.filter(Boolean)].filter(Boolean).join('. '),
    dates,
  });
});

/** Rows that share a phone number are the same customer. */
const groups = new Map<string, Lead[]>();
for (const lead of leads) {
  const found = new Set(lead.phones.flatMap((p) => groups.get(p) ?? []));
  const group = [...found, lead];
  for (const phone of group.flatMap((item) => item.phones)) {
    groups.set(phone, group);
  }
}
const merged = [...new Set(groups.values())].map((group) =>
  group.sort((a, b) => a.line - b.line),
);

function toCustomer(group: Lead[]) {
  const last = (pick: (lead: Lead) => string | undefined | null) =>
    group.map(pick).filter(Boolean).at(-1) ?? null;
  const area = last((lead) => lead.area) ?? '';
  const price = group.map((lead) => findPrice(lead.price)).filter(Boolean);
  const oddPrices = group
    .map((lead) => lead.price)
    .filter((text) => /[\p{L}\p{N}]/u.test(text) && !findPrice(text));
  const oddSources = unique(
    group.map((lead) => lead.source).filter((text) => !findSource(text ?? '')),
  );
  const dates = unique(group.map((lead) => lead.dates)).join(', ');
  const names = unique(group.map((lead) => lead.name));
  const building = last((lead) => lead.building);

  return {
    name: names[0] ?? 'No name',
    phone: [...new Set(group.flatMap((lead) => lead.phones))].join(', '),
    zone:
      findZone(area) ??
      group.map((lead) => findZone(lead.address)).find(Boolean) ??
      OTHER_ZONE,
    category: findCategory(names.join(' '), building ?? ''),
    address: unique(
      group.map(({ address, area }) => {
        const has = address.toLowerCase().includes(area.toLowerCase());
        return has ? address : [address, area].filter(Boolean).join(', ');
      }),
    ).map((add) => ({ id: randomUUID(), add })),
    details:
      [
        ...unique(group.map((lead) => lead.remark)),
        names.length > 1 && `Other names: ${names.slice(1).join(', ')}`,
        oddSources.length > 0 && `Source: ${oddSources.join(', ')}`,
        oddPrices.length > 0 && `Amount: ${unique(oddPrices).join(', ')}`,
      ]
        .filter(Boolean)
        .join(' | ') || null,
    source: findSource(last((lead) => lead.source) ?? ''),
    quotedPrice: price.at(-1) ?? null,
    building,
    tank: last((lead) => lead.tank),
    leadStatus: last((lead) => findLeadStatus(lead.remark)),
    contactDates: dates || null,
    // Lists show the newest first, so old leads stay below new customers.
    date: firstDate(dates) ?? new Date(2023, 0, 1, 12),
  };
}

const count = (values: (string | null)[]) =>
  Object.entries(
    values.reduce<Record<string, number>>((all, value) => {
      all[value ?? '-'] = (all[value ?? '-'] ?? 0) + 1;
      return all;
    }, {}),
  )
    .sort((a, b) => b[1] - a[1])
    .map(([value, n]) => `${value} ${n}`)
    .join(', ');

try {
  const existing = await prisma.customerInfo.findMany({
    select: { phone: true, whatsapp: true },
  });
  const known = new Set(
    existing.flatMap((c) =>
      findPhones(`${c.phone ?? ''}, ${c.whatsapp ?? ''}`),
    ),
  );
  const fresh = merged.filter(
    (group) => !group.some((lead) => lead.phones.some((p) => known.has(p))),
  );
  const customers = fresh.map(toCustomer);

  console.log(`Rows with a phone: ${leads.length}`);
  console.log(`Rows without a usable phone, skipped: ${skipped.length}`);
  console.log(`Customers after joining the same phone: ${merged.length}`);
  console.log(`Already in the system: ${merged.length - fresh.length}`);
  console.log(
    `Most rows in one customer: ${Math.max(...merged.map((g) => g.length))}`,
  );
  console.log(`Zones: ${count(customers.map((c) => c.zone))}`);
  console.log(`Categories: ${count(customers.map((c) => c.category))}`);
  console.log(`Status: ${count(customers.map((c) => c.leadStatus))}`);
  console.log(`Source: ${count(customers.map((c) => c.source)).slice(0, 400)}`);
  console.log(`With a price: ${customers.filter((c) => c.quotedPrice).length}`);
  if (options.review) {
    const columns = ['Row', ...header.slice(0, 12).map(clean)];
    writeFileSync(options.review, `\uFEFF${toCsv([columns, ...skipped])}`, {
      mode: 0o600,
    });
  }

  if (!options.apply) {
    console.log('Nothing is saved yet. Add --apply to save.');
  } else {
    const zones = await prisma.zone.findMany({ select: { name: true } });
    const names = new Set(zones.map((zone) => zone.name));
    const missing = [...new Set(customers.map((c) => c.zone))].filter(
      (zone) => zone !== OTHER_ZONE && !names.has(zone),
    );
    // All or nothing. New zones start inactive, because the website shows active ones.
    const [added] = await prisma.$transaction([
      prisma.customerInfo.createMany({ data: customers }),
      prisma.zone.createMany({
        data: missing.map((name) => ({
          name,
          details: 'From the lead sheet',
          isActive: false,
        })),
      }),
    ]);
    console.log(`Saved ${added.count} customers and ${missing.length} zones.`);
  }
} finally {
  await prisma.$disconnect();
}
