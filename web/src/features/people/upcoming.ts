import { daysUntil, soonestFirst, type Ranked } from "./birthdays";
import { yearOf } from "./day_of_year";
import type { OccasionType } from "./dates";
import type { OpenedPerson } from "./types";

/** A person as far as their days need them opened. */
export type Readable = Pick<OpenedPerson, "name" | "relation" | "birthday" | "dates">;

/** One day kept about someone: their birthday, or one of their other dates. */
export interface Occasion {
  type: OccasionType;
  date: string;
  label: string;
}

/** Every day kept about someone, the birthday first. */
export function occasionsOf(person: Pick<Readable, "birthday" | "dates">): Occasion[] {
  const birthday: Occasion[] = person.birthday
    ? [{ type: "birthday", date: person.birthday, label: "" }]
    : [];

  return [...birthday, ...person.dates];
}

/** A day on its way. */
export interface Upcoming extends Ranked {
  /** Unique among what is coming up: whose day it is, and which of theirs. */
  key: string;
  /** Whose day it is. */
  id: string;
  person: Readable;
  occasion: Occasion;
  days: number;
  /** The day it falls on, YYYY-MM-DD. */
  on: string;
  /** The years it marks — the age a birthday brings — or null when its year is not known. */
  years: number | null;
}

function dayAfter(today: string, days: number): string {
  const [year, month, day] = today.split("-").map(Number);

  return new Date(Date.UTC(year, month - 1, day + days))
    .toISOString()
    .slice(0, "YYYY-MM-DD".length);
}

function yearsAt(date: string, on: string): number | null {
  const from = yearOf(date);
  const years = from === null ? 0 : Number(on.slice(0, "YYYY".length)) - from;

  // A year still to come is a typo, not an age.
  return years > 0 ? years : null;
}

function upcomingFor(id: string, person: Readable, today: string, within: number): Upcoming[] {
  return occasionsOf(person).flatMap((occasion, at) => {
    const days = daysUntil(occasion.date, today);

    if (days === null || days > within) {
      return [];
    }

    const on = dayAfter(today, days);

    return [
      { key: `${id}:${at}`, id, person, occasion, days, on, years: yearsAt(occasion.date, on) },
    ];
  });
}

/** Every birthday and other date from today through `within` days on, soonest first. */
export function upcoming(
  people: { id: string; person: Readable }[],
  today: string,
  within: number,
): Upcoming[] {
  return people
    .flatMap(({ id, person }) => upcomingFor(id, person, today, within))
    .toSorted(soonestFirst);
}

/** The days that fall on a date, and whose they are, by the rule `daysUntil` counts with. */
export function occasionsOn<T extends { person: Readable }>(
  people: T[],
  date: string,
): { person: Readable; occasion: Occasion }[] {
  return people.flatMap(({ person }) =>
    occasionsOf(person)
      .filter((occasion) => daysUntil(occasion.date, date) === 0)
      .map((occasion) => ({ person, occasion })),
  );
}

/** The day something falls on, as a reader says it: "Sunday, 25 October". */
export function dayOn(on: string, locale: string): string {
  const [year, month, day] = on.split("-").map(Number);

  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}
