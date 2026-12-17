/**
 * Meeting slots for the booking calendar. Pure functions: the same rules run in the browser
 * (to draw the calendar) and on the server (to check a request).
 *
 * Times are in Argentina (America/Argentina/Buenos_Aires), which is always UTC-3 (no DST).
 */

export const TIME_ZONE = "America/Argentina/Buenos_Aires";
/** Fixed offset of Argentina, in minutes and as an ISO suffix. */
const OFFSET_MINUTES = -180;
const OFFSET_SUFFIX = "-03:00";

/** Start times of the meetings, Monday to Friday: every 30 minutes from 9:00 to 17:30 (ends at 18:00). */
export const START_TIMES = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
] as const;
export const DURATION_MINUTES = 30;
/** How far ahead people can book, in days (counted from today). */
export const MAX_DAYS_AHEAD = 60;

const DAY_MS = 24 * 60 * 60 * 1000;
const MONTH_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])$/;
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export type Interval = { start: Date; end: Date };

/** Local parts of an instant, in Argentina. */
export type LocalParts = {
  year: number;
  /** 1 to 12. */
  month: number;
  day: number;
  /** 0 (Sunday) to 6 (Saturday). */
  weekday: number;
  /** "HH:MM". */
  time: string;
  /** "YYYY-MM-DD". */
  date: string;
};

const pad = (n: number) => String(n).padStart(2, "0");

/** The parts of an instant as read in Argentina. */
export function localParts(instant: Date): LocalParts {
  const shifted = new Date(instant.getTime() + OFFSET_MINUTES * 60 * 1000);
  const year = shifted.getUTCFullYear();
  const month = shifted.getUTCMonth() + 1;
  const day = shifted.getUTCDate();
  return {
    year,
    month,
    day,
    weekday: shifted.getUTCDay(),
    time: `${pad(shifted.getUTCHours())}:${pad(shifted.getUTCMinutes())}`,
    date: `${year}-${pad(month)}-${pad(day)}`,
  };
}

/** Today's date in Argentina, as "YYYY-MM-DD". */
export function todayIn(now: Date): string {
  return localParts(now).date;
}

/** The instant a local date and time ("YYYY-MM-DD", "HH:MM") starts, in Argentina. */
export function slotStart(date: string, time: string): Date {
  return new Date(`${date}T${time}:00${OFFSET_SUFFIX}`);
}

export function slotEnd(start: Date): Date {
  return new Date(start.getTime() + DURATION_MINUTES * 60 * 1000);
}

/** Adds days to a "YYYY-MM-DD" date. */
function addDays(date: string, days: number): string {
  const match = DATE_PATTERN.exec(date);
  if (!match) throw new Error("invalid date");
  const utc = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) + days * DAY_MS;
  const shifted = new Date(utc);
  return `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}`;
}

/** The last day people can book. */
export function lastBookableDay(now: Date): string {
  return addDays(todayIn(now), MAX_DAYS_AHEAD);
}

/** Day of the week (0 Sunday … 6 Saturday) of a "YYYY-MM-DD" date. */
export function weekdayOf(date: string): number {
  const match = DATE_PATTERN.exec(date);
  if (!match) throw new Error("invalid date");
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))).getUTCDay();
}

/** Monday to Friday, after today and at most MAX_DAYS_AHEAD days ahead. */
export function isBookableDay(date: string, now: Date): boolean {
  if (!DATE_PATTERN.test(date)) return false;
  const weekday = weekdayOf(date);
  if (weekday === 0 || weekday === 6) return false;
  return date > todayIn(now) && date <= lastBookableDay(now);
}

/** "YYYY-MM" of the month containing a "YYYY-MM-DD" date. */
export function monthOf(date: string): string {
  return date.slice(0, 7);
}

export function isMonth(value: string): boolean {
  return MONTH_PATTERN.test(value);
}

/** Moves a "YYYY-MM" month by `delta` months. */
export function shiftMonth(month: string, delta: number): string {
  const match = MONTH_PATTERN.exec(month);
  if (!match) throw new Error("invalid month");
  const index = Number(match[1]) * 12 + Number(match[2]) - 1 + delta;
  return `${Math.floor(index / 12)}-${pad((index % 12) + 1)}`;
}

/** Number of days in a "YYYY-MM" month. */
export function daysInMonth(month: string): number {
  const match = MONTH_PATTERN.exec(month);
  if (!match) throw new Error("invalid month");
  return new Date(Date.UTC(Number(match[1]), Number(match[2]), 0)).getUTCDate();
}

/** All the "YYYY-MM-DD" dates of a "YYYY-MM" month. */
export function datesOfMonth(month: string): string[] {
  return Array.from({ length: daysInMonth(month) }, (_, i) => `${month}-${pad(i + 1)}`);
}

/** The first and last months that have bookable days (as "YYYY-MM"). */
export function bookableMonths(now: Date): { first: string; last: string } {
  return { first: monthOf(todayIn(now)), last: monthOf(lastBookableDay(now)) };
}

/** Where a month starts and ends, as instants (for the free/busy query). */
export function monthRange(month: string): Interval {
  return {
    start: slotStart(`${month}-01`, "00:00"),
    end: slotStart(`${shiftMonth(month, 1)}-01`, "00:00"),
  };
}

/** Every slot people could book in a month, before checking the calendar. */
export function candidateSlots(month: string, now: Date): Date[] {
  if (!isMonth(month)) return [];
  return datesOfMonth(month)
    .filter((date) => isBookableDay(date, now))
    .flatMap((date) => START_TIMES.map((time) => slotStart(date, time)));
}

/** True when two intervals overlap (touching ends don't count). */
export function overlaps(a: Interval, b: Interval): boolean {
  return a.start < b.end && a.end > b.start;
}

/** The slots that don't overlap any busy interval. */
export function freeSlots(candidates: readonly Date[], busy: readonly Interval[]): Date[] {
  return candidates.filter((start) => {
    const slot = { start, end: slotEnd(start) };
    return !busy.some((interval) => overlaps(slot, interval));
  });
}

/** True when an ISO string is exactly one of the slots people can book right now. */
export function isCandidateSlot(iso: string, now: Date): boolean {
  const start = new Date(iso);
  if (Number.isNaN(start.getTime())) return false;
  const { date, time } = localParts(start);
  if (!(START_TIMES as readonly string[]).includes(time)) return false;
  if (!isBookableDay(date, now)) return false;
  return slotStart(date, time).getTime() === start.getTime();
}
