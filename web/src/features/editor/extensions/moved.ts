import { Extension } from "@tiptap/core";
import type { Node as ProseNode, Slice } from "@tiptap/pm/model";
import { Plugin, PluginKey, type Transaction } from "@tiptap/pm/state";
import { Mapping } from "@tiptap/pm/transform";
import type { EditorView } from "@tiptap/pm/view";
import { PICTURE } from "./picture";

/**
 * Moving a block by dragging it. A picture lands on a line of its own, before
 * or after the line it was dropped on by which half it fell in, never inside
 * the words. And a move leaves no empty line where it was: the line that held
 * only it goes with it — one line per drop, never the last of its parent.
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

function dropPicture(view: EditorView, event: DragEvent, slice: Slice, moved: boolean): boolean {
  const picture = moved ? lonePicture(slice) : null;
  const edge = picture ? lineEdge(view, event) : null;

  if (!picture || edge === null) {
    return false;
  }

  const tr = view.state.tr.deleteSelection();
  const line = view.state.schema.nodes[PARAGRAPH].create(null, picture);

  view.dispatch(tr.insert(tr.mapping.map(edge), line).setMeta("uiEvent", "drop"));
  return true;
}

export const MovedBlocks = Extension.create({
  name: "movedBlocks",

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: new PluginKey("movedBlocks"),
        props: {
          handleDrop: (view, event, slice, moved) => dropPicture(view, event, slice, moved),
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
