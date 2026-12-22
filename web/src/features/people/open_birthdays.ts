"use client";

import { openSealed } from "@/features/chat/sealed";
import { parseDates } from "./dates";
import type { Readable } from "./upcoming";
import type { Person } from "./types";

/**
 * Opens, under the key in this browser, as much of each person as their days
 * need: who they are, their birthday and their other dates. Someone whose name
 * this key will not open, or who has no day it can open, is left out: a
 * reminder about nobody in particular is not one.
 */
export async function openForBirthdays(
  people: Person[],
  key: string,
): Promise<{ id: string; person: Readable }[]> {
  const opened = await Promise.all(
    people.map(async (person) => ({
      id: person.id,
      name: await openSealed(person.name, key),
      nickname: await openSealed(person.nickname, key),
      relation: await openSealed(person.relation, key),
      birthday: (await openSealed(person.birthday, key)) ?? "",
      dates: parseDates((await openSealed(person.dates, key)) ?? "") ?? [],
    })),
  );

  // Named the way the reader calls them, which is what a reminder should say.
  return opened.flatMap(({ id, name, nickname, relation, birthday, dates }) =>
    name && (birthday || dates.length > 0)
      ? [{ id, person: { name: nickname || name, relation: relation ?? "", birthday, dates } }]
      : [],
  );
}
