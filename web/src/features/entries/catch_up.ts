"use client";

import { recallKey } from "@/features/vault/session";
import type { IndexPass } from "./types";

/**
 * Bringing search up to date with entries it is behind on, out of the reader's
 * way: pass after pass, for as long as each gets something done.
 *
 * The key is read again for every pass, so locking the journal ends it. A pass
 * that failed ends it too, and says nothing: whatever is still behind is found
 * by the next search that asks.
 */

let running = false;

async function pass(key: string): Promise<IndexPass | null> {
  const response = await fetch("/api/entries/reindex", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ key }),
  });

  return response.ok ? ((await response.json()) as IndexPass) : null;
}

async function passes(subject: string) {
  let last: IndexPass | null;

  do {
    const key = (await recallKey(subject))?.agentKey;
    last = key ? await pass(key) : null;
  } while (last && last.indexed > 0 && last.waiting > 0);
}

/** Does nothing while an earlier call is still at it. */
export async function catchUpIndex(subject: string): Promise<void> {
  if (running) {
    return;
  }

  running = true;

  try {
    await passes(subject);
  } catch {
    // Offline, or signed out. The next search asks again.
  } finally {
    running = false;
  }
}
