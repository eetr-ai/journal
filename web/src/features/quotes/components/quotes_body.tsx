"use client";

import { useMemo, useState } from "react";
import { OverlayBody } from "@/components/overlay_dialog";
import AuthorStrip from "./author_strip";
import Choice from "./choice";
import QuoteRow from "./quote_row";
import { authorKey, authors, collect, ordered, type Order, type Resonance } from "../collect";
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

type Kind = "all" | "quote" | "lyrics";

interface Filters {
  kind: Kind;
  author: string | null;
}

function picked(resonances: Resonance[], filters: Filters): Resonance[] {
  return resonances.filter(
    (resonance) =>
      (filters.kind === "all" || resonance.card.name === filters.kind) &&
      (filters.author === null || authorKey(resonance.card.by) === filters.author),
  );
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
          {format(t.unreadable, { count: String(state.unreadable) })}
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
  const [filters, setFilters] = useState<Filters>({ kind: "all", author: null });
  const all = useMemo(() => collect(state.found), [state.found]);
  const shown = useMemo(() => ordered(picked(all, filters), order), [all, filters, order]);

  return (
    <OverlayBody>
      <div className="flex flex-col gap-5">
        <Summary all={all} locale={options.locale} state={state} t={t} />
        {all.length > 0 && (
          <>
            <AuthorStrip
              authors={authors(all)}
              labels={t.quotes}
              onPick={(author) => setFilters({ ...filters, author })}
              picked={filters.author}
            />
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Choice
                label={t.quotes.order.label}
                onChange={setOrder}
                options={(["recent", "often", "author"] as const).map((value) => ({
                  value,
                  label: t.quotes.order[value],
                }))}
                value={order}
              />
              <Choice
                label={t.quotes.kinds.label}
                onChange={(kind) => setFilters({ ...filters, kind })}
                options={(["all", "quote", "lyrics"] as const).map((value) => ({
                  value,
                  label: t.quotes.kinds[value],
                }))}
                value={filters.kind}
              />
            </div>
          </>
        )}
        {state.status === "done" && all.length === 0 && (
          <p className="text-sm text-muted">{t.quotes.none}</p>
        )}
        <ul className="flex flex-col gap-6">
          {shown.map((resonance) => (
            <QuoteRow key={resonance.key} locale={options.locale} resonance={resonance} t={t} />
          ))}
        </ul>
      </div>
    </OverlayBody>
  );
}
