"use client";

import { ArrowsOutSimpleIcon } from "@phosphor-icons/react";
import { WIDGET_BUTTON } from "./widget_frame";

const ICON_SIZE = 14;

/** Opens a card's picture large. */
export default function ExpandButton(options: { label: string; onExpand: () => void }) {
  return (
    <button
      className={`${WIDGET_BUTTON} flex items-center gap-1.5`}
      onClick={options.onExpand}
      type="button"
    >
      <ArrowsOutSimpleIcon aria-hidden size={ICON_SIZE} />
      {options.label}
    </button>
  );
}
