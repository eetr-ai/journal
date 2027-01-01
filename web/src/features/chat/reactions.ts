import { isIcon } from "@/features/entries/rules";
import type { Speaker } from "./types";

/**
 * A reaction: one emoji the journal puts on what the reader said.
 *
 * It travels inside the reply, as `::react{emoji="👍"}`, so the stored
 * conversation keeps it, sealed with the words, and a reopened one shows it
 * again. It is never part of the answer: the tag is always taken out, and shown
 * only when what it holds is a single emoji.
 *
 * Matched anywhere rather than on a line of its own, because a reply that
 * stopped to use a tool is joined to what came before with nothing in between.
 */

const TAG = /:{2,3}react\{\s*emoji=["']?([^"'}\n]*)["']?\s*\}/gu;

// Lines with nothing on them before the answer starts. Not its own indentation,
// which Markdown reads.
const BLANK_START = /^(?:[ \t]*\n)+|^\s+$/u;

// The end of a reply that could still become the tag.
const COMING = /:(?::{1,2}(?:r(?:e(?:a(?:c(?:t(?:\{[^}\n]*)?)?)?)?)?)?)?$/u;

export interface SplitReply {
  /** One emoji, or empty for none. */
  emoji: string;
  /** The reply without its reaction. */
  text: string;
}

export function splitReaction(reply: string): SplitReply {
  const emoji = [...reply.matchAll(TAG)]
    .map((found) => found[1].trim())
    .find((held) => held !== "" && isIcon(held));

  return { emoji: emoji ?? "", text: reply.replaceAll(TAG, "").replace(BLANK_START, "") };
}

/** A reply mid-stream, short of a tag that is still arriving. */
export function withoutUnfinishedReaction(reply: string): string {
  return reply.replace(COMING, "");
}

interface Said {
  from: Speaker;
  text: string;
}

/**
 * The reaction to the turn at `at`, or empty: the first one in the replies that
 * come before the reader speaks again. For now a reaction lands on the last
 * thing said before the reply, so when two messages share one reply it is on
 * the second.
 */
export function reactionTo(turns: Said[], at: number): string {
  for (let next = at + 1; next < turns.length && turns[next].from === "journal"; next += 1) {
    const { emoji } = splitReaction(turns[next].text);

    if (emoji !== "") {
      return emoji;
    }
  }

  return "";
}
