"use client";

import { createContext, useContext, type ReactNode } from "react";
import { TrashIcon } from "@phosphor-icons/react";

/** Taking a card out of where it is kept, when the place holding it allows that. */
export interface CardRemove {
  label: string;
  onRemove: () => void;
}

export const CardRemoveContext = createContext<CardRemove | null>(null);

export function useCardRemove(): CardRemove | null {
  return useContext(CardRemoveContext);
}

const ICON_SIZE = 16;

/** The look every corner control shares, so they sit as one row. */
export const CORNER_BUTTON =
  "tap-target shrink-0 rounded p-1 text-muted hover:bg-surface-muted hover:text-foreground";

export interface CardCornerOptions {
  /** The card's own controls, before the trash. */
  children?: ReactNode;
  /** Where the row sits; the top-right corner of a padded card by default. */
  place?: string;
}

/**
 * The controls in a card's top-right corner, side by side: the card's own, then
 * a trash button wherever the card can be taken out. Nothing when there are none.
 */
export default function CardCorner(options: CardCornerOptions) {
  const remove = useCardRemove();

  if (!options.children && !remove) {
    return null;
  }

  return (
    <div
      className={`absolute flex max-w-[calc(100%-1rem)] items-center justify-end gap-0.5 ${options.place ?? "top-2 right-2"}`}
    >
      {options.children}
      {remove ? (
        <button
          aria-label={remove.label}
          className={`${CORNER_BUTTON} hover:text-accent`}
          onClick={remove.onRemove}
          title={remove.label}
          type="button"
        >
          <TrashIcon aria-hidden size={ICON_SIZE} />
        </button>
      ) : null}
    </div>
  );
}

/** How far the label has to stop short of the corner, by how many controls sit there. */
const ROOM = ["", "pr-8", "pr-16"];

export function cornerRoom(controls: number): string {
  return ROOM[Math.min(controls, ROOM.length - 1)];
}
