"use client";

import DayCards, { DAY_CARD, DAY_CARD_BODY, DAY_CARD_TITLE, DayLead } from "@/components/day_cards";
import Moment from "./moment";
import { momentFor } from "../now";
import { useViewHref } from "@/features/shell/use_view_href";
import { useOpenedTitles } from "../use_opened_titles";
import { titleText } from "@/features/widgets/taps";
import type { Conversation } from "../types";
import type { Dictionary } from "@/i18n/en";
import type { Locale } from "@/i18n/config";

export interface ConversationListOptions {
  conversations: Conversation[];
  current: string | null;
  locale: Locale;
  timezone: string;
  /** The reader's day, YYYY-MM-DD. */
  today: string;
  subject: string;
  t: Dictionary;
}

/**
 * Past conversations. Opening one is a navigation rather than client state, so
 * it survives a reload and can be linked to; the id is in the query because it
 * is a view of the same page, not a different one. The entry beside it stays
 * where it is.
 */
export default function ConversationList(options: ConversationListOptions) {
  const t = options.t.chat;
  // A title is written by the agent about what was said, so it is sealed with
  // everything else and opened here rather than on the server.
  const titles = useOpenedTitles(options.conversations, options.subject, t.unreadable);
  const href = useViewHref();

  // The day it was last spoken in, where the reader is.
  function dayOf(conversation: Conversation): string {
    return momentFor(options.timezone, new Date(conversation.lastActivityAt)).date;
  }

  if (options.conversations.length === 0) {
    return <p className="px-4 py-2 text-xs text-muted">{t.noConversations}</p>;
  }

  return (
    <DayCards
      className="min-h-0 flex-1 overflow-y-auto px-2 pb-2 max-md:overscroll-contain max-md:px-3 max-md:pb-[max(1rem,env(safe-area-inset-bottom))]"
      dateOf={dayOf}
      items={options.conversations}
      locale={options.locale}
      today={options.today}
    >
      {(conversation) => (
        <a
          aria-current={conversation.id === options.current ? "page" : undefined}
          className={DAY_CARD}
          href={href(`/${options.locale}`, { chat: conversation.id })}
        >
          <DayLead date={dayOf(conversation)} locale={options.locale} />
          <span className={DAY_CARD_BODY}>
            <span className={DAY_CARD_TITLE}>
              {titleText(titles[conversation.id] ?? "", options.t.widgets.taps, options.locale)}
            </span>
            {(["conversation", "time"] as const).map((shape) => (
              <Moment
                className={`text-xs text-muted ${shape === "time" ? "md:hidden" : "max-md:hidden"}`}
                fallbackLocale={options.locale}
                iso={conversation.lastActivityAt}
                key={shape}
                shape={shape}
                timezone={options.timezone}
              />
            ))}
          </span>
        </a>
      )}
    </DayCards>
  );
}
