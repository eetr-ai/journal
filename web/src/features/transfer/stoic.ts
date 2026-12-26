import type { Backup } from "./backup_file";
import { dayOf } from "./stoic_day";
import { named, numberOf, tablesFrom, textOf, type Row, type Tables } from "./stoic_tables";
import { isWritten, paragraphs, titled } from "./stoic_words";

/**
 * A stoic. backup, read into entries: one for each journal entry, routine and
 * check-in, holding its own words and then those of the answers given in it.
 *
 * Ratings are answers too, and are not words. Most questions are the app's own
 * and are not in the backup, so only a question that is stands over its answer.
 * What the app's mentors wrote into an entry is not in the text read here.
 */

/** What sort of writing it was, which names an entry that has no title. */
export type Kind =
  | "entry"
  | "morning"
  | "evening"
  | "checkIn"
  | "letter"
  | "whys"
  | "therapy"
  | "daily"
  | "thought";

export interface FoundPicture {
  /** What makes it the same picture the next time a backup is read. */
  source: string;
  /** Where it is in the backup. */
  path: string;
}

export interface FoundEntry {
  /** What makes it the same entry the next time a backup is read. */
  source: string;
  kind: Kind;
  /** YYYY-MM-DD. */
  date: string;
  /** The instant it was written, in ISO form. */
  at: string;
  /** Empty when it had none. */
  title: string;
  content: string;
  pictures: FoundPicture[];
}

export interface Reading {
  /** Oldest first. */
  entries: FoundEntry[];
  /** Records with nothing written in them, which are not brought in. */
  wordless: number;
}

interface Source {
  record: Row;
  kind: Kind;
  answers: Row[];
}

const KINDS = new Map<string, Kind>([
  ["morning", "morning"],
  ["evening", "evening"],
  ["unsent-letter", "letter"],
  ["five-whys", "whys"],
  ["therapy-session-summary", "therapy"],
  ["daily-check-in", "daily"],
  ["migrated-thought", "thought"],
]);

const kindOf = (name: string): Kind => KINDS.get(name) ?? "entry";
const timeOf = (row: Row) => numberOf(row, "timestamp") ?? 0;

function sourcesIn(tables: Tables): Source[] {
  const { answers } = tables;
  const given = (row: Row) => named(row, "answers", answers);

  const entries = tables.entries.map((record): Source => {
    const own = given(record);

    return { record, kind: kindOf(textOf(own[0], "context")), answers: own };
  });
  const routines = tables.routines.map((record): Source => ({
    record,
    kind: kindOf(textOf(record, "type")),
    answers: given(record),
  }));
  const checkIns = tables.checkIns.map((record): Source => ({
    record,
    kind: "checkIn",
    answers: [record, ...named(record, "assessments", tables.assessments)].flatMap(given),
  }));
  const owned = [...entries, ...routines, ...checkIns];

  // An answer given outside all of those stands for itself.
  const claimed = new Set(owned.flatMap((source) => source.answers));
  const loose = [...answers.values()]
    .filter((answer) => !claimed.has(answer))
    .map((record): Source => ({
      record: { uuid: record.uuid, timestamp: record.timestamp },
      kind: kindOf(textOf(record, "context")),
      answers: [record],
    }));

  return [...owned, ...loose];
}

function answered(answer: Row, tables: Tables): string {
  const text = textOf(answer, "text");
  const asked = tables.questions.get(textOf(answer, "question"));
  const question = textOf(asked, "text");
  const typed = textOf(asked, "type") === "text" && !Array.isArray(answer.selectedOptions);

  // A bare number is a rating unless its question is there to say it was typed.
  // For now one typed to a question the backup leaves out is lost with them.
  if (text === "" || !(typed || isWritten(text))) {
    return "";
  }

  return question === "" ? paragraphs(text) : `### ${question}\n\n${paragraphs(text)}`;
}

function picturesOf(source: Source, tables: Tables): FoundPicture[] {
  const assets = [source.record, ...source.answers].flatMap((row) =>
    named(row, "assets", tables.assets)
      .filter((asset) => textOf(asset, "type") === "image")
      .toSorted((left, right) => (numberOf(left, "order") ?? 0) - (numberOf(right, "order") ?? 0)),
  );

  return [...new Set(assets)].map((asset) => ({
    source: textOf(asset, "uuid"),
    path: `${tables.root}${textOf(asset, "relativePath")}`,
  }));
}

function entryFrom(source: Source, tables: Tables, zone: string): FoundEntry | null {
  const { record, kind } = source;
  // The backup lists answers in no order, so they go in the order they were given.
  const answers = source.answers.toSorted((left, right) => timeOf(left) - timeOf(right));
  const { title, body } = titled(textOf(record, "text"));
  const words = [paragraphs(body), ...answers.map((answer) => answered(answer, tables))];
  const content = words.filter(Boolean).join("\n\n");
  const pictures = picturesOf({ ...source, answers }, tables);
  // An unfinished routine has no time of its own.
  const time = timeOf(record) || timeOf(answers[0] ?? {});

  if (time === 0 || (title === "" && content === "" && pictures.length === 0)) {
    return null;
  }

  const instant = new Date(time);
  const calendar = textOf(record, "calendarDate") || textOf(record, "date");

  return {
    source: textOf(record, "uuid"),
    kind,
    date: dayOf(calendar, instant, zone),
    at: instant.toISOString(),
    title,
    content,
    pictures,
  };
}

/** Throws when it is not a stoic. backup. `zone` is the reader's. */
export function readStoic(backup: Pick<Backup, "documents">, zone: string): Reading {
  const tables = tablesFrom(backup.documents);
  const sources = sourcesIn(tables);
  const entries = sources
    .map((source) => entryFrom(source, tables, zone))
    .filter((entry) => entry !== null);

  return {
    entries: entries.toSorted((left, right) => left.at.localeCompare(right.at)),
    wordless: sources.length - entries.length,
  };
}
