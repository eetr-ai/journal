import "server-only";
import { auth } from "@/auth";
import { isArchiveCursor, type ArchivePage } from "./archive";
import { entriesClient } from "./client";

export type ArchiveOutcome = { kind: "page"; page: ArchivePage } | { kind: "failed" };

/**
 * One page of everything this person has written, sealed. The subject is the
 * session's; the cursor is checked for shape and nothing else.
 */
export async function archivePage(cursor: unknown): Promise<ArchiveOutcome> {
  const subject = (await auth())?.user?.subject;

  if (!subject || !isArchiveCursor(cursor)) {
    return { kind: "failed" };
  }

  try {
    return { kind: "page", page: await entriesClient.archive(subject, cursor) };
  } catch {
    return { kind: "failed" };
  }
}
