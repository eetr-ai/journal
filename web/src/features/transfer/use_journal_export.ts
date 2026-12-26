"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { momentFor } from "@/features/chat/now";
import { saveFile } from "@/features/export/save_file";
import { archiveFile, type ExportedJournal } from "./archive_file";
import { gatherEntries } from "./gather_entries";
import { gatherPeople } from "./gather_people";

/**
 * Taking the whole journal out, as one file made in this browser.
 *
 * The file is named by the day it was made and nothing else. Leaving the page
 * abandons it, and nothing is saved.
 */

export type ExportState =
  | { status: "idle" }
  | { status: "working"; entries: number }
  | { status: "done"; entries: number; people: number; unreadable: number }
  | { status: "failed" };

export interface JournalExport {
  state: ExportState;
  start: (key: string) => void;
}

// Counted per value, over everything the key could have refused.
function unreadableIn(journal: ExportedJournal): number {
  const entries = journal.entries.flatMap((entry) => [
    entry.title,
    entry.icon,
    entry.content,
    ...entry.pictures.flatMap((picture) => [picture.file, picture.caption]),
  ]);
  const people = journal.people.flatMap(({ facts, ...person }) => [
    ...Object.values(person),
    ...facts,
  ]);

  return [...entries, ...people].filter((value) => value === null).length;
}

export function useJournalExport(): JournalExport {
  const [state, setState] = useState<ExportState>({ status: "idle" });
  const running = useRef<AbortController>(null);

  useEffect(() => () => running.current?.abort(), []);

  const start = useCallback((key: string) => {
    const controller = new AbortController();
    const { signal } = controller;
    running.current?.abort();
    running.current = controller;
    setState({ status: "working", entries: 0 });

    async function run() {
      const file = archiveFile();
      const onEntry = (entries: number) => setState({ status: "working", entries });
      const entries = await gatherEntries({ key, file, signal, onEntry });
      const people = await gatherPeople(key, signal);
      signal.throwIfAborted();

      const journal = { entries, people };
      // No zone named is this browser's own.
      saveFile(file.finish(journal, new Date()), `journal-${momentFor("").date}.zip`);
      setState({
        status: "done",
        entries: entries.length,
        people: people.length,
        unreadable: unreadableIn(journal),
      });
    }

    run().catch(() => {
      if (!signal.aborted) {
        setState({ status: "failed" });
      }
    });
  }, []);

  return { state, start };
}
