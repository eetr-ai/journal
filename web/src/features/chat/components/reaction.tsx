import { format } from "@/i18n/format";
import type { Dictionary } from "@/i18n/en";

export interface ReactionOptions {
  /** One emoji, or empty for no reaction. */
  emoji: string;
  /** Whether there is a bubble above for it to sit on the edge of. */
  overlaps: boolean;
  t: Dictionary;
}

/** The journal's emoji on something the reader said. */
export default function Reaction(options: ReactionOptions) {
  if (options.emoji === "") {
    return null;
  }

  return (
    <span
      className={`relative mr-3 rounded-full border border-border bg-surface px-1.5 py-0.5 text-sm leading-none shadow-sm motion-safe:animate-rise-in ${
        options.overlaps ? "-mt-3" : ""
      }`}
    >
      <span className="sr-only">{format(options.t.chat.reacted, { emoji: options.emoji })}</span>
      <span aria-hidden>{options.emoji}</span>
    </span>
  );
}
