"use client";

import { openSealed } from "@/features/chat/sealed";
import { peopleAction, readPersonAction } from "@/features/people/actions";
import { parseDates } from "@/features/people/dates";
import type { Person } from "@/features/people/types";
import type { ExportedPerson } from "./archive_file";

/**
 * Everyone in the journal and what is known about them, opened here. A person
 * who could not be fetched fails the gathering; one forgotten while it runs is
 * left out.
 */

async function factsOf(id: string, key: string): Promise<(string | null)[] | null> {
  const outcome = await readPersonAction(id);

  if (outcome.kind === "failed") {
    throw new Error("a person could not be fetched");
  }

  return outcome.kind === "missing"
    ? null
    : Promise.all(outcome.detail.facts.map((fact) => openSealed(fact.fact, key)));
}

async function opened(person: Person, key: string): Promise<ExportedPerson | null> {
  const facts = await factsOf(person.id, key);

  if (!facts) {
    return null;
  }

  const dates = await openSealed(person.dates, key);

  return {
    id: person.id,
    name: await openSealed(person.name, key),
    nickname: await openSealed(person.nickname, key),
    relation: await openSealed(person.relation, key),
    birthday: await openSealed(person.birthday, key),
    notes: await openSealed(person.notes, key),
    proximity: await openSealed(person.proximity, key),
    dates: dates === null ? null : parseDates(dates),
    facts,
  };
}

export async function gatherPeople(key: string, signal: AbortSignal): Promise<ExportedPerson[]> {
  const people = await peopleAction();
  const ret: ExportedPerson[] = [];

  if (!people) {
    throw new Error("the people could not be fetched");
  }

  for (const person of people) {
    signal.throwIfAborted();
    const found = await opened(person, key);

    if (found) {
      ret.push(found);
    }
  }

  return ret;
}
