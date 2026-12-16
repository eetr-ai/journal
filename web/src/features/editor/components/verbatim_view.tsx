"use client";

import { useCallback } from "react";
import { XIcon } from "@phosphor-icons/react";
import { NodeViewWrapper, type ReactNodeViewProps } from "@tiptap/react";
import { useContextNullSafe } from "@eetr/react-reducer-utils";
import Markdown from "@/components/markdown";
import ChatWidget from "@/features/widgets/components/chat_widget";
import { EntryEditorContext } from "../editor_context";

const ICON_SIZE = 14;

/**
 * A card or a table, drawn exactly as the entry draws it when read. It can be
 * taken out, but what it says is not the editor's to change.
 */
export default function VerbatimView(params: ReactNodeViewProps) {
  const context = useContextNullSafe(EntryEditorContext);
  const { locale, t } = context;
  const draw = useCallback(
    (encoded: string) => <ChatWidget encoded={encoded} locale={locale} place="entry" t={t} />,
    [locale, t],
  );

  return (
    <NodeViewWrapper
      className={`group my-2 rounded ${params.selected ? "editor-selected" : ""}`}
      contentEditable={false}
      // A card's hidden words are not the writer's to correct.
      spellCheck={false}
    >
      {/* Shrinks to a card that fits its content, so the way out stays on the card.
          The way out sits on the card's edge, clear of a control in its corner. */}
      <div className="relative mx-auto max-w-full has-[[data-fit]]:w-fit">
        <button
          aria-label={t.editor.remove}
          className="absolute -top-2 -right-2 z-10 rounded-full border border-border bg-surface p-1 text-muted opacity-0 shadow-sm group-hover:opacity-100 hover:text-accent focus:opacity-100"
          onClick={() => params.deleteNode()}
          title={t.editor.remove}
          type="button"
        >
          <XIcon size={ICON_SIZE} />
        </button>
        <Markdown place="entry" widget={draw}>
          {String(params.node.attrs.source)}
        </Markdown>
      </div>
    </NodeViewWrapper>
  );
}
