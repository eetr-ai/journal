"use client";

import Link from "next/link";
import { CalendarHeartIcon } from "@phosphor-icons/react";
import { useChatSender } from "@/features/chat/chat_sender";
import { OCCASION_ICONS } from "@/features/people/date_icons";
import { dayOn, type Upcoming } from "@/features/people/upcoming";
import { useViewHref } from "@/features/shell/use_view_href";
import WidgetFrame, { WIDGET_BUTTON, WIDGET_PRIMARY } from "./widget_frame";
import { OWN_BIRTHDAY_ID } from "../use_upcoming_birthdays";
import { format } from "@/i18n/format";
import type { Dictionary } from "@/i18n/en";
import type { Locale } from "@/i18n/config";

const ICON_SIZE = 14;
const ROW_ICON_SIZE = 18;

export interface BirthdaysWidgetOptions {
  /** Soonest first, as many as the card should hold. */
  birthdays: Upcoming[];
  locale: Locale;
  t: Dictionary;
}

/**
 * Birthdays and other dates coming up as a card, each one a way to ask the
 * journal for help with it.
 */
export default function BirthdaysWidget(options: BirthdaysWidgetOptions) {
  const href = useViewHref();
  const t = options.t.widgets.birthdays;

  return (
    <WidgetFrame
      actions={
        <Link className={WIDGET_BUTTON} href={href(`/${options.locale}/people`)}>
          {t.everyone}
        </Link>
      }
      icon={
        <CalendarHeartIcon className="shrink-0 text-brand-strong" size={ICON_SIZE} weight="fill" />
      }
      label={<span className="font-semibold text-brand-strong">{t.label}</span>}
    >
      <ul className="flex flex-col divide-y divide-border">
        {options.birthdays.map((birthday) => (
          <BirthdayRow
            birthday={birthday}
            key={birthday.key}
            locale={options.locale}
            t={options.t}
          />
        ))}
      </ul>
    </WidgetFrame>
  );
}

function whenText(days: number, t: Dictionary["widgets"]["birthdays"]): string {
  if (days === 0) {
    return t.today;
  }

  return days === 1 ? t.tomorrow : format(t.inDays, { days: String(days) });
}

interface BirthdayRowOptions {
  birthday: Upcoming;
  locale: Locale;
  t: Dictionary;
}

// What the day is, beyond its icon: a birthday says the age it brings, any
// other day its label, or its kind, and how many years it marks.
function aboutText(upcoming: Upcoming, t: Dictionary): string {
  const { occasion, years } = upcoming;
  const card = t.widgets.birthdays;

  if (occasion.type === "birthday") {
    const age = String(years);

    return years === null
      ? ""
      : format(upcoming.id === OWN_BIRTHDAY_ID ? card.youTurn : card.turns, { age });
  }

  const what = occasion.label || t.people.dates.types[occasion.type];
  const span = years === 1 ? card.oneYear : format(card.years, { years: String(years) });

  return years === null ? what : `${what} · ${span}`;
}

interface TalkOptions {
  upcoming: Upcoming;
  t: Dictionary["widgets"]["birthdays"];
}

// The reader's own birthday has nobody to plan for.
function Talk(options: TalkOptions) {
  const { tap } = useChatSender();
  const { id, occasion, days, on } = options.upcoming;
  const widget = occasion.type === "birthday" ? "birthday" : "date";

  if (id === OWN_BIRTHDAY_ID) {
    return null;
  }

  return (
    <button
      className={`shrink-0 ${days === 0 ? WIDGET_PRIMARY : WIDGET_BUTTON}`}
      onClick={() => void tap({ widget, act: "talk", id, date: on })}
      type="button"
    >
      {occasion.type === "death" ? options.t.remember : options.t.talk}
    </button>
  );
}

// Today's are the ones that cannot wait, so they carry the highlight and the
// card's one primary button.
function BirthdayRow(options: BirthdayRowOptions) {
  const { person, occasion, days, on } = options.birthday;
  const t = options.t.widgets.birthdays;
  const today = days === 0;
  const Glyph = OCCASION_ICONS[occasion.type];
  const about = aboutText(options.birthday, options.t);

  return (
    <li className="flex items-center gap-3 py-2">
      <Glyph
        aria-hidden
        className={`shrink-0 ${today ? "text-highlight" : "text-muted"}`}
        size={ROW_ICON_SIZE}
        weight={today ? "fill" : "regular"}
      />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-1.5">
          {/* The name keeps its room; who they are gives way first. */}
          <span className="max-w-full shrink-0 truncate text-sm font-medium">{person.name}</span>
          {person.relation ? (
            <span className="min-w-0 truncate text-xs text-muted">{person.relation}</span>
          ) : null}
        </span>
        <span className="block text-xs text-muted">
          <span className={`font-medium ${today ? "text-highlight" : "text-brand"}`}>
            {whenText(days, t)}
          </span>
          {" · "}
          <time dateTime={on}>{dayOn(on, options.locale)}</time>
          {about ? (
            <>
              {" · "}
              <span>{about}</span>
            </>
          ) : null}
        </span>
      </span>
      <Talk t={t} upcoming={options.birthday} />
    </li>
  );
}
