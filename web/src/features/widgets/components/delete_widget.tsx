"use client";

import { useState } from "react";
import { useChatSender } from "@/features/chat/chat_sender";
import { useThrowAway } from "@/features/entries/use_throw_away";
import type { Entry, OpenedEntry } from "@/features/entries/types";
import WidgetFrame, { WIDGET_BUTTON, WIDGET_DANGER } from "./widget_frame";
import { useHeldEntry, type HeldEntry } from "../use_held_entry";
import { dayText, excerptOf } from "../when";
import type { Dictionary } from "@/i18n/en";
import type { Locale } from "@/i18n/config";

export interface DeleteWidgetOptions {
  id: string;
  t: Dictionary;
  locale: Locale;
  /** The journal is still answering, and may yet write into this entry. */
  live?: boolean;
}

type Answer = "deleting" | "kept" | null;

/**
 * The journal asking whether to throw an entry away, and the only place its
 * asking can turn into it: the entry goes when the reader presses the button,
 * under their own session, never because the journal said so.
 *
 * Keeping it is not remembered past this page: a conversation reopened asks
 * again, and still does nothing until it is answered.
 *
 * useState because what was answered on this card belongs to it and nothing else.
 */
export default function DeleteWidget(options: DeleteWidgetOptions) {
  const held = useHeldEntry(options.id);
  const going = useThrowAway();
  const { tap } = useChatSender();
  const [answer, setAnswer] = useState<Answer>(null);
  const t = options.t.widgets.delete;
  const entry = held.entry;
  const settled = settledText(held, answer, t);

  if (settled !== null) {
    return <p className="not-prose my-3 text-xs text-muted">{settled}</p>;
  }

  async function confirm(asked: Entry) {
    setAnswer("deleting");

    if (await going.confirm(asked)) {
      void tap({ widget: "entry", act: "deleted", id: asked.id, date: asked.date });
    }

    setAnswer(null);
  }

  function keep(asked: Entry) {
    setAnswer("kept");
    void tap({ widget: "entry", act: "kept", id: asked.id, date: asked.date });
  }

  return (
    <WidgetFrame
      actions={
        entry ? (
          <>
            <button
              className={WIDGET_DANGER}
              disabled={options.live || !held.opened}
              onClick={() => void confirm(entry)}
              type="button"
            >
              {t.confirm}
            </button>
            <button
              className={WIDGET_BUTTON}
              disabled={options.live}
              onClick={() => keep(entry)}
              type="button"
            >
              {t.keep}
            </button>
          </>
        ) : undefined
      }
      label={<DeleteLabel entry={entry} label={t.label} locale={options.locale} />}
    >
      <Going opened={held.opened} opening={options.t.widgets.memory.opening} />
      <p className="text-xs text-muted">{t.warning}</p>
      {going.trouble ? (
        <p className="text-xs text-accent" role="alert">
          {t.trouble[going.trouble]}
        </p>
      ) : null}
    </WidgetFrame>
  );
}

// What the card says once there is nothing left to ask, or null while there is.
// Being thrown away comes first: the row leaves the list before the agent has
// answered, and until then it is neither here nor gone.
function settledText(
  held: HeldEntry,
  answer: Answer,
  t: Dictionary["widgets"]["delete"],
): string | null {
  if (answer === "deleting") {
    return t.deleting;
  }

  if (held.missing) {
    return t.missing;
  }

  if (held.failed) {
    return t.unreachable;
  }

  return answer === "kept" ? t.kept : null;
}

function DeleteLabel(options: { label: string; entry?: Entry; locale: Locale }) {
  return (
    <>
      <span className="font-semibold text-accent">{options.label}</span>
      {options.entry ? (
        <>
          {" · "}
          <time dateTime={options.entry.date}>{dayText(options.entry.date, options.locale)}</time>
        </>
      ) : null}
    </>
  );
}

// The words themselves, so what is being answered about is never in doubt.
function Going(options: { opened?: OpenedEntry; opening: string }) {
  return options.opened ? (
    <>
      <h3 className="font-serif text-base">{options.opened.title}</h3>
      <p className="font-serif text-sm leading-relaxed">{excerptOf(options.opened.content)}</p>
    </>
  ) : (
    <p className="shimmer-text text-sm">{options.opening}</p>
  );
}
