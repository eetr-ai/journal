"use client";

import { createContext, useContext, type ReactNode } from "react";
import { DotsSixVerticalIcon, TrashIcon } from "@phosphor-icons/react";

/** Taking a card out of where it is kept, when the place holding it allows that. */
export interface CardRemove {
  label: string;
  onRemove: () => void;
}

export const CardRemoveContext = createContext<CardRemove | null>(null);

export function useCardRemove(): CardRemove | null {
  return useContext(CardRemoveContext);
}

/** Moving a card by its grip, when the place holding it can move it. */
export interface CardMove {
  label: string;
}

export const CardMoveContext = createContext<CardMove | null>(null);

export function useCardMove(): CardMove | null {
  return useContext(CardMoveContext);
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

export interface MoveGripOptions {
  label: string;
  /** Extra classes, for a grip that sits on its own rather than in a corner row. */
  className?: string;
}

/**
 * A handle to drag by. It is a `data-drag-handle`, so a drag that starts on it
 * moves the whole block it sits in. Pointer only, for now: no key moves a block.
 */
export function MoveGrip(options: MoveGripOptions) {
  return (
    <span
      aria-label={options.label}
      className={`${CORNER_BUTTON} cursor-grab active:cursor-grabbing ${options.className ?? ""}`}
      data-drag-handle=""
      draggable
      title={options.label}
    >
      <DotsSixVerticalIcon aria-hidden size={ICON_SIZE} />
    </span>
  );
}

/**
 * The controls in a card's top-right corner, side by side: a grip wherever the
 * card can be moved, the card's own, then a trash button wherever it can be
 * taken out. Nothing when there are none.
 */
export default function CardCorner(options: CardCornerOptions) {
  const move = useCardMove();
  const remove = useCardRemove();

  if (!options.children && !remove && !move) {
    return null;
  }

  return (
    <div
      className={`absolute flex max-w-[calc(100%-1rem)] items-center justify-end gap-0.5 ${options.place ?? "top-2 right-2"}`}
    >
      {move ? <MoveGrip label={move.label} /> : null}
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
const ROOM = ["", "pr-8", "pr-16", "pr-24"];

/** How many controls the place holding a card adds to its corner: a grip, a trash. */
export function useCornerControls(): number {
  return Number(useCardMove() !== null) + Number(useCardRemove() !== null);
}

export function cornerRoom(controls: number): string {
  return ROOM[Math.min(controls, ROOM.length - 1)];
}
