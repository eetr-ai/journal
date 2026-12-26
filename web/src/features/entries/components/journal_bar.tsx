"use client";

import { useState } from "react";
import { BookmarkSimpleIcon, CalendarBlankIcon, NotebookIcon } from "@phosphor-icons/react";
import DayPicker from "./day_picker";
import type { Dictionary } from "@/i18n/en";
import type { Locale } from "@/i18n/config";

const ICON_SIZE = 16;

export interface JournalBarOptions {
  t: Dictionary;
  locale: Locale;
  subject: string;
  keptOnly: boolean;
  onFilter: (only: boolean) => void;
}

/**
 * The journal's heading, the calendar and the bookmark filter.
 *
 * The calendar starts open: a journal is found again by its days. On a phone it
 * starts as this week, and the same control brings out the month. Which of the
 * two a reader is on is left to the breakpoint, so each has its own flag.
 */
export default function JournalBar(options: JournalBarOptions) {
  const [inColumn, setInColumn] = useState(true);
  const [wholeMonth, setWholeMonth] = useState(false);

  return (
    <>
      {/* On a phone the tab above already says which list this is, and only the
          controls are left, on that same line. */}
      <header className="flex items-center gap-1 px-4 py-3 max-md:absolute max-md:top-0 max-md:right-0 max-md:h-14 max-md:px-3 max-md:py-0">
        <span className="shrink-0 text-muted max-md:hidden">
          <NotebookIcon size={ICON_SIZE} weight="fill" />
        </span>
        <h2 className="min-w-0 flex-1 truncate text-sm font-semibold max-md:sr-only">
          {options.t.shell.entries}
        </h2>
        <span className="contents max-md:hidden">
          <CalendarAction on={inColumn} onPress={() => setInColumn(!inColumn)} t={options.t} />
        </span>
        <span className="contents md:hidden">
          <CalendarAction
            on={wholeMonth}
            onPress={() => setWholeMonth(!wholeMonth)}
            t={options.t}
          />
        </span>
        <Action
          label={options.keptOnly ? options.t.entries.allEntries : options.t.entries.onlyKept}
          on={options.keptOnly}
          onPress={() => options.onFilter(!options.keptOnly)}
        >
          <BookmarkSimpleIcon size={ICON_SIZE} weight={options.keptOnly ? "fill" : "regular"} />
        </Action>
      </header>
      <DayPicker
        inColumn={inColumn}
        locale={options.locale}
        t={options.t}
        wholeMonth={wholeMonth}
      />
    </>
  );
}

interface CalendarActionOptions {
  t: Dictionary;
  on: boolean;
  onPress: () => void;
}

function CalendarAction(options: CalendarActionOptions) {
  const t = options.t.entries.days;

  return (
    <Action label={options.on ? t.close : t.open} on={options.on} onPress={options.onPress}>
      <CalendarBlankIcon size={ICON_SIZE} />
    </Action>
  );
}

interface ActionOptions {
  label: string;
  on: boolean;
  onPress: () => void;
  children: React.ReactNode;
}

function Action(options: ActionOptions) {
  return (
    <button
      aria-expanded={options.on}
      aria-label={options.label}
      className={`tap-target shrink-0 rounded p-1 hover:bg-surface-muted hover:text-foreground ${
        options.on ? "bg-surface-muted text-foreground" : "text-muted"
      }`}
      onClick={options.onPress}
      title={options.label}
      type="button"
    >
      {options.children}
    </button>
  );
}
