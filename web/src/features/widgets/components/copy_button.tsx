"use client";

import { useEffect, useState } from "react";
import { CheckIcon, CopyIcon, WarningIcon } from "@phosphor-icons/react";

export interface CopyButtonOptions {
  /** What lands on the clipboard: the words and who they are by. */
  text: string;
  copy: string;
  copied: string;
  /** Said when the browser would not take the words, with what to do instead. */
  failed: string;
}

type Outcome = "copied" | "failed" | null;

const ICON_SIZE = 16;
// Long enough to see the tick, short enough to copy again.
const SHOWN_MS = 1500;
// A failure is read rather than glanced at.
const FAILED_MS = 4000;

const ICONS = {
  copied: <CheckIcon aria-hidden className="text-brand" size={ICON_SIZE} />,
  failed: <WarningIcon aria-hidden className="text-accent" size={ICON_SIZE} />,
};

/**
 * Puts a card's words on the clipboard, and says so either way: a browser can
 * refuse the clipboard, and a button that seemed to work would leave nothing to
 * paste. useState because what just happened belongs to this button alone.
 */
export default function CopyButton(options: CopyButtonOptions) {
  const [outcome, setOutcome] = useState<Outcome>(null);

  useEffect(() => {
    if (outcome === null) {
      return undefined;
    }

    const timer = setTimeout(() => setOutcome(null), outcome === "failed" ? FAILED_MS : SHOWN_MS);

    return () => clearTimeout(timer);
  }, [outcome]);

  const label = outcome === null ? options.copy : options[outcome];

  return (
    <span className="flex min-w-0 items-center gap-1.5 text-xs">
      {outcome === "failed" && (
        <output className="min-w-0 rounded bg-surface px-1 text-right text-accent">
          {options.failed}
        </output>
      )}
      <button
        aria-label={label}
        className="tap-target shrink-0 rounded p-1 text-muted hover:bg-surface-muted hover:text-foreground"
        onClick={() =>
          void navigator.clipboard.writeText(options.text).then(
            () => setOutcome("copied"),
            () => setOutcome("failed"),
          )
        }
        title={label}
        type="button"
      >
        {outcome === null ? <CopyIcon aria-hidden size={ICON_SIZE} /> : ICONS[outcome]}
      </button>
    </span>
  );
}
