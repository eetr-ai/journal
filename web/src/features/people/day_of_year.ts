/**
 * A day of the year as people are remembered by: YYYY-MM-DD, or MM-DD when the
 * year is not known. Shared by birthdays and every other date kept about
 * someone, so the two can never disagree on what a day is.
 */

const MONTHS = 12;
// Where a day with no year is checked: a leap year, so 29 February is a day it
// can fall on.
const LEAP_YEAR = 2000;

const DAY = /^(?:(\d{4})-)?(\d{2})-(\d{2})$/u;

function isCalendarDay(year: number, month: number, day: number): boolean {
  if (month < 1 || month > MONTHS || day < 1) {
    return false;
  }

  // A day that does not exist rolls into the next month. setUTCFullYear, not
  // Date.UTC, which reads years 0–99 as 1900–1999.
  const at = new Date(0);

  at.setUTCFullYear(year, month - 1, day);

  return at.getUTCDate() === day;
}

/** Month and day of a well-formed day, or null. Empty is not one. */
export function dayParts(value: string): { month: number; day: number } | null {
  const match = DAY.exec(value);

  if (!match) {
    return null;
  }

  const year = match[1] === undefined ? LEAP_YEAR : Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  return isCalendarDay(year, month, day) ? { month, day } : null;
}

/** The year in a well-formed day, or null for MM-DD. */
export function yearOf(value: string): number | null {
  return value.length > "MM-DD".length ? Number(value.slice(0, "YYYY".length)) : null;
}
