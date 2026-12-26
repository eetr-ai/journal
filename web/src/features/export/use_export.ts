"use client";

import { useCallback, useState } from "react";
import type { EntryDocument } from "./docx";
import { saveFile } from "./save_file";

/**
 * Taking the entry on screen out of the journal, as a printout or a Word file.
 *
 * The Word builder is loaded on the first export rather than with the page:
 * most visits never export, and it is the heaviest thing this slice brings.
 * The file is named by its day alone, so a folder of them says when somebody
 * wrote and nothing about what.
 */

/** `waiting` is the entry's, not the export's: its pictures are not open yet. */
export type ExportStatus = "idle" | "waiting" | "working" | "failed";

export interface EntryExport {
  status: ExportStatus;
  /** True while the printable copy is in the page. */
  printing: boolean;
  print: () => void;
  printed: () => void;
  downloadDocx: (entry: EntryDocument, date: string) => Promise<void>;
}

export function useExport(): EntryExport {
  const [status, setStatus] = useState<ExportStatus>("idle");
  const [printing, setPrinting] = useState(false);

  const downloadDocx = useCallback(async (entry: EntryDocument, date: string) => {
    setStatus("working");

    try {
      const { entryDocx } = await import("./docx");
      saveFile(await entryDocx(entry), `journal-${date}.docx`);
      setStatus("idle");
    } catch {
      setStatus("failed");
    }
  }, []);

  return {
    status,
    printing,
    print: useCallback(() => setPrinting(true), []),
    printed: useCallback(() => setPrinting(false), []),
    downloadDocx,
  };
}
