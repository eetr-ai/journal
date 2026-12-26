import { momentFor } from "@/features/chat/now";

const CALENDAR = /^(\d{2})\/(\d{2})\/(\d{4})$/u;
const DAY_MS = 86_400_000;

const near = (one: string, other: string) =>
  Math.abs(Date.parse(one) - Date.parse(other)) <= DAY_MS;

/**
 * The day a record belongs to, as YYYY-MM-DD.
 *
 * The backup writes it as two numbers and a year, and nothing says whether the
 * day or the month comes first. The instant settles it: the right reading is
 * within a day of it, in any zone. With no such reading, it is the instant's
 * own day in `zone`.
 */
export function dayOf(calendar: string, instant: Date, zone: string): string {
  const here = momentFor(zone, instant).date;
  const parts = CALENDAR.exec(calendar);

  if (!parts) {
    return here;
  }

  const [, first, second, year] = parts;

  return (
    [`${year}-${second}-${first}`, `${year}-${first}-${second}`].find((day) => near(day, here)) ??
    here
  );
}
