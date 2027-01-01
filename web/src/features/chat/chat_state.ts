"use client";

import { createContext, type Dispatch } from "react";
import { useContextNullSafe, type ReducerAction } from "@eetr/react-reducer-utils";
import type { ContextUse } from "./context_use";
import { NO_STEPS, closedSteps, withToolFrame, type ToolFrame, type ToolStep } from "./tool_steps";
import type { Turn } from "./types";

/**
 * The chat is a managed interaction: it sends, waits, streams in, is steered
 * mid-run, is stopped part-way, and fails — and has to say which of those it is
 * in. The reducer holds all of it; the composer owns only what is typed.
 */

export type ChatStatus = "idle" | "waiting" | "streaming" | "failed" | "aborted";

export type ChatError =
  | "empty"
  | "tooLong"
  | "locked"
  | "notReady"
  | "unauthorized"
  | "unreachable"
  | "failed";

export interface ChatTurn extends Omit<Turn, "seq"> {
  /** Stable for the life of the panel, which a sequence number is not while streaming. */
  id: string;
  /**
   * The model's reasoning for this turn, as it arrived. Shown and never stored:
   * it rides on the assistant turn rather than being folded into the answer, so
   * nothing downstream of the browser ever sees it.
   */
  reasoning: string;
  /** The tools the journal reached for on this turn, while it was live. */
  tools: ToolStep[];
  /**
   * Pictures sent with this turn, as data URLs, for this session only: the
   * stored conversation is text, so a reopened one shows the words without them.
   */
  images?: string[];
}

/** What the reader sent: the words, and the pictures that went with them. */
export interface SentMessage {
  text: string;
  images: string[];
}

export interface ChatUiState {
  threadId: string;
  status: ChatStatus;
  turns: ChatTurn[];
  error: ChatError | null;
  /**
   * How full the agent's context was when the model last answered. For now null
   * until it has answered here: the record of a conversation does not hold it.
   */
  context: ContextUse | null;
  /**
   * How many transient turns this panel has minted, ever.
   *
   * Counting the list instead would reuse an id: a run that ends with nothing
   * written drops its empty turn, and the next message would mint the id that
   * turn had. Two React keys the same in one list renders the wrong text under
   * the wrong turn.
   */
  issued: number;
}

export enum ChatActionType {
  Sent = "sent",
  Opened = "opened",
  FollowUp = "followUp",
  Started = "started",
  Delta = "delta",
  Reasoning = "reasoning",
  Tool = "tool",
  Measured = "measured",
  Answered = "answered",
  Settled = "settled",
  Aborted = "aborted",
  Failed = "failed",
}

export type ChatAction = ReducerAction<ChatActionType>;

export function initialChatState(threadId: string, turns: Turn[] = []): ChatUiState {
  return {
    threadId,
    status: "idle",
    turns: turns.map(chatTurnFrom),
    error: null,
    context: null,
    issued: 0,
  };
}

export function chatTurnFrom(turn: Turn): ChatTurn {
  return {
    id: `t${turn.seq}`,
    from: turn.from,
    text: turn.text,
    at: turn.at,
    reasoning: "",
    tools: NO_STEPS,
  };
}

function said(from: Turn["from"], id: string, text: string, images?: string[]): ChatTurn {
  return {
    id,
    from,
    text,
    at: new Date().toISOString(),
    reasoning: "",
    tools: NO_STEPS,
    ...(images && images.length > 0 ? { images } : {}),
  };
}

/** The journal's turn is always the last one while a run is in flight. */
function withStreamingTurn(state: ChatUiState, change: (turn: ChatTurn) => ChatTurn): ChatUiState {
  if (state.turns.length === 0) {
    return state;
  }

  const turns = [...state.turns];
  const last = turns.length - 1;
  turns[last] = change(turns[last]);

  return { ...state, turns };
}

/**
 * A run that ended without producing anything leaves no empty turn behind: it
 * would go on saying "thinking" underneath a notice saying it had stopped. A
 * turn with text or tool steps in it stays — a part-answer is still an answer,
 * and what was tried is worth seeing — and any call it was still waiting on is
 * marked as not coming back.
 */
function ended(state: ChatUiState): ChatUiState {
  const last = state.turns.at(-1);

  if (!last || last.from !== "journal") {
    return state;
  }

  if (last.text !== "" || last.tools.length > 0) {
    return withStreamingTurn(state, (turn) => ({ ...turn, tools: closedSteps(turn.tools) }));
  }

  return { ...state, turns: state.turns.slice(0, -1) };
}

/**
 * A handler per action rather than one switch: the set grew past what a single
 * function should branch on, and adding a case should not mean editing one.
 */
const handlers: Record<ChatActionType, (state: ChatUiState, action: ChatAction) => ChatUiState> = {
  [ChatActionType.Sent]: (state, action) => {
    // The two ids share the number and differ by prefix, so neither depends on
    // the other having been counted.
    const at = state.issued;
    const sent = action.data as SentMessage;

    return {
      ...state,
      status: "waiting",
      error: null,
      issued: at + 1,
      turns: [
        ...state.turns,
        said("you", `q${at}`, sent.text, sent.images),
        // The empty journal turn is what the stream fills in, so it exists from
        // the moment the message is sent rather than from the first token.
        said("journal", `a${at}`, ""),
      ],
    };
  },

  // A message handed to a run already going. It joins the answer being written
  // rather than starting one of its own, so there is no second journal turn and
  // the status does not move.
  [ChatActionType.FollowUp]: (state, action) => ({
    ...state,
    error: null,
    issued: state.issued + 1,
    turns: [
      ...state.turns.slice(0, -1),
      said("you", `q${state.issued}`, action.data as string),
      ...state.turns.slice(-1),
    ],
  }),

  // A conversation reopened from the record arrives sealed: the server holds
  // ciphertext and has nothing to read it with. This is the words landing, once
  // the browser has opened them.
  [ChatActionType.Opened]: (state, action) => {
    const opened = action.data as string[];

    return {
      ...state,
      turns: state.turns.map((turn, at) => ({
        ...turn,
        text: opened[at] ?? turn.text,
      })),
    };
  },

  [ChatActionType.Started]: (state) => ({ ...state, status: "streaming" }),

  [ChatActionType.Delta]: (state, action) =>
    withStreamingTurn({ ...state, status: "streaming" }, (turn) => ({
      ...turn,
      text: turn.text + (action.data as string),
    })),

  [ChatActionType.Reasoning]: (state, action) =>
    withStreamingTurn({ ...state, status: "streaming" }, (turn) => ({
      ...turn,
      reasoning: turn.reasoning + (action.data as string),
    })),

  [ChatActionType.Tool]: (state, action) =>
    withStreamingTurn(state, (turn) => ({
      ...turn,
      tools: withToolFrame(turn.tools, action.data as ToolFrame),
    })),

  [ChatActionType.Measured]: (state, action) => ({
    ...state,
    context: action.data as ContextUse,
  }),

  // The final frame carries the last model turn's text, which is not always the
  // whole answer: an agent that speaks, reaches for a tool and speaks again
  // produces several turns, and only the last one arrives here. What streamed
  // is all of them, so it wins — the frame is the fallback for a run that
  // streamed nothing at all.
  [ChatActionType.Answered]: (state, action) =>
    withStreamingTurn({ ...state, status: "idle" }, (turn) => ({
      ...turn,
      text: turn.text || (action.data as string),
    })),

  // The stream closed with no final answer — a stop, or a run that simply
  // ended. Whatever streamed stays.
  [ChatActionType.Settled]: (state) =>
    state.status === "idle" ? state : { ...ended(state), status: "idle" },

  [ChatActionType.Aborted]: (state) => ({ ...ended(state), status: "aborted" }),

  [ChatActionType.Failed]: (state, action) => ({
    ...ended(state),
    status: "failed",
    error: action.data as ChatError,
  }),
};

export function chatReducer(state: ChatUiState, action: ChatAction): ChatUiState {
  return handlers[action.type]?.(state, action) ?? state;
}

export const ChatStateContext = createContext<ChatUiState | null>(null);
export const ChatDispatchContext = createContext<Dispatch<ChatAction> | null>(null);

export function useChat() {
  return {
    state: useContextNullSafe(ChatStateContext),
    dispatch: useContextNullSafe(ChatDispatchContext),
  };
}
