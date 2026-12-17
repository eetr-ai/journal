"use client";

import type { NodeViewRenderer } from "@tiptap/core";
import {
  ReactNodeViewRenderer,
  type ReactNodeViewProps,
  type ReactNodeViewRendererOptions,
} from "@tiptap/react";
import type { ComponentType } from "react";

/**
 * A React node view whose grip always starts a move. A drag that begins on a
 * `data-drag-handle` goes to the editor however it began — a touch long-press
 * starts one with no mousedown first. Every other event is the node view's.
 */

const DRAG = "drag";

function onGrip(event: Event): boolean {
  return (
    event.type.startsWith(DRAG) &&
    event.target instanceof Element &&
    event.target.closest("[data-drag-handle]") !== null
  );
}

export function gripNodeView(
  component: ComponentType<ReactNodeViewProps>,
  options?: Partial<ReactNodeViewRendererOptions>,
): NodeViewRenderer {
  const render = ReactNodeViewRenderer(component, options);

  return (props) => {
    const ret = render(props);
    const own = ret.stopEvent?.bind(ret);

    ret.stopEvent = (event: Event) => !onGrip(event) && (own?.(event) ?? false);

    return ret;
  };
}
