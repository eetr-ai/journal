/**
 * The tables of a stoic. backup, as version 2026.25 of the app writes them: one
 * JSON list per kind of record, joined by uuid.
 */

export type Row = Record<string, unknown>;

export interface Tables {
  /** The folder of the zip the backup sits in, empty or ending in a slash. */
  root: string;
  entries: Row[];
  routines: Row[];
  checkIns: Row[];
  answers: Map<string, Row>;
  assessments: Map<string, Row>;
  assets: Map<string, Row>;
  questions: Map<string, Row>;
}

const ENTRIES = "journal-entries.json";

function isRow(value: unknown): value is Row {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function textOf(row: Row | undefined, name: string): string {
  const value = row?.[name];

  return typeof value === "string" ? value.trim() : "";
}

export function numberOf(row: Row, name: string): number | null {
  const value = row[name];

  return typeof value === "number" ? value : null;
}

/** The rows a list of uuids names, in its order, without those that are not there. */
export function named(row: Row, name: string, table: Map<string, Row>): Row[] {
  const ids: unknown = row[name];

  return Array.isArray(ids)
    ? ids.map((id) => table.get(String(id))).filter((found) => found !== undefined)
    : [];
}

const byId = (rows: Row[]) => new Map(rows.map((row) => [textOf(row, "uuid"), row]));

/** Throws when there are no journal entries in it, which is to say it is something else. */
export function tablesFrom(documents: Map<string, unknown>): Tables {
  const path = [...documents.keys()].find(
    (name) => name === ENTRIES || name.endsWith(`/${ENTRIES}`),
  );

  if (path === undefined) {
    throw new Error("not a stoic. backup");
  }

  const root = path.slice(0, -ENTRIES.length);

  // A table this person never filled may not be there at all.
  function rows(name: string): Row[] {
    const document = documents.get(`${root}${name}`);

    return Array.isArray(document) ? document.filter(isRow) : [];
  }

  return {
    root,
    entries: rows(ENTRIES),
    routines: rows("routines.json"),
    checkIns: rows("emotion-check-in.json"),
    answers: byId(rows("answers.json")),
    assessments: byId(rows("emotion-assessment.json")),
    assets: byId(rows("assets.json")),
    questions: byId(rows("questions.json")),
  };
}
