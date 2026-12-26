"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { BackupTooLarge, openBackup, type Backup } from "./backup_file";
import { importEntries, NO_TALLY, type Tally } from "./import_run";
import { shapeOf } from "./shape";
import { readStoic, type Kind, type Reading } from "./stoic";

/**
 * Bringing a stoic. backup in: read in this browser and shown first, and only
 * then saved. Leaving the page stops it between two entries, and picking the
 * same file again carries on.
 */

/** A backup that has been read and not yet brought in. */
export interface Found {
  backup: Backup;
  reading: Reading;
  /** Field names and types only. */
  shape: string;
}

export type ImportState =
  | { status: "idle" }
  | { status: "opening" }
  | { status: "unreadable" }
  | { status: "tooLarge" }
  | { status: "found"; found: Found }
  | { status: "working"; tally: Tally; total: number }
  | { status: "done"; tally: Tally }
  /** Stopped early: nothing was getting through. */
  | { status: "stopped"; tally: Tally };

export interface ImportAs {
  subject: string;
  key: string;
  untitled: Record<Kind, string>;
}

export interface StoicImport {
  state: ImportState;
  open: (file: File, zone: string) => void;
  start: (found: Found, as: ImportAs) => void;
  reset: () => void;
}

async function read(file: File, zone: string): Promise<ImportState> {
  try {
    const backup = await openBackup(file);
    const found = { backup, reading: readStoic(backup, zone), shape: shapeOf(backup) };

    return { status: "found", found };
  } catch (error) {
    return { status: error instanceof BackupTooLarge ? "tooLarge" : "unreadable" };
  }
}

export function useStoicImport(): StoicImport {
  const [state, setState] = useState<ImportState>({ status: "idle" });
  const running = useRef<AbortController>(null);
  const router = useRouter();

  useEffect(() => () => running.current?.abort(), []);

  const open = useCallback((file: File, zone: string) => {
    setState({ status: "opening" });
    void read(file, zone).then(setState);
  }, []);

  const start = useCallback(
    (found: Found, as: ImportAs) => {
      const controller = new AbortController();
      const { signal } = controller;
      const { entries } = found.reading;
      let latest = NO_TALLY;
      running.current = controller;
      setState({ status: "working", tally: latest, total: entries.length });

      function onProgress(tally: Tally) {
        latest = tally;

        if (!signal.aborted) {
          setState({ status: "working", tally, total: entries.length });
        }
      }

      importEntries({ entries, backup: found.backup, ...as, signal, onProgress })
        .then((tally) => setState({ status: "done", tally }))
        .catch(() => {
          if (!signal.aborted) {
            setState({ status: "stopped", tally: latest });
          }
        })
        // Drops the pages already fetched, so the journal the reader goes back to
        // has what arrived. The one drawn behind this page stays as it was.
        .finally(() => router.refresh());
    },
    [router],
  );

  const reset = useCallback(() => setState({ status: "idle" }), []);

  return { state, open, start, reset };
}
