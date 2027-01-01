"use client";

import { TrashIcon } from "@phosphor-icons/react";
import NewChatLink from "./new_chat_link";
import ChatNotice from "./chat_notice";
import ContextGauge from "./context_gauge";
import MoreMenu, { MORE_ITEM } from "@/components/more_menu";
import PanelToggle from "@/features/shell/components/panel_toggle";
import ConfirmDialog from "@/components/confirm_dialog";
import Composer, { type ComposerOptions } from "./composer";
import TurnList from "./turn_list";
import BirthdaysLanding from "@/features/widgets/components/birthdays_landing";
import MemoryLanding from "@/features/widgets/components/memory_landing";
import { useChat } from "../chat_state";
import { useComposerHeight } from "../use_composer_height";
import { useStickToBottom } from "../use_stick_to_bottom";
import { useOpenedTurns } from "../use_opened_turns";
import { useForgetting } from "../use_forgetting";
import type { ContextUse } from "../context_use";
import type { Dictionary } from "@/i18n/en";
import type { Locale } from "@/i18n/config";

export interface ChatBodyOptions {
  t: Dictionary;
  locale: Locale;
  unavailable: boolean;
  timezone: string;
  subject: string;
}

const ICON_SIZE = 16;

export default function ChatBody(options: ChatBodyOptions) {
  const { state } = useChat();
  const going = useForgetting(state.threadId, options.locale);
  const t = options.t.chat;

  useOpenedTurns(options.subject, t.unreadable);
  // Everything that makes the region taller, as one number: a turn arriving, a
  // token landing, or a reasoning panel filling up.
  const written = state.turns.reduce(
    (total, turn) => total + turn.text.length + turn.reasoning.length,
    state.turns.length,
  );
  const { region, onScroll } = useStickToBottom(written);

  return (
    <section className="relative flex min-w-0 flex-1 flex-col bg-background [--bar-fade:var(--background)]">
      <ChatHeader
        context={state.context}
        locale={options.locale}
        onForget={going.ask}
        started={state.turns.length > 0 || options.unavailable}
        t={options.t}
      />

      {going.failed && (
        <p className="floating-note border-b border-border px-5 py-2 text-xs text-accent">
          {t.deleteFailed}
        </p>
      )}

      {going.asking && (
        <ConfirmDialog
          body={t.deleteConfirm.body}
          cancelLabel={t.deleteConfirm.cancel}
          confirmLabel={t.deleteConfirm.confirm}
          onCancel={going.cancel}
          onConfirm={going.confirm}
          title={t.deleteConfirm.title}
        />
      )}

      <div
        className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain px-5 py-6 max-md:isolate max-md:pt-(--floating-bar) max-md:pb-[var(--composer-height,6rem)]"
        onScroll={onScroll}
        ref={region}
      >
        {state.turns.length === 0 ? (
          <Nothing
            locale={options.locale}
            subject={options.subject}
            t={options.t}
            timezone={options.timezone}
            unavailable={options.unavailable}
          />
        ) : (
          <TurnList locale={options.locale} t={options.t} timezone={options.timezone} />
        )}
      </div>

      <Dock locale={options.locale} subject={options.subject} t={options.t} />
    </section>
  );
}

/** Where a message is written, floating over the conversation on a phone. */
function Dock(options: ComposerOptions) {
  const ref = useComposerHeight();

  return (
    <div className="composer-dock" ref={ref}>
      <ChatNotice t={options.t} />

      {/* The bottom edge is where the home indicator sits, so the padding is
          whichever is larger: the layout's own, or enough to clear it. */}
      <div className="px-3 pt-1 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:border-t md:border-border md:p-4 md:pb-[max(1rem,env(safe-area-inset-bottom))]">
        <Composer {...options} />
      </div>
    </div>
  );
}

interface NothingOptions {
  t: Dictionary;
  locale: Locale;
  unavailable: boolean;
  subject: string;
  timezone: string;
}

/**
 * Before anything has been said, and when what was said will not load. A new
 * conversation also offers something from the past to start from, and the
 * birthdays coming up.
 */
function Nothing(options: NothingOptions) {
  const t = options.t.chat;

  return (
    <div className="m-auto flex w-full max-w-lg flex-col gap-4">
      <div className="mx-auto max-w-sm text-center">
        <p className="text-sm font-medium">
          {options.unavailable ? t.unavailableTitle : t.emptyTitle}
        </p>
        <p className="mt-1 text-sm text-muted">
          {options.unavailable ? t.unavailablePrompt : t.emptyPrompt}
        </p>
      </div>
      {options.unavailable ? null : (
        <>
          <BirthdaysLanding locale={options.locale} t={options.t} timezone={options.timezone} />
          <MemoryLanding locale={options.locale} t={options.t} />
        </>
      )}
    </div>
  );
}

interface ChatHeaderOptions {
  t: Dictionary;
  locale: Locale;
  /** Nothing stored yet has nothing to forget, and the agent has never been
   *  told this id, so asking it to would only 404. A conversation whose turns
   *  would not load is the other way round — it is there, it is just not
   *  readable, and that is a reason to want it gone rather than to hide the
   *  way out. */
  started: boolean;
  context: ContextUse | null;
  onForget: () => void;
}

function ChatHeader(options: ChatHeaderOptions) {
  const t = options.t.chat;

  return (
    <header className="floating-bar flex items-center gap-2 border-border md:border-b md:px-5 md:py-3">
      <PanelToggle className="mr-auto" floating panel="drawer" t={options.t} />
      <h2 className="min-w-0 flex-1 text-sm font-semibold max-md:sr-only">{t.title}</h2>
      <PanelToggle floating panel="entry" t={options.t} />
      <MoreMenu label={options.t.shell.chatOptions}>
        {options.context && (
          <ContextGauge locale={options.locale} t={options.t} use={options.context} />
        )}
        {options.started && (
          <button
            aria-label={t.delete}
            className={`tap-target shrink-0 rounded p-1 text-muted hover:bg-surface-muted hover:text-accent max-md:order-last ${MORE_ITEM}`}
            onClick={options.onForget}
            title={t.delete}
            type="button"
          >
            <TrashIcon size={ICON_SIZE} />
            <span className="md:hidden">{t.delete}</span>
          </button>
        )}
        {/* Last, where a new one is started: the conversation it replaces is
          the one on this bar. */}
        <NewChatLink label={t.newChat} locale={options.locale} />
      </MoreMenu>
    </header>
  );
}
