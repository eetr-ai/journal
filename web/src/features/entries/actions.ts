"use server";

import {
  deleteEntry,
  entriesOnDay,
  memory,
  readEntry,
  saveEntry,
  searchEntries,
  setBookmark,
  writtenDays,
  type RemoveOutcome,
  type SaveOutcome,
  type SearchOutcome,
} from "./service";
import { archivePage } from "./archive_service";
import type { ArchiveOutcome } from "./archive";
import type { Entry } from "./types";

/**
 * The journal's write and ask side, as the browser reaches it.
 *
 * Thin on purpose: every rule lives in the service and in rules.ts, so nothing
 * here decides anything. The subject is never an argument — it comes from the
 * session, on the other side of this boundary.
 */

/**
 * Find entries that bear on a question.
 *
 * The key is an argument, which means it is in the body of this request and
 * nowhere else: not in the URL, not in a cookie, not kept once the answer is
 * back. Never log the arguments to this function.
 */
export async function searchEntriesAction(
  query: string,
  key: string,
  locale: string,
): Promise<SearchOutcome> {
  return await searchEntries(query, key, locale);
}

/**
 * Save an entry written by hand. Like a search, the key travels in this
 * request's body and nowhere else. Never log the arguments to this function.
 */
export async function saveEntryAction(save: unknown, key: string): Promise<SaveOutcome> {
  return await saveEntry(save, key);
}

/** Keep an entry, or let it go. Null when it is not this person's to keep. */
export async function setBookmarkAction(id: string, keep: boolean): Promise<Entry | null> {
  return await setBookmark(id, keep);
}

/** Throw an entry away. The confirmation happened in the browser. */
export async function deleteEntryAction(id: string): Promise<RemoveOutcome> {
  return await deleteEntry(id);
}

/**
 * The days with something on them, asked for again.
 *
 * The browser cannot work this out after a delete: it holds at most two hundred
 * entries and the calendar covers every year, so whether the last thing on a
 * day is gone is a question only the agent can answer.
 */
export async function writtenDaysAction(): Promise<string[]> {
  return await writtenDays();
}

/** A day the calendar picked, which the drawer's capped list may not hold. */
export async function entriesOnDayAction(date: string): Promise<Entry[]> {
  return await entriesOnDay(date);
}

/** One entry by id, sealed. Null when it is not this person's, or gone. */
export async function readEntryAction(id: string): Promise<Entry | null> {
  return await readEntry(id);
}

/** A memory to start from, other than the one on screen. Null when there is none. */
export async function memoryAction(shown?: string): Promise<Entry | null> {
  return await memory(shown);
}

/** One page of the whole journal, sealed, after `cursor` — empty for the first. */
export async function archivePageAction(cursor: string): Promise<ArchiveOutcome> {
  return await archivePage(cursor);
}
