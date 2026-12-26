"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DotsThreeIcon } from "@phosphor-icons/react";
import { useDismiss } from "./use_dismiss";

const ICON_SIZE = 22;

/** An icon button in a bar that becomes a labelled row inside the menu. */
export const MORE_ITEM =
  "max-md:flex max-md:min-h-11 max-md:w-full max-md:items-center max-md:justify-start max-md:gap-3 max-md:rounded-lg max-md:px-3 max-md:text-sm max-md:text-foreground";

export interface MoreMenuOptions {
  label: string;
  children: React.ReactNode;
}

/**
 * Actions folded behind three dots on a phone, and laid out in the bar holding
 * them everywhere else. One copy of each: what is inside only changes shape.
 */
export default function MoreMenu(options: MoreMenuOptions) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  // What had focus is about to be hidden, which would drop it on the page.
  const close = useCallback(() => {
    if (panel.current?.contains(document.activeElement)) {
      trigger.current?.focus();
    }

    setOpen(false);
  }, []);
  useDismiss(box, open, close);

  // A DOM listener rather than onClick: an item can be portalled in from
  // elsewhere, and React sends its events to where it was rendered.
  useEffect(() => {
    const items = panel.current;

    items?.addEventListener("click", close);

    return () => items?.removeEventListener("click", close);
  }, [close]);

  return (
    <div className="relative md:contents" ref={box}>
      <button
        aria-expanded={open}
        aria-label={options.label}
        className="floating-control text-foreground md:hidden"
        onClick={() => setOpen(!open)}
        ref={trigger}
        type="button"
      >
        <DotsThreeIcon size={ICON_SIZE} weight="bold" />
      </button>
      <div
        className={`${open ? "flex" : "hidden"} flex-col max-md:absolute max-md:top-full max-md:right-0 max-md:mt-2 max-md:w-64 max-md:rounded-2xl max-md:border max-md:border-border max-md:bg-surface max-md:p-1.5 max-md:shadow-lg md:contents`}
        ref={panel}
      >
        {options.children}
      </div>
    </div>
  );
}
