"use client";

import { PlusIcon, XIcon } from "@phosphor-icons/react";
import DatePicker from "@/components/date_picker";
import { OCCASION_ICONS } from "../date_icons";
import {
  DATE_TYPES,
  MAX_DATES,
  dateProblem,
  isDateType,
  type DateIssueCode,
  type PersonDate,
} from "../dates";
import type { PersonIssueCode } from "../rules";
import type { Dictionary } from "@/i18n/en";
import type { Locale } from "@/i18n/config";

const ID = "person-dates";
const ICON_SIZE = 16;
const INPUT =
  "rounded-lg border border-border bg-surface px-3 py-2 text-base outline-none focus:border-brand focus:ring-2 focus:ring-brand/30 md:text-sm aria-[invalid]:border-accent";

export interface DatesFieldOptions {
  value: PersonDate[];
  onChange: (value: PersonDate[]) => void;
  /** Set once a save was refused; which rows are wrong is worked out here. */
  issue?: PersonIssueCode;
  locale: Locale;
  t: Dictionary;
}

function issueText(code: DateIssueCode, row: PersonDate, t: Dictionary): string {
  if (code === "badDate" && row.date === "") {
    return t.people.dates.needsDate;
  }

  return code === "required" ? t.people.dates.needsLabel : t.validation[code];
}

/** The other days that matter about someone, a row each, added and taken out in place. */
export default function DatesField(options: DatesFieldOptions) {
  const t = options.t.people.dates;
  const rows = options.value;

  function change(at: number, next: PersonDate) {
    options.onChange(rows.map((row, index) => (index === at ? next : row)));
  }

  return (
    <fieldset aria-describedby={`${ID}-hint`} className="flex flex-col gap-2">
      <legend className="mb-1.5 text-sm font-medium">{t.title}</legend>
      {rows.length > 0 && (
        <ul className="flex flex-col gap-3">
          {rows.map((row, at) => (
            <DateRow
              at={at}
              issue={options.issue ? (dateProblem(row) ?? undefined) : undefined}
              key={at}
              locale={options.locale}
              onChange={(next) => change(at, next)}
              onRemove={() => options.onChange(rows.filter((_, index) => index !== at))}
              row={row}
              t={options.t}
            />
          ))}
        </ul>
      )}
      {rows.length < MAX_DATES && (
        <button
          className="flex items-center gap-1.5 self-start rounded-md px-2 py-1 text-sm text-brand hover:bg-surface-muted"
          onClick={() => options.onChange([...rows, { type: "anniversary", date: "", label: "" }])}
          type="button"
        >
          <PlusIcon size={ICON_SIZE} weight="bold" />
          {t.add}
        </button>
      )}
      <p className="text-xs text-muted" id={`${ID}-hint`}>
        {t.hint}
      </p>
    </fieldset>
  );
}

interface DateRowOptions {
  row: PersonDate;
  at: number;
  issue?: DateIssueCode;
  onChange: (next: PersonDate) => void;
  onRemove: () => void;
  locale: Locale;
  t: Dictionary;
}

// What kind of day it is, and the way to take it out.
function DateRowHead(options: DateRowOptions) {
  const t = options.t.people.dates;
  const { row } = options;
  const Glyph = OCCASION_ICONS[row.type];

  return (
    <div className="flex items-center gap-2">
      <Glyph aria-hidden className="shrink-0 text-brand" size={ICON_SIZE} />
      <select
        aria-label={t.type}
        className={`${INPUT} min-w-0 flex-1`}
        id={`${ID}-${options.at}-type`}
        onChange={(event) =>
          isDateType(event.target.value) && options.onChange({ ...row, type: event.target.value })
        }
        value={row.type}
      >
        {DATE_TYPES.map((type) => (
          <option key={type} value={type}>
            {t.types[type]}
          </option>
        ))}
      </select>
      <button
        aria-label={t.remove}
        className="shrink-0 rounded-md p-1.5 text-muted hover:bg-surface-muted hover:text-foreground"
        onClick={options.onRemove}
        title={t.remove}
        type="button"
      >
        <XIcon size={ICON_SIZE} />
      </button>
    </div>
  );
}

function DateRow(options: DateRowOptions) {
  const t = options.t.people.dates;
  const { row } = options;
  const id = `${ID}-${options.at}`;
  const invalid = options.issue ? true : undefined;

  return (
    <li className="flex flex-col gap-1.5 rounded-lg border border-border p-3">
      <DateRowHead {...options} />
      <div className="grid gap-2 sm:grid-cols-2">
        <DatePicker
          allowNoYear
          describedBy={invalid && `${id}-error`}
          id={`${id}-date`}
          invalid={invalid}
          labels={options.t.datePicker}
          locale={options.locale}
          onChange={(date) => options.onChange({ ...row, date })}
          value={row.date}
        />
        <input
          aria-describedby={invalid && `${id}-error`}
          aria-invalid={invalid}
          aria-label={t.label}
          className={INPUT}
          id={`${id}-label`}
          onChange={(event) => options.onChange({ ...row, label: event.target.value })}
          placeholder={row.type === "other" ? t.labelNeeded : t.labelOptional}
          type="text"
          value={row.label}
        />
      </div>
      {options.issue && (
        <p className="text-xs text-accent" id={`${id}-error`}>
          {issueText(options.issue, row, options.t)}
        </p>
      )}
    </li>
  );
}
