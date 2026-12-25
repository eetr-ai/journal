"use client";

import { useState } from "react";
import { ChatsCircleIcon } from "@phosphor-icons/react/dist/ssr";
import ConversationList from "@/features/chat/components/conversation_list";
import EntryList from "@/features/entries/components/entry_list";
import DrawerHeader from "./drawer_header";
import type { Conversation } from "@/features/chat/types";
import type { Dictionary } from "@/i18n/en";
import type { Locale } from "@/i18n/config";

const ICON_SIZE = 16;

export interface LeftDrawerOptions {
  t: Dictionary;
  locale: Locale;
  conversations: Conversation[];
  current: string;
  timezone: string;
  subject: string;
  account: React.ReactNode;
}

type Tab = "journal" | "chats";

/**
 * The journal and the chats that wrote it.
 *
 * One above the other where the drawer is a column. On a phone, half a screen
 * is less than the calendar alone needs, so each gets all of it and the tabs
 * choose between them.
 */
export default function LeftDrawer(options: LeftDrawerOptions) {
  const [tab, setTab] = useState<Tab>("journal");
  const only = (which: Tab) => (tab === which ? "" : "max-md:hidden");

  // min-w-0 because this is a flex item with no width of its own: the automatic
  // minimum is the widest thing inside it, and one long title would otherwise
  // push the panel past the box holding it and paint over the conversation.
  return (
    <aside className="flex min-h-0 w-full min-w-0 flex-1 flex-col border-r border-border bg-surface">
      <DrawerHeader account={options.account} locale={options.locale} t={options.t} />
      {/* Positioned, so the journal's own controls can sit on the tabs' line. */}
      <div className="relative flex min-h-0 min-w-0 flex-1 flex-col md:divide-y md:divide-border">
        <Tabs onTab={setTab} t={options.t} tab={tab} />
        {/* The journal first: it is what the drawer is for, and the chats that
            wrote it come second. */}
        <EntryList
          className={only("journal")}
          locale={options.locale}
          subject={options.subject}
          t={options.t}
        />
        <section className={`flex min-h-0 min-w-0 flex-1 flex-col ${only("chats")}`}>
          <header className="flex items-center gap-2 px-4 py-3 max-md:hidden">
            <span className="shrink-0 text-muted">
              <ChatsCircleIcon size={ICON_SIZE} weight="fill" />
            </span>
            <h2 className="min-w-0 flex-1 truncate text-sm font-semibold">
              {options.t.shell.transcripts}
            </h2>
          </header>
          <ConversationList
            conversations={options.conversations}
            current={options.current}
            locale={options.locale}
            subject={options.subject}
            t={options.t}
            timezone={options.timezone}
          />
        </section>
      </div>
    </aside>
  );
}

interface TabsOptions {
  t: Dictionary;
  tab: Tab;
  onTab: (tab: Tab) => void;
}

function Tabs(options: TabsOptions) {
  const labels: Record<Tab, string> = {
    journal: options.t.shell.entries,
    chats: options.t.shell.chats,
  };

  return (
    <div className="flex h-14 shrink-0 items-center px-3 md:hidden">
      <div className="flex rounded-full bg-surface-muted p-1">
        {(["journal", "chats"] as const).map((tab) => (
          <button
            aria-pressed={tab === options.tab}
            className={`h-9 rounded-full px-4 text-sm font-medium ${
              tab === options.tab ? "bg-surface text-foreground shadow-sm" : "text-muted"
            }`}
            key={tab}
            onClick={() => options.onTab(tab)}
            type="button"
          >
            {labels[tab]}
          </button>
        ))}
      </div>
    </div>
  );
}
