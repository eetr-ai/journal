import { isEntryId } from "@/features/entries/rules";
import { constellationFrom, type Constellation } from "./constellation";
import { diagramFrom, type Diagram } from "./diagram";

/**
 * The widgets a reply may draw, and what it has to say for one to be drawn.
 *
 * The catalog is closed. The agent names a widget and hands it values; it never
 * supplies markup or code, and what it hands over is checked here before
 * anything renders. A name not listed, or a listed one whose values fail, is
 * not a widget: it stays the text the agent wrote.
 *
 * Entries are named by id, never by their words: they are fetched sealed and
 * opened in the browser, so a memory or a search hit cannot be made up and an
 * entry's text never enters the chat. Quotes and lyrics are the agent's own
 * words to show, so they carry their text, and are held to an excerpt. A
 * constellation carries names and short labels, held to a few dozen people. A
 * diagram is the one card with a language of its own: it is drawn apart from
 * the page, as an image, so what its lines say is all they can do.
 */

export type Widget =
  | { name: "memory"; id: string }
  | { name: "delete"; id: string }
  | { name: "search"; query: string; ids: string[] }
  | { name: "quote"; text: string; by: string; source: string; href: string }
  | { name: "lyrics"; title: string; by: string; lines: string[]; href: string; cut: boolean }
  | Constellation
  | Diagram;

type Attributes = Record<string, string | null | undefined>;

/** A leaf is one line, `::name{…}`; a container has a body, `:::name{…}` to `:::`. */
export type Shape = "leaf" | "container";

/**
 * Where the words being drawn live. An entry is kept, so it holds only cards
 * that still mean something when reread: a search, or whether to throw an
 * entry away, is a question asked once.
 */
export type Place = "chat" | "entry";

interface Written {
  attributes: Attributes;
  /** The lines between the fences, for a container. */
  body: string;
}

const MAX_HITS = 8;
const MAX_QUERY_CHARS = 200;
const MAX_NAME_CHARS = 160;
// About three sentences: a quote is a line worth keeping, not a passage.
const MAX_QUOTE_CHARS = 600;
// A verse or a chorus. Past that it is the song, and the link is for the song.
const MAX_LYRIC_LINES = 8;

function clip(value: string | null | undefined, max: number): string {
  const trimmed = (value ?? "").trim().replaceAll(/\s+/gu, " ");

  return trimmed.length <= max ? trimmed : `${trimmed.slice(0, max - 1).trimEnd()}…`;
}

/** A link a reader may follow: https only, or nothing. */
function linkFrom(value: string | null | undefined): string {
  try {
    const url = new URL(value ?? "");

    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

function searchFrom({ attributes }: Written): Widget | null {
  const ids = (attributes.ids ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(isEntryId);
  const query = clip(attributes.q, MAX_QUERY_CHARS);

  return ids.length > 0
    ? { name: "search", query, ids: [...new Set(ids)].slice(0, MAX_HITS) }
    : null;
}

function quoteFrom({ attributes, body }: Written): Widget | null {
  const text = clip(body, MAX_QUOTE_CHARS);
  const by = clip(attributes.by, MAX_NAME_CHARS);

  if (text === "" || by === "") {
    return null;
  }

  const source = clip(attributes.source, MAX_NAME_CHARS);

  return { name: "quote", text, by, source, href: linkFrom(attributes.href) };
}

function lyricsFrom({ attributes, body }: Written): Widget | null {
  const title = clip(attributes.title, MAX_NAME_CHARS);
  const by = clip(attributes.by, MAX_NAME_CHARS);
  // Blank lines are kept: they are where one verse ends and the next begins.
  const all = body.split("\n").map((line) => line.trim());
  const sung = all.filter((line) => line !== "");
  const lines = sung.length > MAX_LYRIC_LINES ? upTo(all, MAX_LYRIC_LINES) : all;

  if (title === "" || by === "" || sung.length === 0) {
    return null;
  }

  return {
    name: "lyrics",
    title,
    by,
    lines: trimBlank(lines),
    href: linkFrom(attributes.href),
    cut: sung.length > MAX_LYRIC_LINES,
  };
}

/** The lines up to and including the `count`th one with words in it. */
function upTo(lines: string[], count: number): string[] {
  const ret: string[] = [];
  let seen = 0;

  for (const line of lines) {
    if (seen === count) {
      break;
    }

    ret.push(line);
    seen += line === "" ? 0 : 1;
  }

  return ret;
}

function trimBlank(lines: string[]): string[] {
  const first = lines.findIndex((line) => line !== "");
  const last = lines.findLastIndex((line) => line !== "");

  return lines.slice(first, last + 1);
}

interface Listing {
  shape: Shape;
  places: Place[];
  read: (written: Written) => Widget | null;
}

const ANYWHERE: Place[] = ["chat", "entry"];

const CATALOG: Record<string, Listing> = {
  memory: {
    shape: "leaf",
    places: ANYWHERE,
    read: ({ attributes }) =>
      isEntryId(attributes.id) ? { name: "memory", id: attributes.id } : null,
  },
  search: { shape: "leaf", places: ["chat"], read: searchFrom },
  delete: {
    shape: "leaf",
    places: ["chat"],
    read: ({ attributes }) =>
      isEntryId(attributes.id) ? { name: "delete", id: attributes.id } : null,
  },
  quote: { shape: "container", places: ANYWHERE, read: quoteFrom },
  lyrics: { shape: "container", places: ANYWHERE, read: lyricsFrom },
  constellation: { shape: "container", places: ANYWHERE, read: constellationFrom },
  mermaid: { shape: "container", places: ANYWHERE, read: diagramFrom },
};

export interface Found {
  name: string;
  shape: Shape;
  attributes: Attributes | null | undefined;
  /** The lines between the fences, for a container. */
  body?: string;
}

/** A widget, if it is in the catalog in this shape, may be drawn here, and its values hold. */
export function widgetFrom(found: Found, place: Place): Widget | null {
  const listing = Object.hasOwn(CATALOG, found.name) ? CATALOG[found.name] : undefined;

  if (listing?.shape !== found.shape || !listing.places.includes(place)) {
    return null;
  }

  return listing.read({ attributes: found.attributes ?? {}, body: found.body ?? "" });
}

// Words a tag can run on from: joined to it, or on its line before a space. What
// opens a list item or a quotation is not words, and a card may start one.
const WORDS_BEFORE = "(?<=[^\\s:`]|[^\\s`>|+*-][ \\t]+)(?<!^(?:[ \\t>+*-]*\\d+[.)])+[ \\t]+)";
const TAG_ENDING_LINE = `:{2,3}(?:${Object.keys(CATALOG).join("|")})\\{[^}\\n]*\\}[ \\t]*$`;
const RUN_ON_TAG = new RegExp(`${WORDS_BEFORE}(?=${TAG_ENDING_LINE})`, "gmu");

/**
 * A reply with every card on lines of its own. One that stopped to use a tool is
 * joined to what came before with nothing in between, and a card is only a card
 * at the start of a line. A tag with more words after it is left as text.
 */
export function withCardsApart(text: string): string {
  return text.replaceAll(RUN_ON_TAG, "\n\n");
}

// The end of the text, when it could be a tag still arriving: colons, a name,
// and braces not yet closed.
const TRAILING_TAG = /(?<!:):{2,3}([a-z][\w-]*)(\{[^}\n]*)?$/u;

const WHOLE_ONLY_OPENING = /(?:^|\n):::(?:constellation|mermaid)\{/gu;
const CLOSING_FENCE = /\n:::[ \t]*(?:\n|$)/u;

// Where a card that is only drawn whole begins while its closing fence is still
// to come, or -1. Half a name is somebody else, and half a diagram is an error.
function openWholeOnlyAt(text: string): number {
  for (const found of text.matchAll(WHOLE_ONLY_OPENING)) {
    if (!CLOSING_FENCE.test(text.slice(found.index + found[0].length))) {
      return found.index;
    }
  }

  return -1;
}

/**
 * A reply as far as it can be drawn mid-stream. A widget half-written is left
 * off until it is whole, rather than flashing up as source and then turning
 * into a card. Only one that can still become a widget: a name the catalog
 * does not start with is text, and text is never held back.
 *
 * A container whose opening line is whole is drawn while its body arrives, so
 * a quote or a song fills its card the way prose fills the reply. A
 * constellation and a diagram are the exceptions: they wait for their closing
 * fence.
 */
export function withoutUnfinished(text: string): string {
  const open = openWholeOnlyAt(text);

  if (open >= 0) {
    return text.slice(0, open);
  }

  const found = TRAILING_TAG.exec(text);

  if (!found) {
    return text;
  }

  const [, name, braces] = found;
  const coming = Object.keys(CATALOG).some((known) =>
    braces === undefined ? known.startsWith(name) : known === name,
  );

  return coming ? text.slice(0, found.index) : text;
}
