import type { Kept } from "./extract";

/**
 * What has stayed with someone: every card they kept, folded so the same words
 * kept on many days are one line with every day beside it.
 *
 * Two cards are the same when their words and who they are by match once case,
 * spacing and punctuation are set aside; where they came from is not part of
 * it, so the same line attributed to one source and then another stays one.
 */

/** A day a card was kept on, and the entry that keeps it. */
export interface Use {
  entryId: string;
  date: string;
}

export interface Resonance {
  key: string;
  /** The most recent way it was written. */
  card: Kept;
  /** Newest first. */
  uses: Use[];
}

export interface Author {
  name: string;
  /** How many kept cards are theirs, counting every day each was kept. */
  count: number;
}

export type Order = "recent" | "often" | "author";

/** A card found in one entry. */
export interface Found {
  card: Kept;
  use: Use;
}

// Marks and punctuation go without leaving a gap, so "don't" and "dont" match;
// what separated words still separates them.
function normal(text: string): string {
  return text
    .toLocaleLowerCase()
    .normalize("NFKD")
    .replaceAll(/[\p{M}\p{P}\p{S}]+/gu, "")
    .replaceAll(/\s+/gu, " ")
    .trim();
}

function words(card: Kept): string {
  return card.name === "quote" ? card.text : card.lines.join(" ");
}

export function keyOf(card: Kept): string {
  return `${card.name}|${normal(card.by)}|${normal(words(card))}`;
}

const newestFirst = (left: Use, right: Use) => right.date.localeCompare(left.date);

// Keeps one use per entry, and the card as it was written on the newest day.
function fold(held: Resonance, card: Kept, use: Use): void {
  if (held.uses.some((seen) => seen.entryId === use.entryId)) {
    return;
  }

  if (held.uses.every((seen) => use.date > seen.date)) {
    held.card = card;
  }

  held.uses.push(use);
}

/** Folds what was found into one line per card, each with its days newest first. */
export function collect(found: Found[]): Resonance[] {
  const ret = new Map<string, Resonance>();

  for (const { card, use } of found) {
    const key = keyOf(card);
    const held = ret.get(key);

    if (held) {
      fold(held, card, use);
    } else {
      ret.set(key, { key, card, uses: [use] });
    }
  }

  return [...ret.values()].map((resonance) => ({
    ...resonance,
    uses: resonance.uses.toSorted(newestFirst),
  }));
}

const ORDERS: Record<Order, (left: Resonance, right: Resonance) => number> = {
  recent: (left, right) => right.uses[0].date.localeCompare(left.uses[0].date),
  often: (left, right) => right.uses.length - left.uses.length || ORDERS.recent(left, right),
  author: (left, right) => left.card.by.localeCompare(right.card.by) || ORDERS.recent(left, right),
};

export function ordered(resonances: Resonance[], order: Order): Resonance[] {
  return resonances.toSorted(ORDERS[order]);
}

/** Who someone keeps coming back to, most kept first. */
export function authors(resonances: Resonance[]): Author[] {
  const counts = new Map<string, Author>();

  for (const resonance of resonances) {
    const key = normal(resonance.card.by);
    const held = counts.get(key) ?? { name: resonance.card.by, count: 0 };
    counts.set(key, { ...held, count: held.count + resonance.uses.length });
  }

  return [...counts.values()].toSorted(
    (left, right) => right.count - left.count || left.name.localeCompare(right.name),
  );
}

/** Whether a search finds this card: in its words, who it is by, or where it is from. */
export function matches(resonance: Resonance, query: string): boolean {
  const wanted = normal(query);
  const { card } = resonance;
  const from = card.name === "quote" ? card.source : card.title;

  return wanted === "" || normal(`${words(card)} ${card.by} ${from}`).includes(wanted);
}

/** How many different days a card was kept on: two entries on one day are one return. */
export function daysOf(resonance: Resonance): number {
  return new Set(resonance.uses.map((use) => use.date)).size;
}

/** The cards kept on more than one day, kept on most days first: what someone returns to. */
export function returnedTo(resonances: Resonance[]): Resonance[] {
  return resonances
    .filter((resonance) => daysOf(resonance) > 1)
    .toSorted((left, right) => daysOf(right) - daysOf(left) || ORDERS.recent(left, right));
}

/** How a card begins, to name it where there is no room for all of it. */
export function openingOf(card: Kept, length: number): string {
  // Cut by what a reader sees as one character, so an emoji is never halved.
  const all = [...new Intl.Segmenter().segment(words(card).trim())].map((part) => part.segment);

  return all.length <= length ? all.join("") : `${all.slice(0, length).join("").trimEnd()}…`;
}

/** The key an author is matched on, so a filter picks out every spelling of them. */
export function authorKey(name: string): string {
  return normal(name);
}
