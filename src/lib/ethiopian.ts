// Ethiopian (Amete Mihret) calendar <-> Gregorian, via Julian Day Numbers.

export const MONTHS = [
  "መስከረም",
  "ጥቅምት",
  "ኅዳር",
  "ታኅሣሥ",
  "ጥር",
  "የካቲት",
  "መጋቢት",
  "ሚያዝያ",
  "ግንቦት",
  "ሰኔ",
  "ሐምሌ",
  "ነሐሴ",
  "ጳጉሜ",
] as const;

/** The 12 contribution months of the booklet (ጳጉሜ is not collected). */
export const BOOK_MONTHS = MONTHS.slice(0, 12);

export type EthDate = { year: number; month: number; day: number };

const ETH_EPOCH = 1723856;

const div = (a: number, b: number) => Math.floor(a / b);
const mod = (a: number, b: number) => a - b * Math.floor(a / b);

function ethToJdn({ year, month, day }: EthDate): number {
  return ETH_EPOCH + 365 + 365 * (year - 1) + div(year, 4) + 30 * month + day - 31;
}

function jdnToEth(jdn: number): EthDate {
  const r = mod(jdn - ETH_EPOCH, 1461);
  const n = mod(r, 365) + 365 * div(r, 1460);
  const year = 4 * div(jdn - ETH_EPOCH, 1461) + div(r, 365) - div(r, 1460);
  return { year, month: div(n, 30) + 1, day: mod(n, 30) + 1 };
}

function gregToJdn(y: number, m: number, d: number): number {
  const a = div(14 - m, 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  return d + div(153 * mm + 2, 5) + 365 * yy + div(yy, 4) - div(yy, 100) + div(yy, 400) - 32045;
}

function jdnToGreg(jdn: number): { y: number; m: number; d: number } {
  const a = jdn + 32044;
  const b = div(4 * a + 3, 146097);
  const c = a - div(146097 * b, 4);
  const d = div(4 * c + 3, 1461);
  const e = c - div(1461 * d, 4);
  const m = div(5 * e + 2, 153);
  return {
    d: e - div(153 * m + 2, 5) + 1,
    m: m + 3 - 12 * div(m, 10),
    y: 100 * b + d - 4800 + div(m, 10),
  };
}

/** A calendar date (stored as UTC midnight) to its Ethiopian date. */
export function toEthiopian(date: Date): EthDate {
  return jdnToEth(gregToJdn(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()));
}

/** An Ethiopian date to a calendar date at UTC midnight (what @db.Date stores). */
export function fromEthiopian(eth: EthDate): Date {
  const { y, m, d } = jdnToGreg(ethToJdn(eth));
  return new Date(Date.UTC(y, m - 1, d));
}

export function daysInEthMonth(year: number, month: number): number {
  if (month < 13) return 30;
  return mod(year, 4) === 3 ? 6 : 5;
}

/** Today in Addis Ababa, as a calendar date at UTC midnight. */
export function todayInAddis(): Date {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Addis_Ababa",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  return new Date(`${parts}T00:00:00Z`);
}

export function ethToday(): EthDate {
  return toEthiopian(todayInAddis());
}

/** The booklet month for today; during ጳጉሜ that is still ነሐሴ. */
export function currentBookMonth(): { year: number; month: number } {
  const t = ethToday();
  return { year: t.year, month: Math.min(t.month, 12) };
}

export function formatEth(date: Date): string {
  const e = toEthiopian(date);
  return `${MONTHS[e.month - 1]} ${e.day}, ${e.year}`;
}

/** Parse an ISO yyyy-mm-dd string into a UTC-midnight date. */
export function parseIsoDate(s: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const d = new Date(`${s}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}
