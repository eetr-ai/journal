"use client";

import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import Choice from "./choice";
import type { Order } from "../collect";
import { isFiltered, NO_FILTERS, type Filters } from "../filters";
import type { QuotesDictionary } from "@/i18n/en_quotes";

export interface QuotesControlsOptions {
  filters: Filters;
  onFilters: (filters: Filters) => void;
  order: Order;
  onOrder: (order: Order) => void;
  labels: QuotesDictionary;
}

const ICON_SIZE = 16;

/** Finding something on the page: words to look for, an order, a kind. */
export default function QuotesControls(options: QuotesControlsOptions) {
  const { filters, labels: t } = options;

  return (
    <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center">
      <label className="flex min-w-0 items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 focus-within:border-brand md:w-80">
        <MagnifyingGlassIcon aria-hidden className="shrink-0 text-muted" size={ICON_SIZE} />
        <input
          aria-label={t.search}
          className="min-w-0 flex-1 bg-transparent text-base outline-none md:text-sm placeholder:text-muted"
          onChange={(event) => options.onFilters({ ...filters, query: event.target.value })}
          placeholder={t.search}
          type="search"
          value={filters.query}
        />
      </label>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Choice
          label={t.order.label}
          onChange={options.onOrder}
          options={(["recent", "often", "author"] as const).map((value) => ({
            value,
            label: t.order[value],
          }))}
          value={options.order}
        />
        <Choice
          label={t.kinds.label}
          onChange={(kind) => options.onFilters({ ...filters, kind })}
          options={(["all", "quote", "lyrics"] as const).map((value) => ({
            value,
            label: t.kinds[value],
          }))}
          value={filters.kind}
        />
        {isFiltered(filters) && (
          <button
            className="text-xs text-brand-strong underline-offset-2 hover:underline"
            onClick={() => options.onFilters(NO_FILTERS)}
            type="button"
          >
            {t.clear}
          </button>
        )}
      </div>
    </div>
  );
}
