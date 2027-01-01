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

/**
 * How full the conversation's context is: a ring and a percentage in a bar, and
 * on a phone a row that also says what the number means.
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
    <div
      className={`flex shrink-0 items-center gap-1.5 text-xs max-md:min-h-11 max-md:gap-3 max-md:px-3 max-md:py-2 ${percent >= NEARLY_FULL ? "text-accent" : "text-muted"}`}
      title={`${used}. ${detail}`}
    >
      <Ring percent={percent} />
      <span aria-hidden className="tabular-nums max-md:hidden">
        {percent}%
      </span>
      <span className="md:sr-only">
        <span className="block text-sm text-foreground">{used}</span>
        <span className="block">{detail}</span>
      </span>
    </div>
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
