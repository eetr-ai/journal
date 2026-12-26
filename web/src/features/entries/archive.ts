/**
 * The whole journal, a page at a time, for a reader that opens all of it in the
 * browser. Everything a person put into an entry, the words still sealed;
 * pictures are counted here and fetched apart.
 *
 * A cursor names the last row of the page before — its day, the instant it was
 * written to the microsecond, and its id — so a page that ends inside a busy
 * day picks up exactly where it stopped.
 */

/** One entry as the archive hands it over. `title`, `icon` and `content` are sealed. */
export interface ArchivedEntry {
  id: string;
  /** YYYY-MM-DD. */
  date: string;
  title: string;
  icon: string;
  content: string;
  bookmarked: boolean;
  createdAt: string;
  updatedAt: string;
  /** How many pictures are kept with it. */
  pictures: number;
}

export interface ArchivePage {
  entries: ArchivedEntry[];
  /** The cursor for the page after this one; empty on the last. */
  next: string;
}

export type ArchiveOutcome = { kind: "page"; page: ArchivePage } | { kind: "failed" };

export interface ArchivedEntryEntity {
  id: string;
  entry_date: string;
  title: string;
  icon: string;
  content: string;
  bookmarked: boolean;
  created_at: string;
  updated_at: string;
  pictures: number;
}

export interface ArchivePageEntity {
  entries: ArchivedEntryEntity[];
  next: string;
}

export function archivePageFromEntity(entity: ArchivePageEntity): ArchivePage {
  return {
    entries: entity.entries.map((entry) => ({
      id: entry.id,
      date: entry.entry_date,
      title: entry.title,
      icon: entry.icon,
      content: entry.content,
      bookmarked: entry.bookmarked,
      createdAt: entry.created_at,
      updatedAt: entry.updated_at,
      pictures: entry.pictures,
    })),
    next: entity.next,
  };
}

const CURSOR =
  /^\d{4}-\d{2}-\d{2}\|\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}\|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/u;

/** Empty for the first page, or a cursor the archive handed out. Shape only. */
export function isArchiveCursor(value: unknown): value is string {
  return value === "" || (typeof value === "string" && CURSOR.test(value));
}
