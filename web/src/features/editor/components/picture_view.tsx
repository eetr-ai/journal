"use client";

import { NodeViewWrapper, type ReactNodeViewProps } from "@tiptap/react";
import { useContextNullSafe } from "@eetr/react-reducer-utils";
import InlinePicture from "@/features/images/components/inline_picture";
import { MoveGrip } from "@/features/widgets/components/card_corner";
import { EntryEditorContext } from "../editor_context";

// Out of the way until it is wanted; always there where nothing hovers.
const GRIP = "absolute top-4 right-1 bg-surface/80 pointer-coarse:opacity-100";

/**
 * A picture inside the words, drawn the way the entry draws it when read, with
 * a grip on its corner to drag it elsewhere.
 */
export default function PictureView(params: ReactNodeViewProps) {
  const context = useContextNullSafe(EntryEditorContext);
  const id = String(params.node.attrs.id);
  const shown = params.selected ? "opacity-100" : "opacity-0 group-hover:opacity-100";

  return (
    <NodeViewWrapper as="span" className={params.selected ? "editor-selected" : undefined}>
      <span className="group relative mx-auto block w-fit max-w-full">
        <InlinePicture
          alt={String(params.node.attrs.caption)}
          image={context.pictures.get(id)}
          loading={context.picturesLoading}
          t={context.t}
        />
        <MoveGrip className={`${GRIP} ${shown}`} label={context.t.editor.move} />
      </span>
    </NodeViewWrapper>
  );
}
