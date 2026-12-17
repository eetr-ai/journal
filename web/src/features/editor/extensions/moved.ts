import { Extension } from "@tiptap/core";
import type { Node as ProseNode, Slice } from "@tiptap/pm/model";
import { Plugin, PluginKey, type Transaction } from "@tiptap/pm/state";
import { Mapping } from "@tiptap/pm/transform";
import type { EditorView } from "@tiptap/pm/view";
import { LOADED } from "./guard";
import { PICTURE } from "./picture";

/**
 * Moving a block by dragging it. A picture lands on a line of its own, before
 * or after the line it was dropped on by which half it fell in, never inside
 * the words. And a move leaves no empty line where it was: the line that held
 * only it goes with it — one line per drop, never the last of its parent.
 *
 * A move whose words were reloaded while it was dragged drops nothing: what it
 * would have taken out is no longer what was picked up.
 */

const PARAGRAPH = "paragraph";
const HALF = 0.5;

interface Line {
  pos: number;
  size: number;
}

function isDrop(transaction: Transaction): boolean {
  return transaction.docChanged && transaction.getMeta("uiEvent") === "drop";
}

function mappingOf(transactions: readonly Transaction[]): Mapping {
  const ret = new Mapping();

  transactions.forEach((transaction) => ret.appendMapping(transaction.mapping));

  return ret;
}

function isLine(node: ProseNode | null | undefined): node is ProseNode {
  return node?.type.name === PARAGRAPH;
}

// Empty now, not alone in its parent, and held something before the drop.
function wasEmptied(node: ProseNode, old: ProseNode | null, parent: ProseNode | null): boolean {
  const alone = (parent?.childCount ?? 0) <= 1;

  return node.content.size === 0 && !alone && isLine(old) && old.content.size > 0;
}

/** The first line the drop emptied, as it sits after the drop. */
export function emptiedLine(before: ProseNode, after: ProseNode, back: Mapping): Line | null {
  let ret: Line | null = null;

  after.descendants((node, pos, parent) => {
    if (ret !== null) {
      return false;
    }

    if (isLine(node) && wasEmptied(node, before.nodeAt(back.map(pos)), parent)) {
      ret = { pos, size: node.nodeSize };
    }

    return !node.isTextblock;
  });

  return ret;
}

function lonePicture(slice: Slice): ProseNode | null {
  const only = slice.content.childCount === 1 ? slice.content.firstChild : null;

  return only?.type.name === PICTURE ? only : null;
}

// Before or after the line under the pointer; null off a line, left to the default drop.
function lineEdge(view: EditorView, event: DragEvent): number | null {
  const at = view.posAtCoords({ left: event.clientX, top: event.clientY });
  const $at = at ? view.state.doc.resolve(at.pos) : null;

  if (!$at || !$at.parent.isTextblock || $at.depth === 0) {
    return null;
  }

  const box = (view.nodeDOM($at.before()) as Element | null)?.getBoundingClientRect();
  const upper = !box || event.clientY < box.top + box.height * HALF;

  return upper ? $at.before() : $at.after();
}

function pictureAt(doc: ProseNode, id: string): number | null {
  let ret: number | null = null;

  doc.descendants((node, pos) => {
    if (node.type.name === PICTURE && node.attrs.id === id) {
      ret = pos;
    }

    return ret === null;
  });

  return ret;
}

// Takes out the dragged picture itself, found by its id, never the selection.
function dropPicture(view: EditorView, event: DragEvent, slice: Slice): boolean {
  const picture = lonePicture(slice);
  const edge = picture ? lineEdge(view, event) : null;

  if (!picture || edge === null) {
    return false;
  }

  const from = pictureAt(view.state.doc, String(picture.attrs.id));

  if (from === null) {
    return true;
  }

  const tr = view.state.tr.delete(from, from + picture.nodeSize);
  const line = view.state.schema.nodes[PARAGRAPH].create(null, picture);

  view.dispatch(tr.insert(tr.mapping.map(edge), line).setMeta("uiEvent", "drop"));
  return true;
}

// How many times the words were loaded from outside, and how many when each drag began.
const movedKey = new PluginKey<number>("movedBlocks");
const draggedAt = new WeakMap<EditorView, number>();

function loads(view: EditorView): number {
  return movedKey.getState(view.state) ?? 0;
}

function drop(view: EditorView, event: DragEvent, slice: Slice, moved: boolean): boolean {
  const began = draggedAt.get(view);

  draggedAt.delete(view);

  if (!moved) {
    return false;
  }

  return began !== loads(view) || dropPicture(view, event, slice);
}

export const MovedBlocks = Extension.create({
  name: "movedBlocks",

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: movedKey,
        state: {
          init: () => 0,
          apply: (transaction, count) => (transaction.getMeta(LOADED) ? count + 1 : count),
        },
        props: {
          handleDOMEvents: {
            dragstart: (view) => {
              draggedAt.set(view, loads(view));
              return false;
            },
          },
          handleDrop: drop,
        },
        appendTransaction: (transactions, before, after) => {
          if (!transactions.some(isDrop)) {
            return null;
          }

          const line = emptiedLine(before.doc, after.doc, mappingOf(transactions).invert());

          return line ? after.tr.delete(line.pos, line.pos + line.size) : null;
        },
      }),
    ];
  },
});
