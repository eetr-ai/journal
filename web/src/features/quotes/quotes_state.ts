"use client";

import type { ReducerAction } from "@eetr/react-reducer-utils";
import type { Found } from "./collect";

/**
 * Reading back through the whole journal for what it keeps: page by page, each
 * opened in the browser, until the last one or a failure. What was found on
 * the pages before a failure stays on screen.
 */

export type QuotesStatus = "reading" | "done" | "failed";

export interface QuotesUiState {
  status: QuotesStatus;
  found: Found[];
  /** How many entries have been read so far. */
  read: number;
}

export enum QuotesActionType {
  Started = "started",
  Paged = "paged",
  Finished = "finished",
  Failed = "failed",
}

export type QuotesAction = ReducerAction<QuotesActionType>;

export interface Page {
  found: Found[];
  read: number;
}

export const INITIAL_QUOTES_STATE: QuotesUiState = {
  status: "reading",
  found: [],
  read: 0,
};

const handlers: Record<
  QuotesActionType,
  (state: QuotesUiState, action: QuotesAction) => QuotesUiState
> = {
  // A read that starts again starts from nothing, rather than counting twice.
  [QuotesActionType.Started]: () => INITIAL_QUOTES_STATE,
  [QuotesActionType.Paged]: (state, action) => {
    const page = action.data as Page;

    return {
      ...state,
      found: [...state.found, ...page.found],
      read: state.read + page.read,
    };
  },
  [QuotesActionType.Finished]: (state) => ({ ...state, status: "done" }),
  [QuotesActionType.Failed]: (state) => ({ ...state, status: "failed" }),
};

export function quotesReducer(state: QuotesUiState, action: QuotesAction): QuotesUiState {
  return handlers[action.type]?.(state, action) ?? state;
}
