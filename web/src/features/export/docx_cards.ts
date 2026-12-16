import { ImageRun, Paragraph, TextRun } from "docx";
import { drawingKey } from "./constellation_picture";
import type { ConstellationKey } from "./constellation_key";
import { format } from "@/i18n/format";
import type { ExportDictionary } from "@/i18n/en_export";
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

// Each circle's colour as a dot before its name, then what distance means, and
// the rings by name when they were renamed.
function keyLines(key: ConstellationKey, labels: ExportDictionary): Paragraph[] {
  const swatches = key.swatches.flatMap((swatch, at) => [
    new TextRun({ text: `${at === 0 ? "" : "   "}● `, color: swatch.colour }),
    new TextRun({ text: swatch.name }),
  ]);
  const lines = [
    ...(swatches.length > 0 ? [swatches] : []),
    ...(key.scale === "" ? [] : [[new TextRun({ text: key.scale, italics: true })]]),
    ...(key.rings.length === 0
      ? []
      : [
          [
            new TextRun({
              text: format(labels.rings, { rings: key.rings.join(" · ") }),
              italics: true,
            }),
          ],
        ]),
  ];

  return lines.map(
    (children, at) =>
      new Paragraph({ spacing: { after: at === lines.length - 1 ? AFTER_CARD : 0 }, children }),
  );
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
          altText: { name: widget.title, description: widget.title, title: widget.title },
        }),
      ],
    }),
    ...keyLines(drawn.key, writing.labels),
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
