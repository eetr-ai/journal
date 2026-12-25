"use client";

import { useCallback, useMemo, useState } from "react";
import EntryEditor from "@/features/editor/components/entry_editor";
import EntryExport from "@/features/export/components/entry_export";
import PicturesBadge from "@/features/images/components/pictures_badge";
import PicturesDialog from "@/features/images/components/pictures_dialog";
import { anchoredIn } from "@/features/images/rules";
import { useEntryImages } from "@/features/images/use_entry_images";
import { useEntries } from "../entries_state";
import { HIGHLIGHT_MS, useChangeTimeout } from "../use_change_timeout";
import { isDraft, type Entry, type OpenedEntry } from "../types";
import type { EntryImages } from "@/features/images/use_entry_images";
import type { Dictionary } from "@/i18n/en";
import type { Locale } from "@/i18n/config";

export interface EntryContentOptions {
  t: Dictionary;
  locale: Locale;
  subject: string;
  entry: Entry | null;
  /** What the key made of it, absent until it has been through. */
  opened?: OpenedEntry;
  /** What it said before the agent's last write, until that change is shown. */
  previous?: OpenedEntry;
  /** The day this is, for a panel whose bar has no room to say it. */
  dayLine: string;
  /** Where in the panel's top bar the save button goes. */
  saveSlot: HTMLElement | null;
  /** Where among the entry's actions exporting goes. */
  exportSlot: HTMLElement | null;
}

// The old words stand in while the new ones are opened, and once they are, they
// are what the change is measured from.
function useWords(options: EntryContentOptions) {
  const after = options.opened?.content;
  const before = options.previous?.content;

  return { content: after ?? before, changedFrom: after === undefined ? undefined : before };
}

function usePicturesOf(entry: Entry | null, subject: string) {
  const { state } = useEntries();

  return useEntryImages({
    subject,
    entryId: entry && !isDraft(entry) ? entry.id : null,
    revision: entry ? (state.pictured[entry.id] ?? 0) : 0,
  });
}

/**
 * The words, written in place, with the pictures their anchors place in them,
 * and a badge for every picture kept with the day. A draft has no row yet, so
 * it has none.
 *
 * Which pictures are anchored is decided here, because this is the only side
 * that can read the words.
 */
export default function EntryContent(options: EntryContentOptions) {
  const entry = options.entry;
  const [looking, setLooking] = useState(false);
  // Stable, because the dialog reopens whenever its close handler changes, and
  // this re-renders on every frame the conversation streams in.
  const stopLooking = useCallback(() => setLooking(false), []);
  const pictures = usePicturesOf(entry, options.subject);
  const { content, changedFrom } = useWords(options);
  useChangeTimeout({
    entryId: entry?.id ?? null,
    version: entry?.version ?? 0,
    pending: changedFrom !== undefined,
  });
  const anchored = useMemo(() => anchoredIn(content ?? ""), [content]);

  return (
    <div
      className="min-h-0 flex-1 overflow-y-auto px-4 py-4 text-sm max-md:px-5 max-md:pt-(--floating-bar) max-md:pb-[max(4rem,env(safe-area-inset-bottom))]"
      style={{ "--changed-ms": `${HIGHLIGHT_MS}ms` } as React.CSSProperties}
    >
      <p aria-hidden className="mb-2 text-xs text-muted md:hidden">
        {options.dayLine}
      </p>
      <PicturesBadge
        anchored={anchored}
        images={pictures.images}
        onOpen={() => setLooking(true)}
        status={pictures.status}
        t={options.t}
      />
      <ExportOf options={options} pictures={pictures} />
      <EntryWords
        changedFrom={changedFrom}
        content={content}
        options={options}
        pictures={pictures}
      />
      {looking && entry ? (
        <PicturesDialog
          // Nothing is called loose until the words have been read.
          anchored={content === undefined ? null : anchored}
          entryId={entry.id}
          images={pictures.images}
          onClose={stopLooking}
          onRemoved={pictures.removed}
          t={options.t}
        />
      ) : null}
    </div>
  );
}

// Settled for this entry: a switch leaves the last entry's pictures in place for
// a render, and those must not go into this one's export.
function picturesOpenFor(pictures: EntryImages, entryId: string): boolean {
  return pictures.entryId === entryId && ["ready", "failed"].includes(pictures.status);
}

// Only a kept entry whose current words are open: a draft has no row to name
// the file by, and older words standing in are not what the entry says.
function ExportOf(params: { options: EntryContentOptions; pictures: EntryImages }) {
  const { options } = params;
  const entry = options.entry;

  if (!entry || isDraft(entry) || !options.opened) {
    return null;
  }

  return (
    <EntryExport
      date={entry.date}
      locale={options.locale}
      opened={options.opened}
      pictures={params.pictures.images}
      picturesLoading={!picturesOpenFor(params.pictures, entry.id)}
      t={options.t}
      slot={options.exportSlot}
    />
  );
}

interface EntryWordsOptions {
  options: EntryContentOptions;
  /** What the entry says, or undefined until the key has been through it. */
  content?: string;
  changedFrom?: string;
  pictures: ReturnType<typeof usePicturesOf>;
}

// The current words once opened, else the older ones standing in for them.
function wordsOf(options: EntryContentOptions, content: string): OpenedEntry {
  const standing = options.opened ?? options.previous;

  return { title: standing?.title ?? "", content, icon: standing?.icon ?? "" };
}

// An entry still sealed, and the words themselves, written in place.
function EntryWords(params: EntryWordsOptions) {
  const { options, content, changedFrom, pictures } = params;
  const entry = options.entry;

  // No entry is the instant before today's page is put out.
  if (!entry) {
    return null;
  }

  if (content === undefined) {
    return <p className="text-muted">{options.t.entries.opening}</p>;
  }

  return (
    <EntryEditor
      changedFrom={changedFrom}
      current={options.opened !== undefined}
      entry={entry}
      key={entry.id}
      locale={options.locale}
      onPictureAdded={pictures.added}
      opened={options.opened}
      pictures={pictures.images}
      picturesLoading={pictures.status === "loading" || pictures.status === "idle"}
      subject={options.subject}
      t={options.t}
      toolbar={options.saveSlot}
      words={wordsOf(options, content)}
    />
  );
}
