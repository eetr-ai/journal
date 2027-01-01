import { percentUsed, type ContextUse } from "../context_use";
import { format } from "@/i18n/format";
import type { Dictionary } from "@/i18n/en";
import type { Locale } from "@/i18n/config";

// Where it starts to matter that the older part will soon be summarized.
const NEARLY_FULL = 80;

export interface ContextGaugeOptions {
  use: ContextUse;
  t: Dictionary;
  locale: Locale;
}

// Only ever see-through, never hidden, so a screen reader has it throughout.
const EXPLANATION =
  "md:pointer-events-none md:absolute md:top-full md:right-0 md:z-10 md:mt-2 md:w-64 md:rounded-lg md:border md:border-border md:bg-surface md:p-3 md:text-muted md:opacity-0 md:shadow-lg md:transition-opacity md:group-hover:opacity-100 md:group-focus:opacity-100";

/**
 * How full the conversation's context is: a ring and a percentage in a bar,
 * explained when it is pointed at or focused. On a phone, a row that always
 * says what the number means.
 */
export default function ContextGauge(options: ContextGaugeOptions) {
  const t = options.t.chat.context;
  const percent = percentUsed(options.use);
  const count = new Intl.NumberFormat(options.locale);
  const used = format(t.used, { percent: String(percent) });
  const detail = format(t.detail, {
    used: count.format(options.use.used),
    max: count.format(options.use.max),
  });

  return (
    <button
      className={`group relative flex shrink-0 items-center gap-1.5 text-left text-xs max-md:min-h-11 max-md:gap-3 max-md:px-3 max-md:py-2 md:rounded md:p-1 ${percent >= NEARLY_FULL ? "text-accent" : "text-muted"}`}
      type="button"
    >
      <Ring percent={percent} />
      <span aria-hidden className="tabular-nums max-md:hidden">
        {percent}%
      </span>
      <span className={EXPLANATION}>
        <span className="block text-sm text-foreground">{used}</span>
        <span className="block">{detail}</span>
      </span>
    </button>
  );
}

// pathLength makes the dash a percentage whatever the radius.
function Ring(options: { percent: number }) {
  return (
    <svg aria-hidden className="size-4 shrink-0 -rotate-90" fill="none" viewBox="0 0 16 16">
      <circle className="stroke-border" cx="8" cy="8" r="6" strokeWidth="2.5" />
      <circle
        cx="8"
        cy="8"
        pathLength="100"
        r="6"
        stroke="currentColor"
        strokeDasharray={`${options.percent} 100`}
        strokeWidth="2.5"
      />
    </svg>
  );
}
