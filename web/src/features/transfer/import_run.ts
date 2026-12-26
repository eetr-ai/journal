"use client";

import { saveEntryAction } from "@/features/entries/actions";
import { MAX_TITLE_CHARS } from "@/features/entries/rules";
import { entryImagesAction } from "@/features/images/actions";
import { prepared } from "@/features/images/prepare";
import { storePicture } from "@/features/images/store_picture";
import type { Attachment } from "@/features/images/types";
import type { Backup } from "./backup_file";
import { importedId } from "./entry_id";
import type { FoundEntry, Kind } from "./stoic";

/**
 * Bringing entries in, one at a time and oldest first, so a day's entries keep
 * their order. Each is saved as one never written before: an entry already
 * there refuses it, which is how a second run neither repeats an entry nor
 * undoes an edit made since.
 */

export interface Tally {
  /** How many entries have been dealt with, however that went. */
  read: number;
  added: number;
  already: number;
  /** The days of entries that could not be brought in. */
  failed: string[];
  /** Pictures that could not be opened here or could not be kept. */
  picturesLost: number;
}

export const NO_TALLY: Tally = { read: 0, added: 0, already: 0, failed: [], picturesLost: 0 };

export interface ImportRun {
  entries: FoundEntry[];
  backup: Pick<Backup, "read">;
  subject: string;
  key: string;
  /** The title for an entry that came with none, by what it was. */
  untitled: Record<Kind, string>;
  signal: AbortSignal;
  onProgress: (tally: Tally) => void;
}

/** Thrown when so many saves in a row failed that the rest would too. */
export class Unreachable extends Error {}

const FAILURES_IN_A_ROW = 5;

const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  heic: "image/heic",
  heif: "image/heif",
  gif: "image/gif",
};

type Saved = "added" | "already" | "failed";

async function save(id: string, entry: FoundEntry, run: ImportRun): Promise<Saved> {
  // A title too long to be one is the entry's first paragraph.
  const fits = entry.title !== "" && entry.title.length <= MAX_TITLE_CHARS;
  const content = fits ? entry.content : [entry.title, entry.content].filter(Boolean).join("\n\n");
  const written = {
    id,
    title: fits ? entry.title : run.untitled[entry.kind],
    content,
    icon: "",
    date: entry.date,
    version: 0,
    writtenAt: entry.at,
  };
  const outcome = await saveEntryAction(written, run.key).catch(() => null);

  switch (outcome?.status) {
    case "saved":
      return "added";
    case "stale":
      return "already";
    default:
      return "failed";
  }
}

async function pictureFrom(path: string, run: ImportRun): Promise<Attachment | null> {
  const name = path.slice(path.lastIndexOf("/") + 1);
  const type = TYPES[name.slice(name.lastIndexOf(".") + 1).toLowerCase()] ?? "";
  const bytes = run.backup.read(path);
  const ready = bytes ? await prepared(new File([bytes], name, { type })) : null;

  return ready && "attachment" in ready ? ready.attachment : null;
}

// Which pictures an entry already has. None when that could not be asked, since
// adding one twice keeps one.
async function keptWith(id: string): Promise<Set<string>> {
  const outcome = await entryImagesAction(id).catch(() => null);

  return new Set(outcome?.kind === "found" ? outcome.images.map((image) => image.id) : []);
}

/** How many of an entry's pictures were lost. A later run tries those again. */
async function keepPictures(id: string, entry: FoundEntry, run: ImportRun, saved: Saved) {
  if (entry.pictures.length === 0) {
    return 0;
  }

  const kept = saved === "added" ? new Set<string>() : await keptWith(id);
  let lost = 0;

  for (const { source, path } of entry.pictures) {
    run.signal.throwIfAborted();
    const pictureId = await importedId(run.subject, `picture\n${entry.source}\n${source}`);

    if (!kept.has(pictureId)) {
      const picture = await pictureFrom(path, run).catch(() => null);
      const add = picture && { key: run.key, id: pictureId, picture };
      lost += add && (await storePicture(id, add)) ? 0 : 1;
    }
  }

  return lost;
}

async function bringIn(entry: FoundEntry, run: ImportRun, tally: Tally): Promise<Tally> {
  const id = await importedId(run.subject, entry.source);
  const saved = await save(id, entry, run);
  const read = tally.read + 1;

  if (saved === "failed") {
    return { ...tally, read, failed: [...tally.failed, entry.date] };
  }

  const picturesLost = tally.picturesLost + (await keepPictures(id, entry, run, saved));

  return { ...tally, read, picturesLost, [saved]: tally[saved] + 1 };
}

export async function importEntries(run: ImportRun): Promise<Tally> {
  let tally = NO_TALLY;
  let failing = 0;

  for (const entry of run.entries) {
    run.signal.throwIfAborted();
    const next = await bringIn(entry, run, tally);
    failing = next.failed.length > tally.failed.length ? failing + 1 : 0;
    tally = next;
    run.onProgress(tally);

    if (failing === FAILURES_IN_A_ROW) {
      throw new Unreachable();
    }
  }

  return tally;
}
