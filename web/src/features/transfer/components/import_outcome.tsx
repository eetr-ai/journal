"use client";

import TransferButton from "./transfer_button";
import type { ImportState } from "../use_stoic_import";
import { fullDayIn } from "@/features/entries/days";
import { format } from "@/i18n/format";
import type { Locale } from "@/i18n/config";
import type { TransferDictionary } from "@/i18n/en_transfer";

export interface ImportOutcomeOptions {
  state: Extract<ImportState, { status: "done" | "stopped" }>;
  locale: Locale;
  t: TransferDictionary;
  onAgain: () => void;
}

/** How an import went, and which days to look at when some of it did not. */
export default function ImportOutcome(options: ImportOutcomeOptions) {
  const { t, locale } = options;
  const { tally, status } = options.state;
  const days = [...new Set(tally.failed)].map((day) => fullDayIn(day, locale));

  return (
    <div className="flex flex-col items-start gap-3">
      <p aria-live="polite" className={`text-sm ${status === "stopped" ? "text-accent" : ""}`}>
        {format(status === "stopped" ? t.stopped : t.done, {
          added: String(tally.added),
          already: String(tally.already),
        })}
      </p>
      {days.length > 0 && (
        <p className="text-xs text-accent">{format(t.failed, { days: days.join(" · ") })}</p>
      )}
      {tally.picturesLost > 0 && (
        <p className="text-xs text-accent">
          {format(t.picturesLost, { count: String(tally.picturesLost) })}
        </p>
      )}
      <TransferButton onClick={options.onAgain}>{t.again}</TransferButton>
    </div>
  );
}
