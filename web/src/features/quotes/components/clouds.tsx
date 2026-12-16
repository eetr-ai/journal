"use client";

import Cloud from "./cloud";
import { authorKey, authors, openingOf, returnedTo, type Resonance } from "../collect";
import { format } from "@/i18n/format";
import type { QuotesDictionary } from "@/i18n/en_quotes";

export interface CloudsOptions {
  all: Resonance[];
  /** The author picked, by key. */
  author: string | null;
  /** The card picked, by key. */
  card: string | null;
  onAuthor: (key: string | null) => void;
  onCard: (key: string | null) => void;
  labels: QuotesDictionary;
}

// Enough of a line to know it by, short enough that a dozen fit a screen.
const OPENING_CHARS = 44;
// The cloud is for what stands out; past this many it is a second list.
const MOST_RETURNS = 12;

/**
 * Two ways to see what keeps coming back: the words kept on more than one day,
 * and who they are by. Each is a filter as well as a picture.
 */
export default function Clouds(options: CloudsOptions) {
  const t = options.labels;
  const returns = returnedTo(options.all).slice(0, MOST_RETURNS);

  return (
    <div className={`grid gap-5 ${returns.length > 0 ? "lg:grid-cols-2" : ""}`}>
      {returns.length > 0 && (
        <Cloud
          itemClass="font-serif"
          items={returns.map((resonance) => {
            const start = openingOf(resonance.card, OPENING_CHARS);
            const count = String(resonance.uses.length);

            return {
              key: resonance.key,
              label: start,
              spoken: format(t.returnCount, { start, count }),
              count: resonance.uses.length,
            };
          })}
          onPick={options.onCard}
          picked={options.card}
          title={t.returns}
        />
      )}
      <Cloud
        everyone={t.everyone}
        items={authors(options.all).map((author) => ({
          key: authorKey(author.name),
          label: author.name,
          spoken: format(t.authorCount, { name: author.name, count: String(author.count) }),
          count: author.count,
        }))}
        onPick={options.onAuthor}
        picked={options.author}
        title={t.authors}
      />
    </div>
  );
}
