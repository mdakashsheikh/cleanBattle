/** Bangladesh has no summer time, so the difference with UTC never changes. */
const OFFSET = '+06:00';
const OFFSET_MS = 6 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** The day in Bangladesh, as "2026-12-25", wherever the server runs. */
export const getBusinessDay = (now = new Date()) =>
  new Date(now.getTime() + OFFSET_MS).toISOString().slice(0, 10);

/** Midnight to midnight, as the ISO text that the admin panel saves. */
export function getDayRange(day: string) {
  const start = new Date(`${day}T00:00:00${OFFSET}`);
  return {
    start: start.toISOString(),
    end: new Date(start.getTime() + DAY_MS).toISOString(),
  };
}
