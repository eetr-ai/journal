"use client";

import { useState } from "react";
import { EntriesActionType, useEntries } from "./entries_state";
import { deleteEntryAction, writtenDaysAction } from "./actions";
import type { Entry } from "./types";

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
  failed: boolean;
  ask: () => void;
  cancel: () => void;
  /** Settles once the agent has answered: true when the entry is gone. */
  confirm: (going: Entry) => Promise<boolean>;
}

export function useThrowAway(): ThrowAway {
  const { dispatch } = useEntries();
  const [asking, setAsking] = useState(false);
  const [failed, setFailed] = useState(false);

  async function throwAway(going: Entry): Promise<boolean> {
    setAsking(false);
    setFailed(false);
    dispatch({ type: EntriesActionType.Removed, data: going });

    // Not reaching the server is a refusal like any other: the entry is still there.
    const outcome = await deleteEntryAction(going.id).catch(() => "failed" as const);

    if (outcome === "failed") {
      dispatch({ type: EntriesActionType.Restored, data: going });
      setFailed(true);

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
    failed,
    ask: () => setAsking(true),
    cancel: () => setAsking(false),
    confirm: throwAway,
  };
}
