"use client";

import TransferButton from "./transfer_button";
import type { Found } from "../use_stoic_import";
import { fullDayIn } from "@/features/entries/days";
import { format } from "@/i18n/format";
import type { Locale } from "@/i18n/config";
import type { TransferDictionary } from "@/i18n/en_transfer";

const SAMPLE = 3;

export interface FoundBackupOptions {
  found: Found;
  locale: Locale;
  t: TransferDictionary;
  ready: boolean;
  onStart: () => void;
  onCancel: () => void;
}

function Sample(options: Pick<FoundBackupOptions, "found" | "locale" | "t">) {
  const recent = options.found.reading.entries.slice(-SAMPLE).toReversed();

  return (
    <div className="w-full text-xs">
      <p className="mb-1 font-medium">{options.t.sample}</p>
      <ul className="flex flex-col gap-2">
        {recent.map((entry) => (
          <li className="rounded-md bg-surface-muted p-2" key={entry.source}>
            <p className="text-muted">{fullDayIn(entry.date, options.locale)}</p>
            <p className="font-medium">{entry.title || options.t.untitled[entry.kind]}</p>
            <p className="line-clamp-3 whitespace-pre-line break-words">{entry.content}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function summary(options: FoundBackupOptions): string {
  const { entries } = options.found.reading;
  const { t, locale } = options;

  if (entries.length === 0) {
    return t.nothing;
  }

  // By day rather than by place: entries are in order of the instant.
  const days = entries.map((entry) => entry.date).toSorted();
  const pictures = entries.reduce((ret, entry) => ret + entry.pictures.length, 0);

  return format(t.found, {
    count: String(entries.length),
    first: fullDayIn(days[0], locale),
    last: fullDayIn(days.at(-1) ?? "", locale),
    pictures: String(pictures),
  });
}

/** What was found in a backup, for the reader to look at before any is saved. */
export default function FoundBackup(options: FoundBackupOptions) {
  const { found, t } = options;
  const { entries, wordless } = found.reading;

  return (
    <div className="flex w-full flex-col items-start gap-3">
      <p className="text-sm">{summary(options)}</p>
      {wordless > 0 && (
        <p className="text-xs text-muted">{format(t.wordless, { count: String(wordless) })}</p>
      )}
      {entries.length > 0 && <Sample found={found} locale={options.locale} t={t} />}
      <details className="w-full text-xs" open={entries.length === 0}>
        <summary className="cursor-pointer text-muted">{t.shape}</summary>
        <pre className="mt-2 max-h-60 select-all overflow-auto rounded-md bg-surface-muted p-2">
          {found.shape}
        </pre>
      </details>
      <div className="flex flex-wrap gap-2">
        {entries.length > 0 && (
          <TransferButton disabled={!options.ready} onClick={options.onStart}>
            {format(t.start, { count: String(entries.length) })}
          </TransferButton>
        )}
        <TransferButton onClick={options.onCancel}>{t.cancel}</TransferButton>
      </div>
    </div>
  );
}
