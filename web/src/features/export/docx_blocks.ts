import {
  AlignmentType,
  BorderStyle,
  HeadingLevel,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
  type ParagraphChild,
} from "docx";
import type {
  BlockContent,
  Heading,
  List,
  ListItem,
  Nodes,
  Paragraph as MdParagraph,
  RootContent,
  Table as MdTable,
} from "mdast";
import type { ContainerDirective, LeafDirective } from "mdast-util-directive";
import { cardOf } from "@/features/widgets/remark_widgets";
import { cardParagraphs } from "./docx_cards";
import { runsOf, type Writing } from "./docx_inline";

/**
 * An entry's blocks as Word paragraphs and tables. Everything the editor can
 * write has a shape here; a card is drawn only if the entry itself would draw
 * it, and anything else is kept as the characters it was written with.
 */

export type Block = Paragraph | Table;

type Content = RootContent | BlockContent;

/** Where a block sits: how deep in lists, and whether inside a quotation. */
interface Frame {
  level: number;
  quoted: boolean;
}

const TOP: Frame = { level: 0, quoted: false };

const HEADINGS = [
  HeadingLevel.HEADING_1,
  HeadingLevel.HEADING_2,
  HeadingLevel.HEADING_3,
  HeadingLevel.HEADING_4,
  HeadingLevel.HEADING_5,
  HeadingLevel.HEADING_6,
] as const;

// Twips, the unit Word indents in: a quarter inch per step.
const INDENT_STEP = 360;
// Eighths of a point, the unit Word draws borders in.
const RULE_SIZE = 12;
const RULE_SPACE = 8;
// A document has no palette to name a role from; this is the grey of a rule.
const RULE_COLOR = "999999";
const CODE_FONT = "Courier New";
const BREAK = "* * *";
const FULL_WIDTH = 100;

const RULE = {
  left: { style: BorderStyle.SINGLE, size: RULE_SIZE, space: RULE_SPACE, color: RULE_COLOR },
};

// A block inside a list sits one step in per level, and a quotation one more
// step with a rule down its side.
function paragraph(children: ParagraphChild[], frame: Frame): Paragraph {
  const steps = frame.level + (frame.quoted ? 1 : 0);

  return new Paragraph({
    children,
    ...(steps > 0 ? { indent: { left: INDENT_STEP * steps } } : {}),
    ...(frame.quoted ? { border: RULE } : {}),
  });
}

// What starts an item's first line besides the bullet: its number in an
// ordered list, and its box in a task list.
interface Item {
  node: List;
  entry: ListItem;
  index: number;
}

function marker({ node, entry, index }: Item): ParagraphChild[] {
  const ret: ParagraphChild[] = [];

  if (node.ordered) {
    ret.push(new TextRun(`${(node.start ?? 1) + index}. `));
  }

  if (typeof entry.checked === "boolean") {
    ret.push(new TextRun(entry.checked ? "☑ " : "☐ "));
  }

  return ret;
}

function firstLine(item: Item, runs: ParagraphChild[], frame: Frame): Paragraph {
  const children = [...marker(item), ...runs];

  return item.node.ordered
    ? new Paragraph({ indent: { left: INDENT_STEP * (frame.level + 1) }, children })
    : new Paragraph({ bullet: { level: frame.level }, children });
}

// A list item's first paragraph carries the bullet or number; anything after
// it, and any list inside it, sits one step in.
function list(node: List, writing: Writing, frame: Frame): Block[] {
  return node.children.flatMap((entry, index) =>
    entry.children.flatMap((child, at) => {
      if (child.type !== "paragraph" || at > 0) {
        return blocksOf(child, writing, { ...frame, level: frame.level + 1 });
      }

      const runs = child.children.flatMap((span) => runsOf(span, writing));

      return [firstLine({ node, entry, index }, runs, frame)];
    }),
  );
}

function table(node: MdTable, writing: Writing): Block[] {
  const rows = node.children.map(
    (row, index) =>
      new TableRow({
        tableHeader: index === 0,
        children: row.children.map(
          (cell) =>
            new TableCell({
              children: [
                new Paragraph({
                  children: cell.children.flatMap((span) =>
                    runsOf(span, writing, { bold: index === 0 }),
                  ),
                }),
              ],
            }),
        ),
      }),
  );

  return [new Table({ rows, width: { size: FULL_WIDTH, type: WidthType.PERCENTAGE } })];
}

// Lines kept as written, one break between each: code, and anything the editor
// keeps verbatim that has no shape of its own here.
function lines(value: string, frame: Frame, font?: string): Block[] {
  const runs = value
    .split("\n")
    .map((line, index) => new TextRun({ text: line, font, break: index === 0 ? 0 : 1 }));

  return [paragraph(runs, frame)];
}

function asWritten(node: Nodes, writing: Writing, frame: Frame): Block[] {
  const start = node.position?.start.offset;
  const end = node.position?.end.offset;

  return start === undefined || end === undefined
    ? []
    : lines(writing.source.slice(start, end), frame);
}

function directive(node: ContainerDirective | LeafDirective, writing: Writing, frame: Frame) {
  const card = cardOf(node, writing.source, "entry");

  return card ? cardParagraphs(card, writing) : asWritten(node, writing, frame);
}

function inline(node: MdParagraph | Heading, writing: Writing): ParagraphChild[] {
  return node.children.flatMap((span) => runsOf(span, writing));
}

// The blocks with no blocks inside them.
function leafBlocks(node: Content, writing: Writing, frame: Frame): Block[] {
  switch (node.type) {
    case "code":
      return lines(node.value, frame, CODE_FONT);
    case "thematicBreak":
      return [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun(BREAK)] })];
    case "containerDirective":
    case "leafDirective":
      return directive(node, writing, frame);
    default:
      return asWritten(node, writing, frame);
  }
}

/** One block of an entry, as what Word holds for it. */
export function blocksOf(node: Content, writing: Writing, frame: Frame = TOP): Block[] {
  switch (node.type) {
    case "paragraph":
      return [paragraph(inline(node, writing), frame)];
    case "heading":
      return [
        new Paragraph({ heading: HEADINGS[node.depth - 1], children: inline(node, writing) }),
      ];
    case "blockquote":
      return node.children.flatMap((child) => blocksOf(child, writing, { ...frame, quoted: true }));
    case "list":
      return list(node, writing, frame);
    case "table":
      return table(node, writing);
    default:
      return leafBlocks(node, writing, frame);
  }
}
