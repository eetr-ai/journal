import { Paragraph, TextRun } from "docx";
import type { Widget } from "@/features/widgets/rules";
import type { Writing } from "./docx_inline";

/**
 * The cards an entry keeps, as a document can hold them: a quote or a verse as
 * an indented epigraph with who said it beneath. A card that only means
 * something inside the journal — a memory, a constellation — leaves a line
 * saying what stood there.
 */

// Twips: a twentieth of a point, the unit Word indents in. Half an inch.
const EPIGRAPH_INDENT = 720;
const AFTER_CARD = 240;

function epigraph(lines: string[]): Paragraph {
  return new Paragraph({
    indent: { left: EPIGRAPH_INDENT },
    children: lines.map(
      (line, index) => new TextRun({ text: line, italics: true, break: index === 0 ? 0 : 1 }),
    ),
  });
}

function attribution(parts: string[]): Paragraph {
  return new Paragraph({
    indent: { left: EPIGRAPH_INDENT },
    spacing: { after: AFTER_CARD },
    children: [new TextRun({ text: `— ${parts.filter((part) => part !== "").join(" · ")}` })],
  });
}

function standIn(text: string): Paragraph {
  return new Paragraph({ children: [new TextRun({ text, italics: true })] });
}

/** A card as paragraphs; a search, which an entry never keeps, as nothing. */
export function cardParagraphs(widget: Widget, writing: Writing): Paragraph[] {
  switch (widget.name) {
    case "quote":
      return [epigraph([`“${widget.text}”`]), attribution([widget.by, widget.source])];
    case "lyrics":
      return [epigraph(widget.lines), attribution([widget.by, widget.title])];
    case "memory":
      return [standIn(writing.labels.memory)];
    case "constellation":
      return [standIn(writing.labels.constellation)];
    default:
      return [];
  }
}
