"use client";

import { archivePageAction } from "@/features/entries/actions";
import type { ArchivedEntry } from "@/features/entries/archive";
import { openSealed } from "@/features/chat/sealed";
import { entryImagesAction } from "@/features/images/actions";
import { isAcceptedType, type AcceptedType } from "@/features/images/rules";
import type { EntryImage } from "@/features/images/types";
import { fromBase64 } from "@/features/vault/encoding";
import type { ArchiveFile, ExportedEntry, ExportedPicture } from "./archive_file";

/**
 * Every entry and its pictures, fetched sealed and opened here.
 *
 * Anything that cannot be fetched fails the whole gathering, so a file is never
 * quietly short. What the key will not open is kept as a null instead, because
 * fetching it again would not change that.
 */

/** What gathering needs, and whom it tells. */
export interface Gathering {
  key: string;
  file: ArchiveFile;
  signal: AbortSignal;
  /** Told after each entry how many are in the file so far. */
  onEntry: (count: number) => void;
}

const EXTENSIONS: Record<AcceptedType, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

async function pictureOf(image: EntryImage, gathering: Gathering): Promise<ExportedPicture> {
  const data = await openSealed(image.data, gathering.key);
  const caption = await openSealed(image.caption, gathering.key);

  if (data === null || !isAcceptedType(image.mimeType)) {
    return { id: image.id, file: null, caption };
  }

  const path = `pictures/${image.id}.${EXTENSIONS[image.mimeType]}`;
  gathering.file.addPicture(path, fromBase64(data));

  return { id: image.id, file: path, caption };
}

async function picturesOf(entry: ArchivedEntry, gathering: Gathering): Promise<ExportedPicture[]> {
  if (entry.pictures === 0) {
    return [];
  }

  const outcome = await entryImagesAction(entry.id);

  if (outcome.kind === "failed") {
    throw new Error("an entry's pictures could not be fetched");
  }

  return Promise.all(outcome.images.map((image) => pictureOf(image, gathering)));
}

async function opened(entry: ArchivedEntry, gathering: Gathering): Promise<ExportedEntry> {
  const { key } = gathering;

  return {
    id: entry.id,
    date: entry.date,
    title: await openSealed(entry.title, key),
    icon: await openSealed(entry.icon, key),
    content: await openSealed(entry.content, key),
    bookmarked: entry.bookmarked,
    createdAt: entry.createdAt,
    updatedAt: entry.updatedAt,
    pictures: await picturesOf(entry, gathering),
  };
}

/** Newest first, as the archive hands them over. */
export async function gatherEntries(gathering: Gathering): Promise<ExportedEntry[]> {
  const ret: ExportedEntry[] = [];
  let cursor = "";

  do {
    const outcome = await archivePageAction(cursor);

    if (outcome.kind === "failed") {
      throw new Error("a page of the journal could not be fetched");
    }

    // One at a time: an entry's pictures are megabytes, and a page is 200 entries.
    for (const entry of outcome.page.entries) {
      gathering.signal.throwIfAborted();
      ret.push(await opened(entry, gathering));
      gathering.onEntry(ret.length);
    }

    cursor = outcome.page.next;
  } while (cursor !== "");

  return ret;
}
