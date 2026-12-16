"use client";

import { authorKey, type Author } from "../collect";
import { format } from "@/i18n/format";
import type { QuotesDictionary } from "@/i18n/en_quotes";

export interface AuthorStripOptions {
  authors: Author[];
  /** The author picked, by key; null for everyone. */
  picked: string | null;
  onPick: (key: string | null) => void;
  labels: QuotesDictionary;
}

// Size is the one channel here, and it means how often: the author kept most
// is the largest, and the steps are even fractions of that.
const SIZES = ["text-xs", "text-sm", "text-base", "text-lg"];

function sizeOf(count: number, most: number): string {
  const step = Math.ceil((count / most) * SIZES.length) - 1;

  return SIZES[Math.max(0, step)];
}

const CHIP = "rounded-full border px-2.5 py-0.5 leading-snug transition";

/** Who someone keeps coming back to, as chips sized by how often. */
export default function AuthorStrip(options: AuthorStripOptions) {
  const most = options.authors[0]?.count ?? 1;

  return (
    <section aria-label={options.labels.authors} className="flex flex-col gap-2">
      <h3 className="text-xs font-medium uppercase tracking-wide text-muted">
        {options.labels.authors}
      </h3>
      <div className="flex flex-wrap items-baseline gap-1.5">
        <button
          aria-pressed={options.picked === null}
          className={`${CHIP} text-xs ${options.picked === null ? "border-brand text-brand-strong" : "border-border text-muted hover:text-foreground"}`}
          onClick={() => options.onPick(null)}
          type="button"
        >
          {options.labels.everyone}
        </button>
        {options.authors.map((author) => {
          const key = authorKey(author.name);
          const picked = options.picked === key;

          return (
            <button
              aria-label={format(options.labels.authorCount, {
                name: author.name,
                count: String(author.count),
              })}
              aria-pressed={picked}
              className={`${CHIP} ${sizeOf(author.count, most)} ${picked ? "border-brand bg-surface-muted text-brand-strong" : "border-border hover:border-brand"}`}
              key={key}
              onClick={() => options.onPick(picked ? null : key)}
              type="button"
            >
              {author.name}
            </button>
          );
        })}
      </div>
    </section>
  );
}
