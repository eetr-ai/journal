import { ExternalHyperlink, ImageRun, TextRun, type ParagraphChild } from "docx";
import type { PhrasingContent } from "mdast";
import { anchoredId } from "@/features/images/rules";
import type { ExportDictionary } from "@/i18n/en_export";
import type { PreparedPicture } from "./pictures";
import type { Pixels } from "./rasterise";
import type { Drawing } from "./constellation_picture";

/**
 * The words inside a paragraph, as Word runs. A run carries its own emphasis,
 * so the marks a span sits under travel down with it.
 */

/** What every part of one document is written against. */
export interface Writing {
  /** The markdown the tree was parsed from: a card's body is read off it as written. */
  source: string;
  pictures: Map<string, PreparedPicture>;
  /** Constellations already drawn, by their drawing key. */
  drawings: Map<string, Drawing>;
  /** Diagrams already drawn, by their source. */
  diagrams: Map<string, Pixels>;
  labels: ExportDictionary;
}

interface Marks {
  bold?: boolean;
  italics?: boolean;
  strike?: boolean;
}

const CODE_FONT = "Courier New";

const MARKS: Partial<Record<PhrasingContent["type"], Marks>> = {
  strong: { bold: true },
  emphasis: { italics: true },
  delete: { strike: true },
};

function picture(url: string, writing: Writing): ParagraphChild {
  const id = anchoredId(url);
  const found = id ? writing.pictures.get(id) : undefined;

  if (!found) {
    return new TextRun({ text: writing.labels.picture, italics: true });
  }

  return new ImageRun({
    type: "png",
    data: found.data,
    transformation: { width: found.width, height: found.height },
    altText: { name: found.caption, description: found.caption, title: found.caption },
  });
}

function link(node: Extract<PhrasingContent, { type: "link" }>, writing: Writing, marks: Marks) {
  const children = node.children.flatMap((child) => runsOf(child, writing, marks));

  // Only a link a reader could follow out of the document: anything else is its words.
  return /^https?:\/\//u.test(node.url)
    ? [new ExternalHyperlink({ link: node.url, children })]
    : children;
}

function inside(
  node: Extract<PhrasingContent, { children: unknown }>,
  writing: Writing,
  marks: Marks,
): ParagraphChild[] {
  return node.children.flatMap((child) => runsOf(child, writing, marks));
}

/** One span of a paragraph as runs, under the marks around it. */
export function runsOf(
  node: PhrasingContent,
  writing: Writing,
  marks: Marks = {},
): ParagraphChild[] {
  const mark = MARKS[node.type];

  if (mark && "children" in node) {
    return inside(node, writing, { ...marks, ...mark });
  }

  switch (node.type) {
    case "text":
      return [new TextRun({ text: node.value, ...marks })];
    case "inlineCode":
      return [new TextRun({ text: node.value, font: CODE_FONT, ...marks })];
    case "break":
      return [new TextRun({ text: "", break: 1 })];
    case "link":
      return link(node, writing, marks);
    case "image":
      return [picture(node.url, writing)];
    case "textDirective":
      return asWritten(node, writing, marks);
    default:
      return otherwise(node, writing, marks);
  }
}

// A span this does not know: its words if it has any, else what was written.
function otherwise(node: PhrasingContent, writing: Writing, marks: Marks): ParagraphChild[] {
  return "children" in node ? inside(node, writing, marks) : asWritten(node, writing, marks);
}

// Anything else inline — a `:word` that looked like a directive, raw html — is
// kept as the characters it was written with.
function asWritten(node: PhrasingContent, writing: Writing, marks: Marks): ParagraphChild[] {
  const start = node.position?.start.offset;
  const end = node.position?.end.offset;

  if (start === undefined || end === undefined) {
    return [];
  }

  return [new TextRun({ text: writing.source.slice(start, end), ...marks })];
}
