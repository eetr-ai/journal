import { drawConstellations } from "./constellation_picture";
import { drawDiagrams } from "./diagram_picture";
import type { WidgetsDictionary } from "@/i18n/en_widgets";
import { Document, HeadingLevel, Packer, Paragraph, TextRun } from "docx";
import remarkDirective from "remark-directive";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import type { OpenedImage } from "@/features/images/types";
import type { ExportDictionary } from "@/i18n/en_export";
import { blocksOf } from "./docx_blocks";
import { preparePictures } from "./pictures";

/**
 * One entry as a Word document, built in the browser from the words the key
 * opened. Nothing here touches the network: what goes in is already plaintext
 * in this tab, and what comes out is a Blob for the reader to keep.
 */

export interface EntryDocument {
  title: string;
  /** The day, already written out for the reader's locale. */
  day: string;
  icon: string;
  content: string;
  pictures: OpenedImage[];
  labels: ExportDictionary;
  /** How a constellation's picture is labelled. */
  constellation: WidgetsDictionary["constellation"];
}

function heading(entry: EntryDocument): Paragraph[] {
  const title = [entry.icon, entry.title].filter((part) => part !== "").join(" ");

  return [
    new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun(title)] }),
    new Paragraph({ children: [new TextRun({ text: entry.day, italics: true })] }),
  ];
}

export async function entryDocx(entry: EntryDocument): Promise<Blob> {
  const tree = unified().use(remarkParse).use(remarkGfm).use(remarkDirective).parse(entry.content);
  const writing = {
    source: entry.content,
    pictures: await preparePictures(entry.pictures),
    drawings: await drawConstellations(tree, entry.content, entry.constellation),
    diagrams: await drawDiagrams(tree, entry.content),
    labels: entry.labels,
  };
  const body = tree.children.flatMap((node) => blocksOf(node, writing));
  const document = new Document({
    title: entry.title,
    sections: [{ children: [...heading(entry), ...body] }],
  });

  return Packer.toBlob(document);
}
