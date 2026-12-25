"use client";

import { DownloadSimpleIcon } from "@phosphor-icons/react";
import TransferButton from "./transfer_button";
import { useJournalExport, type ExportState } from "../use_journal_export";
import { format } from "@/i18n/format";
import type { TransferDictionary } from "@/i18n/en_transfer";

const ICON_SIZE = 16;

export interface ExportCardOptions {
  /** Null until this browser has the key back out of the vault. */
  agentKey: string | null;
  t: TransferDictionary;
}

function said(state: ExportState, t: TransferDictionary): string {
  switch (state.status) {
    case "working":
      return format(t.exporting, { count: String(state.entries) });
    case "done":
      return format(t.exported, { entries: String(state.entries), people: String(state.people) });
    case "failed":
      return t.exportFailed;
    default:
      return "";
  }
}

/** The whole journal, out as one file. */
export default function ExportCard(options: ExportCardOptions) {
  const { agentKey, t } = options;
  const { state, start } = useJournalExport();
  const unreadable = state.status === "done" ? state.unreadable : 0;

  return (
    <div className="flex flex-col items-start gap-3">
      <h3 className="text-sm font-medium">{t.exportTitle}</h3>
      <p className="text-xs text-muted">{t.exportHint}</p>
      <TransferButton
        disabled={!agentKey || state.status === "working"}
        icon={<DownloadSimpleIcon size={ICON_SIZE} />}
        onClick={() => agentKey && start(agentKey)}
      >
        {t.export}
      </TransferButton>
      <p
        aria-live="polite"
        className={`text-xs ${state.status === "failed" ? "text-accent" : "text-muted"}`}
      >
        {said(state, t)}
      </p>
      {unreadable > 0 && (
        <p className="text-xs text-accent">{format(t.unreadable, { count: String(unreadable) })}</p>
      )}
    </div>
  );
}
