import { momentFor } from "@/features/chat/now";

/**
 * Reading one record of a stoic. backup.
 *
 * The format is not documented and none of this has met a real file yet, so a
 * field is looked for under every name it plausibly has, first match wins. This
 * is the one place to correct once a real backup says what they are called.
 */

export type Fields = Record<string, unknown>;

const DAY_NAMES = [
  "creationDate",
  "createdAt",
  "created_at",
  "dateCreated",
  "created",
  "entryDate",
  "date",
  "timestamp",
  "day",
];
const TITLE_NAMES = ["title", "prompt", "question", "heading", "name"];
const WORDS_NAMES = ["text", "content", "body", "answer", "response", "note", "notes", "entry"];
const ID_NAMES = ["uuid", "id", "identifier", "_id"];
const ZONE_NAMES = ["timeZone", "timezone", "time_zone"];

const BARE_DAY = /^\d{4}-\d{2}-\d{2}$/u;
const ISO_INSTANT = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/u;
const HAS_ZONE = /(Z|[+-]\d{2}:?\d{2})$/u;
const DAY_CHARS = 10;

const MS = 1000;
// Numbers from here up are milliseconds: as seconds they are past the year 5000.
const MILLISECONDS_FROM = 100_000_000_000;
// Below this a number of seconds counts from 2001, as Apple's do, rather than
// from 1970: read the other way it would be a day before 2008.
const UNIX_SECONDS_FROM = 1_200_000_000;
const APPLE_EPOCH_SECONDS = 978_307_200;

export function isFields(value: unknown): value is Fields {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function firstText(fields: Fields, names: string[]): string {
  for (const name of names) {
    const value = fields[name];

    if (typeof value === "string" && value.trim() !== "") {
      return value.trim();
    }
  }

  return "";
}

export const titleOf = (fields: Fields) => firstText(fields, TITLE_NAMES);
export const wordsOf = (fields: Fields) => firstText(fields, WORDS_NAMES);

export function idOf(fields: Fields): string {
  const id = ID_NAMES.map((name) => fields[name]).find(
    (value) => typeof value === "string" || typeof value === "number",
  );

  return id === undefined ? "" : String(id);
}

function instantOf(value: number): Date {
  if (value >= MILLISECONDS_FROM) {
    return new Date(value);
  }

  return new Date((value >= UNIX_SECONDS_FROM ? value : value + APPLE_EPOCH_SECONDS) * MS);
}

/** When a record was written: its day where its writer was, and something to order by. */
export interface Written {
  day: string;
  /** An ISO instant. A time that named no zone is read as if it were UTC. */
  at: string;
}

function writtenAt(instant: Date, zone: string): Written | null {
  return Number.isNaN(instant.getTime())
    ? null
    : { day: momentFor(zone, instant).date, at: instant.toISOString() };
}

function writtenFrom(value: unknown, zone: string): Written | null {
  if (typeof value === "number" && value > 0) {
    return writtenAt(instantOf(value), zone);
  }

  if (typeof value !== "string") {
    return null;
  }

  // A day, or a time on some clock nobody named: the day is what it says.
  if (BARE_DAY.test(value) || (ISO_INSTANT.test(value) && !HAS_ZONE.test(value))) {
    const at = new Date(BARE_DAY.test(value) ? value : `${value.replace(" ", "T")}Z`);

    return Number.isNaN(at.getTime())
      ? null
      : { day: value.slice(0, DAY_CHARS), at: at.toISOString() };
  }

  return ISO_INSTANT.test(value) ? writtenAt(new Date(value.replace(" ", "T")), zone) : null;
}

/** `zone` is the reader's, used when the record does not name its own. */
export function writtenOf(fields: Fields, zone: string): Written | null {
  const own = firstText(fields, ZONE_NAMES) || zone;

  for (const name of DAY_NAMES) {
    const written = writtenFrom(fields[name], own);

    if (written) {
      return written;
    }
  }

  return null;
}
