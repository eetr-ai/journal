"use client";

import { useEffect, useReducer } from "react";
import { archivePageAction } from "@/features/entries/actions";
import type { ArchiveOutcome, ArchivedEntry, ArchivePage } from "@/features/entries/archive";
import { openSealed } from "@/features/chat/sealed";
import { useAgentKey } from "@/features/chat/use_agent_key";
import { keptIn } from "./extract";
import { INITIAL_QUOTES_STATE, QuotesActionType, quotesReducer, type Page } from "./quotes_state";
import type { Found } from "./collect";

/**
 * Every quote and song the journal keeps, found by opening the whole of it in
 * this browser.
 *
 * Nothing about them is stored anywhere: not a list on the server, not a cache
 * here. An entry's words are dropped as soon as its cards are read off them, and
 * the cards live only as long as the page that shows them. The cost, accepted
 * on purpose, is opening every entry on every visit.
 */

// Null for an entry the key will not open: it keeps nothing that can be read,
// and the reader is told some are missing rather than shown a short list.
async function cardsOf(entry: ArchivedEntry, key: string): Promise<Found[] | null> {
  const words = await openSealed(entry.content, key);
  const use = { entryId: entry.id, date: entry.date };

  return words === null ? null : keptIn(words).map((card) => ({ card, use }));
}

async function readPage(page: ArchivePage, key: string): Promise<Page> {
  const opened = await Promise.all(page.entries.map((entry) => cardsOf(entry, key)));

  return {
    found: opened.flatMap((cards) => cards ?? []),
    read: page.entries.length,
    unreadable: opened.filter((cards) => cards === null).length,
  };
}

// A page that did not come back, whether the agent said so or the call itself
// failed on the way.
async function fetchPage(cursor: string): Promise<ArchiveOutcome> {
  try {
    return await archivePageAction(cursor);
  } catch {
    return { kind: "failed" };
  }
}

export function useQuoteCollection(subject: string) {
  const [state, dispatch] = useReducer(quotesReducer, INITIAL_QUOTES_STATE);
  const key = useAgentKey(subject);

  useEffect(() => {
    if (!key) {
      return;
    }

    let abandoned = false;

    async function readAll(agentKey: string) {
      let cursor = "";
      dispatch({ type: QuotesActionType.Started });

      do {
        const outcome = await fetchPage(cursor);

        if (abandoned) {
          return;
        }

        if (outcome.kind === "failed") {
          dispatch({ type: QuotesActionType.Failed });

          return;
        }

        const read = await readPage(outcome.page, agentKey);

        if (abandoned) {
          return;
        }

        dispatch({ type: QuotesActionType.Paged, data: read });
        cursor = outcome.page.next;
      } while (cursor !== "");

      dispatch({ type: QuotesActionType.Finished });
    }

    void readAll(key);

    return () => {
      abandoned = true;
    };
  }, [key]);

  return state;
}
