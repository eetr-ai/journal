import type { Backup } from "./backup_file";
import {
  idOf,
  isFields,
  titleOf,
  wordsOf,
  writtenOf,
  type Fields,
  type Written,
} from "./stoic_fields";

/**
 * A stoic. backup, read into entries.
 *
 * An entry is any object, at any depth, with a day and words of its own. One
 * with a day and no words is looked inside: for entries first, and failing that
 * for answers to questions, which become one entry together. One with neither
 * is counted, so what was left out can be said.
 */

export interface FoundEntry {
  /** What makes it the same entry the next time the file is read. */
  source: string;
  /** YYYY-MM-DD. */
  date: string;
  /** The instant it was written, in ISO form. */
  at: string;
  /** Empty when it had none. */
  title: string;
  content: string;
  /** Paths in the backup of the pictures it names. */
  pictures: string[];
}

export interface Reading {
  /** Oldest first. */
  entries: FoundEntry[];
  /** Dated things with no words in them, which are not brought in. */
  wordless: number;
}

const PICTURE = /\.(jpe?g|png|webp|heic|heif|gif)$/iu;
// A picture placed in the words by a name only the other app can follow.
const FOREIGN_PICTURE = /!\[[^\]]*\]\((?!https?:)[^)]*\)/gu;
// Shorter than this a name without its extension is as likely to be a number
// that means something else.
const MIN_STEM_CHARS = 6;

type PictureIndex = Map<string, string>;

function indexed(files: string[]): PictureIndex {
  const ret: PictureIndex = new Map();

  for (const path of files.filter((file) => PICTURE.test(file))) {
    const name = path.slice(path.lastIndexOf("/") + 1).toLowerCase();
    const stem = name.replace(PICTURE, "");
    ret.set(name, path);

    if (stem.length >= MIN_STEM_CHARS) {
      ret.set(stem, path);
    }
  }

  return ret;
}

function textsIn(value: unknown): string[] {
  if (typeof value === "string") {
    return [value];
  }

  return typeof value === "object" && value !== null ? Object.values(value).flatMap(textsIn) : [];
}

// A record names its pictures by path, by file name or by the name's stem,
// under whatever field, so any text in it that is one of those counts.
function picturesOf(fields: Fields, index: PictureIndex): string[] {
  const named = textsIn(fields)
    .map((text) => index.get(text.slice(text.lastIndexOf("/") + 1).toLowerCase()))
    .filter((path) => path !== undefined);

  return [...new Set(named)];
}

// Each question as a heading over its answer.
function answersIn(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.flatMap(answersIn);
  }

  if (!isFields(value)) {
    return [];
  }

  const words = wordsOf(value);
  const title = titleOf(value);

  if (words === "") {
    return Object.values(value).flatMap(answersIn);
  }

  return [title === "" ? words : `### ${title}\n\n${words}`];
}

function entryFrom(
  fields: Fields,
  written: Written,
  words: string,
  index: PictureIndex,
): FoundEntry {
  const title = titleOf(fields);
  const content = words.replace(FOREIGN_PICTURE, "").trim();
  // An id is what survives an edit in the other app; without one, the words are.
  const id = idOf(fields) || `${title}\n${content}`;

  return {
    source: `${written.at}\n${id}`,
    date: written.day,
    at: written.at,
    title,
    content,
    pictures: picturesOf(fields, index),
  };
}

export function readStoic(backup: Pick<Backup, "documents" | "files">, zone: string): Reading {
  const index = indexed(backup.files);
  let wordless = 0;

  function dated(fields: Fields, written: Written): FoundEntry[] {
    const own = wordsOf(fields);
    const inside = own === "" ? Object.values(fields).flatMap(visit) : [];

    if (inside.length > 0) {
      return inside;
    }

    const words = own || Object.values(fields).flatMap(answersIn).join("\n\n");
    const pictured = words === "" && picturesOf(fields, index).length > 0;

    if (words === "" && !pictured) {
      wordless += 1;

      return [];
    }

    return [entryFrom(fields, written, words, index)];
  }

  function visit(value: unknown): FoundEntry[] {
    if (Array.isArray(value)) {
      return value.flatMap(visit);
    }

    if (!isFields(value)) {
      return [];
    }

    const written = writtenOf(value, zone);

    return written ? dated(value, written) : Object.values(value).flatMap(visit);
  }

  const found = backup.documents.flatMap(visit);
  const once = new Map(found.map((entry) => [entry.source, entry]));

  return {
    entries: [...once.values()].toSorted((left, right) => left.at.localeCompare(right.at)),
    wordless,
  };
}
