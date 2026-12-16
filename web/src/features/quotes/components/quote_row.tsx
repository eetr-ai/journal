"use client";

import Link from "next/link";
import LyricsWidget from "@/features/widgets/components/lyrics_widget";
import QuoteWidget from "@/features/widgets/components/quote_widget";
import { shortDayIn, fullDayIn } from "@/features/entries/days";
import { useViewHref } from "@/features/shell/use_view_href";
import { format } from "@/i18n/format";
import type { Resonance } from "../collect";
import type { Dictionary } from "@/i18n/en";
import type { Locale } from "@/i18n/config";

const YEAR_CHARS = 4;

export interface QuoteRowOptions {
  resonance: Resonance;
  locale: Locale;
  t: Dictionary;
}

/** One kept card, drawn as the entry draws it, with every day it was kept on. */
export default function QuoteRow(options: QuoteRowOptions) {
  const { resonance, locale, t } = options;
  const href = useViewHref();
  const count = resonance.uses.length;

  return (
    <li className="mb-5 flex break-inside-avoid flex-col">
      {resonance.card.name === "quote" ? (
        <QuoteWidget place="entry" quote={resonance.card} t={t} />
      ) : (
        <LyricsWidget fit={false} lyrics={resonance.card} place="entry" t={t} />
      )}
      <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
        <span className="mr-1">
          {count === 1 ? t.quotes.keptOnce : format(t.quotes.keptMany, { count: String(count) })}
        </span>
        {resonance.uses.map((use) => (
          <Link
            aria-label={format(t.quotes.openEntry, { day: fullDayIn(use.date, locale) })}
            className="rounded-full border border-border px-2 py-0.5 hover:border-brand hover:text-foreground"
            href={href(`/${locale}`, { entry: use.entryId })}
            key={use.entryId}
            title={fullDayIn(use.date, locale)}
          >
            {shortDayIn(use.date, locale)} {use.date.slice(0, YEAR_CHARS)}
          </Link>
        ))}
      </div>
    </li>
  );
}
