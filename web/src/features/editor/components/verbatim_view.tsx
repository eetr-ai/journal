"use client";

import { useCallback, useMemo } from "react";
import { NodeViewWrapper, type ReactNodeViewProps } from "@tiptap/react";
import { useContextNullSafe } from "@eetr/react-reducer-utils";
import Markdown from "@/components/markdown";
import CardCorner, {
  CardMoveContext,
  CardRemoveContext,
} from "@/features/widgets/components/card_corner";
import ChatWidget from "@/features/widgets/components/chat_widget";
import { EntryEditorContext } from "../editor_context";

/**
 * A card or a table, drawn exactly as the entry draws it when read. It can be
 * moved by its grip and taken out, but what it says is not the editor's to change.
 */
export default function VerbatimView(params: ReactNodeViewProps) {
  const context = useContextNullSafe(EntryEditorContext);
  const { locale, t } = context;
  const draw = useCallback(
    (encoded: string) => <ChatWidget encoded={encoded} locale={locale} place="entry" t={t} />,
    [locale, t],
  );

  const { deleteNode } = params;
  const remove = useMemo(
    () => ({ label: t.editor.remove, onRemove: () => deleteNode() }),
    [t, deleteNode],
  );
  const move = useMemo(() => ({ label: t.editor.move }), [t]);
  const source = String(params.node.attrs.source);

  return (
    <NodeViewWrapper
      className={`my-2 rounded ${params.selected ? "editor-selected" : ""}`}
      contentEditable={false}
      // A card's hidden words are not the writer's to correct.
      spellCheck={false}
    >
      {/* Shrinks to a card that fits its content, so its corner stays on the card. */}
      <div className="group/verbatim relative mx-auto max-w-full has-[[data-fit]]:w-fit">
        <CardMoveContext value={move}>
          <CardRemoveContext value={remove}>
            <Markdown place="entry" widget={draw}>
              {source}
            </Markdown>
            {/* A card has a corner of its own. A table does not, and neither does a
                card whose values do not hold, which is drawn as its text. */}
            <div className="group-has-[.not-prose]/verbatim:hidden">
              <CardCorner place="top-1 right-1" />
            </div>
          </CardRemoveContext>
        </CardMoveContext>
      </div>
    </NodeViewWrapper>
  );
}
