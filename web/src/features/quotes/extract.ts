import remarkDirective from "remark-directive";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import type { Nodes } from "mdast";
import { cardOf } from "@/features/widgets/remark_widgets";
import type { Widget } from "@/features/widgets/rules";

/**
 * The quotes and songs an entry keeps, read off its words by the same rules
 * the entry draws them with: a card the entry would show as text is not one.
 */

export type QuoteCard = Extract<Widget, { name: "quote" }>;
export type SongCard = Extract<Widget, { name: "lyrics" }>;
export type Kept = QuoteCard | SongCard;

const parser = unified().use(remarkParse).use(remarkGfm).use(remarkDirective);

function walk(node: Nodes, source: string, into: Kept[]): void {
  if (node.type === "containerDirective") {
    const card = cardOf(node, source, "entry");

    if (card?.name === "quote" || card?.name === "lyrics") {
      into.push(card);
    }

    return;
  }

  if ("children" in node) {
    for (const child of node.children) {
      walk(child, source, into);
    }
  }
}

/** Every quote and song in the words, in the order they were written. */
export function keptIn(markdown: string): Kept[] {
  const ret: Kept[] = [];

  walk(parser.parse(markdown), markdown, ret);

  return ret;
}
