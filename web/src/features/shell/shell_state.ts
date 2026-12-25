"use client";

import { createContext, type Dispatch } from "react";
import { useContextNullSafe, type ReducerAction } from "@eetr/react-reducer-utils";

/**
 * Which of the two side panels is raised over the conversation.
 *
 * This does not know how wide the window is, and must not learn: where both
 * panels are docked the stylesheet ignores these flags entirely, so there is
 * one set of rules for every size and no media query in any of the components
 * that read them.
 *
 * The drawer goes over the entry and comes off it again, so looking for
 * something and not finding it leaves the reader where they were.
 */

export interface ShellUiState {
  drawer: boolean;
  entry: boolean;
  /** The box you type a question into, over whatever you were reading. */
  searching: boolean;
}

export enum ShellActionType {
  DrawerToggled = "drawerToggled",
  EntryToggled = "entryToggled",
  EntryRaised = "entryRaised",
  SearchOpened = "searchOpened",
  SearchClosed = "searchClosed",
  Dismissed = "dismissed",
}

export type ShellAction = ReducerAction<ShellActionType>;

export function initialShellState(): ShellUiState {
  return { drawer: false, entry: false, searching: false };
}

const handlers: Record<ShellActionType, (state: ShellUiState) => ShellUiState> = {
  [ShellActionType.DrawerToggled]: (state) => ({
    ...state,
    searching: false,
    drawer: !state.drawer,
  }),

  [ShellActionType.EntryToggled]: (state) => ({ ...initialShellState(), entry: !state.entry }),

  // Opening an entry from the drawer: the panel that shows it has to come up,
  // and the list that was covering it has to go away.
  [ShellActionType.EntryRaised]: () => ({ ...initialShellState(), entry: true }),

  // Asking puts the drawer away as well. The answer lands behind this box, and a
  // drawer still up would be sitting on top of it.
  [ShellActionType.SearchOpened]: (state) => ({ ...state, drawer: false, searching: true }),

  [ShellActionType.SearchClosed]: (state) => ({ ...state, searching: false }),

  // Whichever is on top, and only that one.
  [ShellActionType.Dismissed]: (state) =>
    state.drawer ? { ...state, drawer: false } : initialShellState(),
};

export function shellReducer(state: ShellUiState, action: ShellAction): ShellUiState {
  return handlers[action.type]?.(state) ?? state;
}

export const ShellStateContext = createContext<ShellUiState | null>(null);
export const ShellDispatchContext = createContext<Dispatch<ShellAction> | null>(null);

export function useShell() {
  return {
    state: useContextNullSafe(ShellStateContext),
    dispatch: useContextNullSafe(ShellDispatchContext),
  };
}
