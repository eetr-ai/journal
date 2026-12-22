"use client";

import { useEffect } from "react";
import { openSealed } from "@/features/chat/sealed";
import { readPersonAction } from "./actions";
import { NEW_PERSON, PeopleActionType, usePeople } from "./people_state";
import { parseDates } from "./dates";
import { EMPTY_DRAFT, type TextField } from "./rules";
import type { OpenedPerson, Person } from "./types";

/**
 * Opening what the page was handed sealed, under the key in this browser.
 *
 * A value the key will not open shows a stand-in rather than nothing, so a
 * person written under another key reads as someone with a gap in them, and
 * is named in `unreadable` so the gap is never mistaken for what is kept.
 */

const FIELDS: TextField[] = ["name", "nickname", "relation", "birthday", "notes", "proximity"];

async function openOne(person: Person, key: string, unreadable: string): Promise<OpenedPerson> {
  const ret: OpenedPerson = { ...EMPTY_DRAFT, unreadable: [] };

  for (const field of FIELDS) {
    const value = await openSealed(person[field], key);

    if (value === null) {
      ret.unreadable.push(field);
    }

    // Proximity is a choice of level, so one the key will not open reads as
    // not known rather than as a level that does not exist.
    ret[field] = value ?? (field === "proximity" ? "" : unreadable);
  }

  // A list has no stand-in to show, so dates the key will not open read as
  // none, and are named in `unreadable` so saving cannot seal over them.
  const opened = await openSealed(person.dates, key);
  const dates = opened === null ? null : parseDates(opened);

  if (dates === null) {
    ret.unreadable.push("dates");
  }

  ret.dates = dates ?? [];

  return ret;
}

/** Opens whoever is in the list and has not been opened yet. */
export function useOpenedPeople(key: string | null, unreadable: string) {
  const { state, dispatch } = usePeople();
  const { people, opened } = state;

  useEffect(() => {
    const pending = people.filter((person) => !(person.id in opened));

    if (!key || pending.length === 0) {
      return;
    }

    let abandoned = false;

    async function open(agentKey: string) {
      const pairs = await Promise.all(
        pending.map(async (person) => [person.id, await openOne(person, agentKey, unreadable)]),
      );

      if (!abandoned) {
        dispatch({ type: PeopleActionType.Opened, data: Object.fromEntries(pairs) });
      }
    }

    void open(key);

    return () => {
      abandoned = true;
    };
  }, [dispatch, key, opened, people, unreadable]);
}

/** Loads and opens the facts of whoever is selected. */
export function usePersonFacts(key: string | null, unreadable: string) {
  const { state, dispatch } = usePeople();
  const { selected } = state;

  useEffect(() => {
    if (!key || !selected || selected === NEW_PERSON) {
      return;
    }

    let abandoned = false;

    async function load(id: string, agentKey: string) {
      dispatch({ type: PeopleActionType.FactsLoading, data: id });
      // A server action that could not be reached rejects rather than answering.
      const outcome = await readPersonAction(id).catch(() => ({ kind: "failed" }) as const);

      if (abandoned) {
        return;
      }

      if (outcome.kind !== "found") {
        dispatch({ type: PeopleActionType.FactsFailed });
        return;
      }

      const items = await Promise.all(
        outcome.detail.facts.map(async (fact) => ({
          id: fact.id,
          fact: (await openSealed(fact.fact, agentKey)) ?? unreadable,
        })),
      );

      if (!abandoned) {
        dispatch({ type: PeopleActionType.FactsOpened, data: items });
      }
    }

    void load(selected, key);

    return () => {
      abandoned = true;
    };
  }, [dispatch, key, selected, unreadable]);
}
