import { authorKey, matches, type Resonance } from "./collect";

/** Ways to narrow the page; each is set aside by its empty value. */
export interface Filters {
  kind: "all" | "quote" | "lyrics";
  /** An author, by key. */
  author: string | null;
  /** One card, by key: picked from what is returned to. */
  card: string | null;
  query: string;
}

export const NO_FILTERS: Filters = { kind: "all", author: null, card: null, query: "" };

export function isFiltered(filters: Filters): boolean {
  return (
    filters.kind !== "all" ||
    filters.author !== null ||
    filters.card !== null ||
    filters.query.trim() !== ""
  );
}

export function picked(resonances: Resonance[], filters: Filters): Resonance[] {
  return resonances.filter(
    (resonance) =>
      (filters.kind === "all" || resonance.card.name === filters.kind) &&
      (filters.author === null || authorKey(resonance.card.by) === filters.author) &&
      (filters.card === null || resonance.key === filters.card) &&
      matches(resonance, filters.query),
  );
}
