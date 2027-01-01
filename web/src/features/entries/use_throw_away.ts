"use client";

import { useState } from "react";
import { EntriesActionType, useEntries } from "./entries_state";
import { deleteEntryAction, writtenDaysAction } from "./actions";
import type { Entry } from "./types";

/** Why an entry is back in the drawer: it is still there, or nobody could say. */
export type ThrowAwayTrouble = "failed" | "unknown";

/**
 * Throwing an entry away, question and all.
 *
 * Optimistic, and undone by hand when the agent refuses: the row leaves the
 * drawer the moment it is confirmed, because a row sitting there looking
 * deleted is worse than one that comes back. Putting it back is an ordinary
 * arrival, so nothing here has to remember what was removed beyond the call.
 */
export interface ThrowAway {
  asking: boolean;
  trouble: ThrowAwayTrouble | null;
  ask: () => void;
  cancel: () => void;
  /** Settles once the agent has answered: true when the entry is gone. */
  confirm: (going: Entry) => Promise<boolean>;
}

// Asked once more when no answer came back: removing what is already gone
// answers the same, so the second ask settles what the first one did.
async function settle(id: string) {
  return await deleteEntryAction(id)
    .catch(() => deleteEntryAction(id))
    .catch(() => "unknown" as const);
}

export function useThrowAway(): ThrowAway {
  const { dispatch } = useEntries();
  const [asking, setAsking] = useState(false);
  const [trouble, setTrouble] = useState<ThrowAwayTrouble | null>(null);

  async function throwAway(going: Entry): Promise<boolean> {
    setAsking(false);
    setTrouble(null);
    dispatch({ type: EntriesActionType.Removed, data: going });

    const outcome = await settle(going.id);

    if (outcome !== "removed") {
      dispatch({ type: EntriesActionType.Restored, data: going });
      setTrouble(outcome);

      return false;
    }

    // Only the agent knows whether that was the last thing written on its day.
    // Not hearing back leaves the calendar as it was, and the entry still gone.
    const days = await writtenDaysAction().catch(() => null);

    if (days) {
      dispatch({ type: EntriesActionType.DaysArrived, data: days });
    }

    return true;
  }

  return {
    asking,
    trouble,
    ask: () => setAsking(true),
    cancel: () => setAsking(false),
    confirm: throwAway,
  };
}
