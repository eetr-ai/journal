import { dayParts } from "./day_of_year";

/**
 * The days that matter about someone beyond their birthday, and every rule
 * about what one may be. Kept sealed as one JSON array; this is the only place
 * that knows its shape.
 */

/** In the order the form offers them; `other` is named by its label. */
export const DATE_TYPES = ["anniversary", "romantic", "met", "death", "other"] as const;

export type DateType = (typeof DATE_TYPES)[number];

/** A birthday, or one of the other dates kept about someone. */
export type OccasionType = "birthday" | DateType;

export interface PersonDate {
  type: DateType;
  /** YYYY-MM-DD, or MM-DD when the year is not known. */
  date: string;
  /** The reader's own words for it; what names an `other` date. */
  label: string;
}

export type DateIssueCode = "required" | "tooLong" | "badDate" | "notAllowed";

const MAX_LABEL = 80;
// Far more than anyone keeps about one person; a bound, not a target.
export const MAX_DATES = 20;

export function isDateType(value: unknown): value is DateType {
  return (DATE_TYPES as readonly unknown[]).includes(value);
}

/** What is wrong with one date, or null when it can be kept. */
export function dateProblem(entry: PersonDate): DateIssueCode | null {
  if (!isDateType(entry.type)) {
    return "notAllowed";
  }

  if (!dayParts(entry.date)) {
    return "badDate";
  }

  if (entry.type === "other" && entry.label.trim() === "") {
    return "required";
  }

  // Counted in code points, as the agent counts it, so both refuse the same labels.
  return [...entry.label.trim()].length > MAX_LABEL ? "tooLong" : null;
}

/** The first problem among someone's dates, or undefined when all can be kept. */
export function datesProblem(dates: PersonDate[]): DateIssueCode | undefined {
  if (dates.length > MAX_DATES) {
    return "tooLong";
  }

  return dates.map(dateProblem).find((code) => code !== null) ?? undefined;
}

export function tidyDates(dates: PersonDate[]): PersonDate[] {
  return dates.map((entry) => ({
    type: entry.type,
    date: entry.date.trim(),
    label: entry.label.trim(),
  }));
}

function dateFrom(value: unknown): PersonDate | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }

  const candidate = value as Record<string, unknown>;
  const label = candidate.label ?? "";

  if (!isDateType(candidate.type) || typeof candidate.date !== "string") {
    return null;
  }

  return typeof label === "string" ? { type: candidate.type, date: candidate.date, label } : null;
}

/**
 * Dates of a shape we would send ourselves, or null. Total: what reaches a
 * server action, or what a key opens, is unknown.
 */
export function datesFrom(value: unknown): PersonDate[] | null {
  if (!Array.isArray(value)) {
    return null;
  }

  const ret = value.map(dateFrom);

  return ret.every((entry) => entry !== null) ? (ret as PersonDate[]) : null;
}

/** Dates as opened: empty is none, anything that is not our array is null. */
export function parseDates(opened: string): PersonDate[] | null {
  if (opened === "") {
    return [];
  }

  try {
    return datesFrom(JSON.parse(opened));
  } catch {
    return null;
  }
}
