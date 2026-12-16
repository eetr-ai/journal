import { ImageRun, Paragraph, TextRun } from "docx";
import { drawingKey } from "./constellation_picture";
import type { Constellation } from "@/features/widgets/constellation";
import type { Widget } from "@/features/widgets/rules";
import type { Writing } from "./docx_inline";

/**
 * The cards an entry keeps, as a document can hold them: a quote or a verse as
 * an indented epigraph with who said it beneath; a constellation as its
 * picture, titled, with its circles and scale beneath. A memory only means
 * something inside the journal, and leaves a line saying what stood there, as
 * does a constellation that could not be drawn.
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

function constellation(widget: Constellation, writing: Writing): Paragraph[] {
  const drawn = writing.drawings.get(drawingKey(widget));

  if (!drawn) {
    return [standIn(writing.labels.constellation)];
  }

  const title =
    widget.title === ""
      ? []
      : [new Paragraph({ children: [new TextRun({ text: widget.title, bold: true })] })];

  return [
    ...title,
    new Paragraph({
      children: [
        new ImageRun({
          type: "png",
          data: drawn.data,
          transformation: { width: drawn.width, height: drawn.height },
          altText: { name: widget.title, description: drawn.caption, title: widget.title },
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: AFTER_CARD },
      children: [new TextRun({ text: drawn.caption, italics: true })],
    }),
  ];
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
      return constellation(widget, writing);
    default:
      return [];
  }
}
