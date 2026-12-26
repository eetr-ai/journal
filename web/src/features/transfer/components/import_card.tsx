"use client";

import { useRef } from "react";
import { UploadSimpleIcon } from "@phosphor-icons/react";
import FoundBackup from "./found_backup";
import ImportOutcome from "./import_outcome";
import TransferButton from "./transfer_button";
import { useStoicImport, type StoicImport } from "../use_stoic_import";
import { format } from "@/i18n/format";
import type { Locale } from "@/i18n/config";
import type { TransferDictionary } from "@/i18n/en_transfer";

const ICON_SIZE = 16;

export interface ImportCardOptions {
  subject: string;
  agentKey: string | null;
  /** The reader's zone, for entries that name an instant and no zone. */
  timezone: string;
  locale: Locale;
  t: TransferDictionary;
}

interface PickOptions extends ImportCardOptions {
  importing: StoicImport;
}

function Pick(options: PickOptions) {
  const { importing, t } = options;
  const input = useRef<HTMLInputElement>(null);

  function pick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Emptied so that picking the same file again is still a change.
    event.target.value = "";

    if (file) {
      importing.open(file, options.timezone);
    }
  }

  return (
    <>
      <input
        accept=".zip,application/zip"
        aria-label={t.choose}
        className="hidden"
        onChange={pick}
        ref={input}
        type="file"
      />
      <TransferButton
        disabled={importing.state.status === "opening"}
        icon={<UploadSimpleIcon size={ICON_SIZE} />}
        onClick={() => input.current?.click()}
      >
        {t.choose}
      </TransferButton>
      <p aria-live="polite" className="text-xs text-muted">
        {importing.state.status === "opening" && t.opening}
        {importing.state.status === "unreadable" && t.notABackup}
        {importing.state.status === "tooLarge" && t.tooLarge}
      </p>
    </>
  );
}

function Step(options: PickOptions) {
  const { importing, agentKey, subject, t } = options;
  const { state } = importing;

  switch (state.status) {
    case "found":
      return (
        <FoundBackup
          found={state.found}
          locale={options.locale}
          onCancel={importing.reset}
          onStart={() =>
            agentKey &&
            importing.start(state.found, { subject, key: agentKey, untitled: t.untitled })
          }
          ready={agentKey !== null}
          t={t}
        />
      );
    case "working":
      return (
        <p aria-live="polite" className="text-sm">
          {format(t.working, { read: String(state.tally.read), total: String(state.total) })}
        </p>
      );
    case "done":
    case "stopped":
      return (
        <ImportOutcome locale={options.locale} onAgain={importing.reset} state={state} t={t} />
      );
    default:
      return <Pick {...options} />;
  }
}

/** A stoic. backup, in: picked, looked at, and only then saved. */
export default function ImportCard(options: ImportCardOptions) {
  const importing = useStoicImport();

  return (
    <div className="flex min-w-0 flex-col items-start gap-3">
      <h3 className="text-sm font-medium">{options.t.importTitle}</h3>
      <p className="text-xs text-muted">{options.t.importHint}</p>
      <Step {...options} importing={importing} />
    </div>
  );
}
