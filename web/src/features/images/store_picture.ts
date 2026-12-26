"use client";

import type { PictureAdd } from "./types";

/**
 * Keeps a picture with a stored entry. The answer is the stored picture's id,
 * or null for anything but a stored picture. Never log the arguments.
 */
export async function storePicture(entryId: string, add: PictureAdd): Promise<string | null> {
  const response = await fetch(`/api/entries/${encodeURIComponent(entryId)}/images`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(add),
  }).catch(() => null);
  const answer = response?.ok
    ? ((await response.json().catch(() => null)) as { id?: unknown })
    : null;

  return typeof answer?.id === "string" ? answer.id : null;
}
