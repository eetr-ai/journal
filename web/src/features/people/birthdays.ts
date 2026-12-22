import { yearOf } from "./day_of_year";
import { birthdayParts, proximityRank } from "./rules";
import type { OpenedPerson } from "./types";

/**
 * When a birthday, or any other day kept about someone, next comes round,
 * counted from the reader's today.
 *
 * Calendar days in UTC on both sides, so no zone and no daylight-saving change
 * moves a birthday onto the wrong day. A 29 February outside a leap year falls
 * on 1 March, which is when Date.UTC puts it.
 */

const MS_PER_DAY = 86_400_000;
const TODAY = /^(\d{4})-(\d{2})-(\d{2})$/u;
// A leap year, so a 29 February with no year still renders as itself.
const LEAP_YEAR = 2000;

/** Days until the next one, 0 for today; null when there is no birthday or no today. */
export function daysUntil(birthday: string, today: string): number | null {
  const parts = birthdayParts(birthday);
  const now = TODAY.exec(today);

  if (!parts || !now) {
    return null;
  }

  const year = Number(now[1]);
  const from = Date.UTC(year, Number(now[2]) - 1, Number(now[3]));
  let next = Date.UTC(year, parts.month - 1, parts.day);

  if (next < from) {
    next = Date.UTC(year + 1, parts.month - 1, parts.day);
  }

  return Math.round((next - from) / MS_PER_DAY);
}

/**
 * What ordering needs: the days to someone's birthday, and how close they are
 * and their name to break ties with. Without a proximity they rank as not known.
 */
export interface Ranked {
  days: number | null;
  person: { name: string; proximity?: string };
}

export interface Placed extends Ranked {
  id: string;
  person: OpenedPerson;
}

/**
 * Soonest birthday first; people with no birthday last. Ties go to the closer
 * person, then by name.
 */
export function soonestFirst(a: Ranked, b: Ranked): number {
  if (a.days !== b.days) {
    if (a.days === null) {
      return 1;
    }

    if (b.days === null) {
      return -1;
    }

    return a.days - b.days;
  }

  const closer = proximityRank(b.person.proximity ?? "") - proximityRank(a.person.proximity ?? "");

  return closer || a.person.name.localeCompare(b.person.name, undefined, { sensitivity: "base" });
}

/** A birthday as a reader says it: "2 November", with the year when it is known. */
export function birthdayIn(birthday: string, locale: string): string {
  const parts = birthdayParts(birthday);

  if (!parts) {
    return birthday;
  }

  const year = yearOf(birthday);
  const at = new Date(Date.UTC(year ?? LEAP_YEAR, parts.month - 1, parts.day));

  try {
    return at.toLocaleDateString(locale, {
      day: "numeric",
      month: "long",
      year: year === null ? undefined : "numeric",
      timeZone: "UTC",
    });
  } catch {
    return birthday;
  }
}
