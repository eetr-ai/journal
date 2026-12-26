"use client";

import { useState } from "react";

import { BookmarkSimpleIcon } from "@phosphor-icons/react";
import DayCards, { DAY_CARD, DAY_CARD_BODY, DAY_CARD_TITLE, DayLead } from "@/components/day_cards";
import JournalBar from "./journal_bar";
import { useEntries } from "../entries_state";
import { useShowEntry } from "../use_show_entry";
import { shortDayIn } from "../days";
import { isDraft, type Entry } from "../types";
import type { Dictionary } from "@/i18n/en";
import type { Locale } from "@/i18n/config";

const ICON_SIZE = 12;

export interface EntryListOptions {
  t: Dictionary;
  locale: Locale;
  /** Whose vault holds the key — the search sends it with the question. */
  subject: string;
}

/**
 * The journal in the drawer.
 *
 * Rows are buttons rather than links: every entry is already in the browser, so
 * moving between them is a dispatch and a pushState, not a round trip. The URL
 * still changes — see use_entry_url — so one of these can be shared or reloaded.
 */
export default function EntryList(options: EntryListOptions) {
  const { state } = useEntries();
  const show = useShowEntry();
  const [keptOnly, setKeptOnly] = useState(false);
  const showing = state.showing ?? state.entries.find((e) => e.date === state.today)?.id;
  // A page nobody has written on is not a day in the journal yet.
  const written = state.entries.filter((entry) => !isDraft(entry));
  const shown = keptOnly ? written.filter((entry) => entry.bookmarked) : written;

  if (shown.length === 0) {
    return (
      <Section bar={options} keptOnly={keptOnly} onFilter={setKeptOnly}>
        <p className="px-2 py-2 text-xs text-muted">
          {keptOnly ? options.t.entries.keptNone : options.t.entries.none}
        </p>
      </Section>
    );
  }

  return (
    <Section bar={options} keptOnly={keptOnly} onFilter={setKeptOnly}>
      <DayCards
        className="min-h-0 flex-1 overflow-y-auto px-2 pb-2 max-md:flex-none max-md:overflow-visible max-md:px-3 max-md:pb-[max(1rem,env(safe-area-inset-bottom))]"
        dateOf={(entry) => entry.date}
        items={shown}
        locale={options.locale}
        today={state.today}
      >
        {(entry) => (
          <Row
            current={entry.id === showing}
            entry={entry}
            label={options.t.entries.open}
            locale={options.locale}
            onShow={() => show(entry)}
            icon={state.opened[entry.id]?.icon ?? ""}
            title={state.opened[entry.id]?.title || options.t.entries.untitled}
          />
        )}
      </DayCards>
    </Section>
  );
}

interface SectionOptions {
  bar: EntryListOptions;
  keptOnly: boolean;
  onFilter: (only: boolean) => void;
  children: React.ReactNode;
}

function Section(options: SectionOptions) {
  return (
    <section
      className={`flex min-h-0 min-w-0 flex-1 flex-col max-md:overflow-y-auto max-md:overscroll-contain `}
    >
      <JournalBar
        keptOnly={options.keptOnly}
        locale={options.bar.locale}
        onFilter={options.onFilter}
        subject={options.bar.subject}
        t={options.bar.t}
      />
      {options.children}
    </section>
  );
}

interface RowOptions {
  entry: Entry;
  icon: string;
  title: string;
  label: string;
  locale: Locale;
  current: boolean;
  onShow: () => void;
}

function Row(options: RowOptions) {
  return (
    <button
      aria-current={options.current ? "true" : undefined}
      aria-label={options.label}
      className={DAY_CARD}
      onClick={options.onShow}
      type="button"
    >
      <DayLead date={options.entry.date} locale={options.locale} />
      <span className={DAY_CARD_BODY}>
        <span className="flex items-center gap-1 max-md:gap-2">
          {options.entry.bookmarked && (
            <span className="shrink-0 text-highlight max-md:order-last">
              <BookmarkSimpleIcon className="max-md:size-4" size={ICON_SIZE} weight="fill" />
            </span>
          )}
          <span className={`${DAY_CARD_TITLE} max-md:flex-1`}>
            {[options.icon, options.title].filter(Boolean).join(" ")}
          </span>
        </span>
        <span className="block text-xs text-muted max-md:hidden">
          {shortDayIn(options.entry.date, options.locale)}
        </span>
      </span>
    </button>
  );
}
