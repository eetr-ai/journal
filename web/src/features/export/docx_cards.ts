import { ImageRun, Paragraph, TextRun } from "docx";
import { drawingKey } from "./constellation_picture";
import type { ConstellationKey } from "./constellation_key";
import type { Pixels } from "./rasterise";
import { format } from "@/i18n/format";
import type { ExportDictionary } from "@/i18n/en_export";
import type { Constellation } from "@/features/widgets/constellation";
import type { Diagram } from "@/features/widgets/diagram";
import type { Widget } from "@/features/widgets/rules";
import type { Writing } from "./docx_inline";

/**
 * The cards an entry keeps, as a document can hold them: a quote or a verse as
 * an indented epigraph with who said it beneath; a constellation as its
 * picture, titled, with its circles and scale beneath; a diagram as its picture,
 * titled, or as its lines when it could not be drawn. A memory only means
 * something inside the journal, and leaves a line saying what stood there, as
 * does a constellation that could not be drawn.
 */

// Twips: a twentieth of a point, the unit Word indents in. Half an inch.
const EPIGRAPH_INDENT = 720;
const AFTER_CARD = 240;
const CODE_FONT = "Courier New";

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

function titled(title: string): Paragraph {
  return new Paragraph({ children: [new TextRun({ text: title, bold: true })] });
}

function pictured(picture: Pixels, caption: string, after = 0): Paragraph {
  const { data, height, width } = picture;

  return new Paragraph({
    spacing: { after },
    children: [
      new ImageRun({
        type: "png",
        data,
        transformation: { width, height },
        altText: { name: caption, description: caption, title: caption },
      }),
    ],
  });
}

function diagram(widget: Diagram, writing: Writing): Paragraph[] {
  const drawn = writing.diagrams.get(widget.source);

  return [
    titled(widget.title),
    drawn
      ? pictured(drawn, widget.alt, AFTER_CARD)
      : new Paragraph({
          spacing: { after: AFTER_CARD },
          children: widget.source
            .split("\n")
            .map((text, at) => new TextRun({ text, font: CODE_FONT, break: at === 0 ? 0 : 1 })),
        }),
  ];
}

function constellation(widget: Constellation, writing: Writing): Paragraph[] {
  const drawn = writing.drawings.get(drawingKey(widget));

  if (!drawn) {
    return [standIn(writing.labels.constellation)];
  }

  return [
    ...(widget.title === "" ? [] : [titled(widget.title)]),
    pictured(drawn, widget.title),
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
    case "mermaid":
      return diagram(widget, writing);
    default:
      return [];
  }
}
