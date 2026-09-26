// Calendar arithmetic on plain dates written as 'YYYY-MM-DD'.
// Plain strings, not Date objects: a travel date has no time or time zone, strings compare in
// order, and the server and the browser always agree on them. UTC is used only for arithmetic.

/** A calendar date, 'YYYY-MM-DD'. */
export type ISODate = string;

/** Check-in to check-out. `end` is null while the second date is still to be picked. */
export interface DateRange {
  start: ISODate | null;
  end: ISODate | null;
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const pad = (n: number, width = 2) => String(n).padStart(width, '0');

export function toISODate(year: number, month: number, day: number): ISODate {
  return `${pad(year, 4)}-${pad(month)}-${pad(day)}`;
}

/** Year, month (1–12) and day. */
export function parts(date: ISODate): [number, number, number] {
  const [y, m, d] = date.split('-').map(Number);
  return [y!, m!, d!];
}

const toUTC = (date: ISODate) => {
  const [y, m, d] = parts(date);
  return Date.UTC(y, m - 1, d);
};
const fromUTC = (ms: number) => {
  const d = new Date(ms);
  return toISODate(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
};

export function isISODate(value: unknown): value is ISODate {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return fromUTC(toUTC(value)) === value;
}

/** The local calendar date on this device. */
export function todayDate(): ISODate {
  const d = new Date();
  return toISODate(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

export function addDays(date: ISODate, days: number): ISODate {
  return fromUTC(toUTC(date) + days * 86_400_000);
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** The same day in another month, moved back to the last day when that month is shorter. */
export function addMonths(date: ISODate, months: number): ISODate {
  const [y, m, d] = parts(date);
  const index = y * 12 + (m - 1) + months;
  const year = Math.floor(index / 12);
  const month = (index % 12) + 1;
  return toISODate(year, month, Math.min(d, daysInMonth(year, month)));
}

/** The first day of the date's month. */
export function startOfMonth(date: ISODate): ISODate {
  const [y, m] = parts(date);
  return toISODate(y, m, 1);
}

/** Whole months from one date's month to another's: 0 for the same month. */
export function monthsBetween(from: ISODate, to: ISODate): number {
  const [fy, fm] = parts(from);
  const [ty, tm] = parts(to);
  return (ty - fy) * 12 + (tm - fm);
}

/** 0 is Sunday. */
export function dayOfWeek(date: ISODate): number {
  return new Date(toUTC(date)).getUTCDay();
}

export const min = (a: ISODate, b: ISODate) => (a < b ? a : b);
export const max = (a: ISODate, b: ISODate) => (a > b ? a : b);

export function clamp(date: ISODate, lowest?: ISODate, highest?: ISODate): ISODate {
  let out = date;
  if (lowest) out = max(out, lowest);
  if (highest) out = min(out, highest);
  return out;
}

export function isWithin(date: ISODate, lowest?: ISODate, highest?: ISODate): boolean {
  return (!lowest || date >= lowest) && (!highest || date <= highest);
}

/**
 * The month as weeks of seven, with null for the days before the 1st and after the last.
 * `weekStartsOn` is 0 for Sunday, as in the Figma library, or 1 for Monday.
 */
export function monthGrid(month: ISODate, weekStartsOn: 0 | 1 = 0): Array<Array<ISODate | null>> {
  const [y, m] = parts(month);
  const first = toISODate(y, m, 1);
  const lead = (dayOfWeek(first) - weekStartsOn + 7) % 7;
  const cells: Array<ISODate | null> = Array.from({ length: lead }, () => null);
  for (let d = 1; d <= daysInMonth(y, m); d++) cells.push(toISODate(y, m, d));
  while (cells.length % 7) cells.push(null);
  const weeks: Array<Array<ISODate | null>> = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** Weekday names in column order, e.g. ['Sunday', 'Monday', …]. */
export function weekdayNames(weekStartsOn: 0 | 1 = 0): string[] {
  return [...WEEKDAYS.slice(weekStartsOn), ...WEEKDAYS.slice(0, weekStartsOn)];
}

/** 'September 2026' */
export function formatMonth(date: ISODate): string {
  const [y, m] = parts(date);
  return `${MONTHS[m - 1]} ${y}`;
}

/** 'Friday 25 September 2026', for screen readers. */
export function formatLong(date: ISODate): string {
  const [y, m, d] = parts(date);
  return `${WEEKDAYS[dayOfWeek(date)]} ${d} ${MONTHS[m - 1]} ${y}`;
}

/** '25 Sep', or '25 Sep 2026' with the year. */
export function formatShort(date: ISODate, withYear = false): string {
  const [y, m, d] = parts(date);
  const base = `${d} ${MONTHS[m - 1]!.slice(0, 3)}`;
  return withYear ? `${base} ${y}` : base;
}

/**
 * The summary for a range: '25 Sep – 2 Oct'. Years are added when the range crosses a year
 * or is not in the current year: '28 Dec 2026 – 3 Jan 2027'. Null when nothing is picked.
 */
export function formatRange(range: DateRange, now?: ISODate): string | null {
  const { start, end } = range;
  if (!start) return null;
  const year = parts(start)[0];
  const withYear =
    (!!end && parts(end)[0] !== year) || (now !== undefined && parts(now)[0] !== year);
  const from = formatShort(start, withYear);
  if (!end) return `${from} – pick an end date`;
  if (end === start) return from;
  return `${from} – ${formatShort(end, withYear)}`;
}

/**
 * What a click on `date` does to the range. The first click starts a new range; the second
 * ends it, or starts again if the date is before the start. Clicking the start date twice
 * picks that one day.
 */
export function nextRange(range: DateRange, date: ISODate): DateRange {
  const { start, end } = range;
  if (!start || end) return { start: date, end: null };
  if (date < start) return { start: date, end: null };
  return { start, end: date };
}

export type DayPosition = 'selected' | 'range-start' | 'in-range' | 'range-end';

/** Where a date sits in the range, matching the Figma Calendar day states. */
export function positionIn(range: DateRange, date: ISODate): DayPosition | null {
  const { start, end } = range;
  if (!start) return null;
  if (!end || end === start) return date === start ? 'selected' : null;
  if (date === start) return 'range-start';
  if (date === end) return 'range-end';
  return date > start && date < end ? 'in-range' : null;
}
