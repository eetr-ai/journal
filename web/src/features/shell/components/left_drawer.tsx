"use client";

import { useState } from "react";
import { ChatsCircleIcon } from "@phosphor-icons/react/dist/ssr";
import ConversationList from "@/features/chat/components/conversation_list";
import EntryList from "@/features/entries/components/entry_list";
import { useEntries } from "@/features/entries/entries_state";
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
  const { state } = useEntries();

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
        <TabPanel current={tab} tab="journal">
          <EntryList locale={options.locale} subject={options.subject} t={options.t} />
        </TabPanel>
        <TabPanel current={tab} tab="chats">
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
            today={state.today}
          />
        </TabPanel>
      </div>
    </aside>
  );
}

const tabId = (tab: Tab) => `drawer-tab-${tab}`;
const panelId = (tab: Tab) => `drawer-panel-${tab}`;

interface TabPanelOptions {
  tab: Tab;
  current: Tab;
  children: React.ReactNode;
}

// Both are shown where the drawer is a column, whichever tab was last chosen.
function TabPanel(options: TabPanelOptions) {
  return (
    <div
      aria-labelledby={tabId(options.tab)}
      className={`flex min-h-0 min-w-0 flex-1 flex-col ${
        options.tab === options.current ? "" : "max-md:hidden"
      }`}
      id={panelId(options.tab)}
      role="tabpanel"
    >
      {options.children}
    </div>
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

  // Two tabs, so either arrow is the way to the other one.
  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
      return;
    }

    const other = options.tab === "journal" ? "chats" : "journal";

    event.preventDefault();
    options.onTab(other);
    document.getElementById(tabId(other))?.focus();
  }

  return (
    <div className="flex h-14 shrink-0 items-center px-3 md:hidden">
      <div
        aria-label={options.t.shell.drawerTabs}
        className="flex rounded-full bg-surface-muted p-1"
        role="tablist"
      >
        {(["journal", "chats"] as const).map((tab) => (
          <button
            aria-controls={panelId(tab)}
            aria-selected={tab === options.tab}
            className={`h-9 rounded-full px-4 text-sm font-medium ${
              tab === options.tab ? "bg-surface text-foreground shadow-sm" : "text-muted"
            }`}
            id={tabId(tab)}
            key={tab}
            onClick={() => options.onTab(tab)}
            onKeyDown={onKeyDown}
            role="tab"
            tabIndex={tab === options.tab ? 0 : -1}
            type="button"
          >
            {labels[tab]}
          </button>
        ))}
      </div>
    </div>
  );
}
