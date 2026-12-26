import { strToU8, Zip, ZipDeflate, ZipPassThrough } from "fflate";
import type { PersonDate } from "@/features/people/dates";

/**
 * The file a whole journal leaves in: a zip holding `journal.json` and the
 * pictures beside it. Plaintext, made in the browser that holds the key.
 *
 * `version` moves when a reader of the old shape would misread the new one. A
 * null is a value the key would not open, never one that was empty.
 */

export const FORMAT = "eetr-journal";
export const FORMAT_VERSION = 1;

export interface ExportedPicture {
  id: string;
  /** Its path inside the zip; null when the key would not open it. */
  file: string | null;
  caption: string | null;
}

export interface ExportedEntry {
  id: string;
  /** YYYY-MM-DD. */
  date: string;
  title: string | null;
  icon: string | null;
  /** Markdown. A picture placed in it reads `![caption](image:<id>)`. */
  content: string | null;
  bookmarked: boolean;
  createdAt: string;
  updatedAt: string;
  pictures: ExportedPicture[];
}

export interface ExportedPerson {
  id: string;
  name: string | null;
  nickname: string | null;
  relation: string | null;
  birthday: string | null;
  notes: string | null;
  /** "1".."5", 5 the innermost circle; empty when not known. */
  proximity: string | null;
  dates: PersonDate[] | null;
  facts: (string | null)[];
}

export interface ExportedJournal {
  entries: ExportedEntry[];
  people: ExportedPerson[];
}

export interface ArchiveFile {
  addPicture: (path: string, bytes: Uint8Array) => void;
  /** Writes `journal.json` and closes the file. Nothing may be added after. */
  finish: (journal: ExportedJournal, at: Date) => Blob;
}

const JSON_INDENT = 2;

export function archiveFile(): ArchiveFile {
  const chunks: BlobPart[] = [];
  const zip = new Zip((error, chunk) => {
    if (error) {
      throw error;
    }

    chunks.push(chunk as Uint8Array<ArrayBuffer>);
  });

  return {
    addPicture(path, bytes) {
      // Already compressed, so stored as it is.
      const file = new ZipPassThrough(path);
      zip.add(file);
      file.push(bytes, true);
    },
    finish(journal, at) {
      const file = new ZipDeflate("journal.json");
      const written = {
        format: FORMAT,
        version: FORMAT_VERSION,
        exportedAt: at.toISOString(),
        ...journal,
      };

      zip.add(file);
      file.push(strToU8(JSON.stringify(written, null, JSON_INDENT)), true);
      zip.end();

      return new Blob(chunks, { type: "application/zip" });
    },
  };
}
