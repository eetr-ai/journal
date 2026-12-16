"use client";

import { useEffect, useState } from "react";
import { CheckIcon, CopyIcon } from "@phosphor-icons/react";

export interface CopyButtonOptions {
  /** What lands on the clipboard: the words and who they are by. */
  text: string;
  copy: string;
  copied: string;
}

const ICON_SIZE = 16;
// Long enough to see the tick, short enough to copy again.
const SHOWN_MS = 1500;

/**
 * Puts a card's words on the clipboard. useState because whether it just
 * copied belongs to this button and nothing else.
 */
export default function CopyButton(options: CopyButtonOptions) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return undefined;
    }

    const timer = setTimeout(() => setCopied(false), SHOWN_MS);

    return () => clearTimeout(timer);
  }, [copied]);

  const label = copied ? options.copied : options.copy;

  return (
    <button
      aria-label={label}
      className="tap-target -my-1 ml-auto shrink-0 rounded p-1 text-muted hover:bg-surface-muted hover:text-foreground"
      onClick={() =>
        void navigator.clipboard.writeText(options.text).then(
          () => setCopied(true),
          () => setCopied(false),
        )
      }
      title={label}
      type="button"
    >
      {copied ? (
        <CheckIcon aria-hidden className="text-brand" size={ICON_SIZE} />
      ) : (
        <CopyIcon aria-hidden size={ICON_SIZE} />
      )}
    </button>
  );
}
