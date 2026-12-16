"use client";

import { useCallback, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ExportIcon, FileDocIcon, PrinterIcon, SpinnerGapIcon } from "@phosphor-icons/react";
import MenuRow from "@/features/shell/components/menu_row";
import { useDismiss } from "@/components/use_dismiss";
import type { ExportStatus } from "../use_export";
import type { ExportDictionary } from "@/i18n/en_export";

const ICON_SIZE = 16;
const ROW_ICON_SIZE = 15;

export interface ExportMenuOptions {
  labels: ExportDictionary;
  /** Where in the panel's top bar it goes; nothing is drawn without one. */
  slot: HTMLElement | null;
  status: ExportStatus;
  onPrint: () => void;
  onDocx: () => void;
}

/** The entry's way out of the journal: printed, or as a Word file. */
export default function ExportMenu(options: ExportMenuOptions) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(box, open, close);

  if (!options.slot) {
    return null;
  }

  const working = options.status === "working" || options.status === "waiting";
  const busyLabel = options.status === "waiting" ? options.labels.waiting : options.labels.working;
  const pick = (act: () => void) => () => {
    setOpen(false);
    act();
  };

  return createPortal(
    <div className="relative shrink-0" ref={box}>
      <button
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={working ? busyLabel : options.labels.open}
        className="tap-target rounded p-1 text-muted hover:bg-surface-muted hover:text-foreground"
        disabled={working}
        onClick={() => setOpen(!open)}
        title={working ? busyLabel : options.labels.open}
        type="button"
      >
        {working ? (
          <SpinnerGapIcon className="animate-spin" size={ICON_SIZE} />
        ) : (
          <ExportIcon size={ICON_SIZE} />
        )}
      </button>
      {open && (
        <div
          className="absolute right-0 top-full z-20 mt-1 w-60 rounded-md border border-border bg-surface p-1 shadow-lg"
          role="menu"
        >
          <MenuRow icon={<PrinterIcon size={ROW_ICON_SIZE} />} onClick={pick(options.onPrint)}>
            {options.labels.print}
          </MenuRow>
          <MenuRow icon={<FileDocIcon size={ROW_ICON_SIZE} />} onClick={pick(options.onDocx)}>
            {options.labels.docx}
          </MenuRow>
        </div>
      )}
    </div>,
    options.slot,
  );
}
