"use client";

import { useMemo, useState } from "react";
import { OverlayBody } from "@/components/overlay_dialog";
import AskThemes from "./ask_themes";
import Clouds from "./clouds";
import QuoteRow from "./quote_row";
import QuotesControls from "./quotes_controls";
import { collect, ordered, type Order, type Resonance } from "../collect";
import { NO_FILTERS, picked, type Filters } from "../filters";
import { useQuoteCollection } from "../use_quote_collection";
import type { QuotesUiState } from "../quotes_state";
import { fullDayIn } from "@/features/entries/days";
import { format } from "@/i18n/format";
import type { Dictionary } from "@/i18n/en";
import type { Locale } from "@/i18n/config";

export interface QuotesBodyOptions {
  subject: string;
  locale: Locale;
  t: Dictionary;
}

function counted(count: number, one: string, many: string): string {
  return count === 1 ? one : format(many, { count: String(count) });
}

// The first day anything shown was kept: how far back what resonates goes.
function firstKept(all: Resonance[]): string {
  return all.reduce((ret, resonance) => {
    const oldest = resonance.uses.at(-1)?.date ?? "";

    return ret === "" || oldest < ret ? oldest : ret;
  }, "");
}

interface SummaryOptions {
  state: QuotesUiState;
  all: Resonance[];
  t: Dictionary;
  locale: Locale;
}

function Summary(options: SummaryOptions) {
  const { state, all } = options;
  const t = options.t.quotes;
  const quotes = all.filter((resonance) => resonance.card.name === "quote").length;
  const first = firstKept(all);
  const parts = [
    counted(quotes, t.quoteOne, t.quoteMany),
    counted(all.length - quotes, t.songOne, t.songMany),
    ...(first ? [format(t.since, { day: fullDayIn(first, options.locale) })] : []),
  ];

  return (
    <div className="flex flex-col gap-1 text-sm">
      {all.length > 0 && <p className="font-medium">{parts.join(" · ")}</p>}
      {state.status === "reading" && (
        <p aria-live="polite" className="text-xs text-muted">
          {state.read === 0 ? t.opening : format(t.reading, { count: String(state.read) })}
        </p>
      )}
      {state.status === "failed" && <p className="text-xs text-accent">{t.failed}</p>}
      {state.unreadable > 0 && (
        <p className="text-xs text-accent">
          {counted(state.unreadable, t.unreadableOne, t.unreadable)}
        </p>
      )}
    </div>
  );
}

/**
 * The page itself. What is shown grows as the journal is read, newest pages
 * first, so the recent ones are there before the reading is done.
 */
export default function QuotesBody(options: QuotesBodyOptions) {
  const t = options.t;
  const state = useQuoteCollection(options.subject);
  const [order, setOrder] = useState<Order>("recent");
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const all = useMemo(() => collect(state.found), [state.found]);
  const shown = useMemo(() => ordered(picked(all, filters), order), [all, filters, order]);

  return (
    <OverlayBody>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <Summary all={all} locale={options.locale} state={state} t={t} />
          {all.length > 1 && <AskThemes label={t.quotes.askThemes} locale={options.locale} />}
        </div>
        {all.length > 0 && (
          <>
            <Clouds
              all={all}
              author={filters.author}
              card={filters.card}
              labels={t.quotes}
              onAuthor={(author) => setFilters({ ...filters, author })}
              onCard={(card) => setFilters({ ...filters, card })}
            />
            <QuotesControls
              filters={filters}
              labels={t.quotes}
              onFilters={setFilters}
              onOrder={setOrder}
              order={order}
            />
          </>
        )}
        {state.status === "done" && all.length === 0 && (
          <p className="text-sm text-muted">{t.quotes.none}</p>
        )}
        {all.length > 0 && shown.length === 0 && (
          <p className="text-sm text-muted">{t.quotes.noMatch}</p>
        )}
        {/* Columns rather than rows: cards are as tall as their words, and a
            grid of rows would leave every short one beside a gap. */}
        <ul className="columns-1 gap-5 md:columns-2 xl:columns-3">
          {shown.map((resonance) => (
            <QuoteRow key={resonance.key} locale={options.locale} resonance={resonance} t={t} />
          ))}
        </ul>
      </div>
    </OverlayBody>
  );
}
