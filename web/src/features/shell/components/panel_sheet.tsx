"use client";

import { useEffect } from "react";
import { useSearch } from "@/features/entries/search_state";
import { ShellActionType, useShell } from "../shell_state";

export type SheetVariant = "drawer" | "entry";

/**
 * Where each panel sits at each size, and how it gets there. This table is the
 * whole responsive story: everywhere else a panel is just a panel.
 *
 * Two sizes, not three: the conversation alone with both panels as covers, or
 * all three as columns. There is no width at which one of them is a column and
 * the other is lying over it.
 *
 * A cover has the whole screen, and so carries its own way out: whatever raised
 * it is underneath.
 *
 * Open and closed are `hidden` and `flex` rather than a transform alone,
 * because the breakpoint class then beats `hidden` on its own — a docked panel
 * is visible whatever the flag says, so nothing has to measure the window. It
 * also takes a closed panel out of the tab order and the accessibility tree for
 * free, which a transform would leave behind for a keyboard to walk into.
 *
 * The stored width is a basis the entry may shrink from, and the drawer holds
 * its own. A number chosen on a wide screen is not a promise that the
 * conversation between them can be squeezed to nothing to keep it. Where the
 * reader put the entry in the middle, or left it alone, it gives that basis up
 * and takes the room instead.
 *
 * `display` is not an animatable property, which is what `transition-discrete`
 * is for: it holds the panel displayed until the slide has finished rather than
 * cutting it away at the first frame. The docked sizes undo both the transform
 * and the transition, because there the flags mean nothing and a column has
 * nowhere to slide in from.
 */
const SHEET: Record<SheetVariant, { docked: string; open: string; shut: string }> = {
  drawer: {
    docked:
      "absolute inset-y-0 left-0 z-40 w-[85vw] max-w-xs shadow-xl starting:-translate-x-full md:static md:z-auto md:flex md:w-64 md:max-w-none md:shrink-0 md:translate-x-0 md:shadow-none md:transition-none",
    open: "flex translate-x-0",
    shut: "hidden -translate-x-full",
  },
  entry: {
    docked:
      "absolute inset-0 z-20 starting:translate-y-full md:static md:inset-auto md:z-auto md:flex md:min-w-64 md:basis-(--today-width) md:grow-0 md:shrink md:translate-y-0 md:transition-none md:layout-writing:order-1 md:layout-writing:grow md:layout-writing:basis-0 md:layout-focus:grow md:layout-focus:basis-0",
    open: "flex translate-y-0",
    shut: "hidden translate-y-full",
  },
};

const MOTION =
  "transition-[display,transform] transition-discrete duration-200 ease-out motion-reduce:transition-none";

/** Docked, there is no backdrop. The drawer's goes over an entry that is up. */
const SCRIM: Record<SheetVariant, string> = {
  drawer: "z-30 md:hidden",
  entry: "z-10 md:hidden",
};

const SCRIM_MOTION =
  "transition-[display,opacity] transition-discrete duration-200 ease-out starting:opacity-0 motion-reduce:transition-none";

export interface PanelSheetOptions {
  variant: SheetVariant;
  label: string;
  children: React.ReactNode;
}

export default function PanelSheet(options: PanelSheetOptions) {
  const { state, dispatch } = useShell();
  const search = useSearch();
  const open = state[options.variant];
  const sheet = SHEET[options.variant];
  // Escape is for whatever is on top: the drawer goes over the entry, and a
  // search and its answer go over both.
  const searching = state.searching || search.state.status !== "idle";
  const onTop = open && !searching && (options.variant === "drawer" || !state.drawer);

  useEffect(() => {
    if (!onTop) {
      return;
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        dispatch({ type: ShellActionType.Dismissed });
      }
    }

    document.addEventListener("keydown", onKeyDown);

    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onTop, dispatch]);

  return (
    <>
      {/* Rendered whether or not it is up, so that it has somewhere to fade
          back to: an element removed from the tree cannot transition out. */}
      <button
        aria-hidden={!open}
        aria-label={options.label}
        className={`absolute inset-0 cursor-default bg-black/40 ${
          open ? "block opacity-100" : "hidden opacity-0"
        } ${SCRIM_MOTION} ${SCRIM[options.variant]}`}
        onClick={() => dispatch({ type: ShellActionType.Dismissed })}
        tabIndex={-1}
        type="button"
      />
      <div className={`${open ? sheet.open : sheet.shut} ${MOTION} ${sheet.docked}`}>
        {options.children}
      </div>
    </>
  );
}
