import { isAgentKey } from "@/features/vault/rules";
import { dayParts } from "./day_of_year";
import { datesFrom, datesProblem, tidyDates, type DateIssueCode, type PersonDate } from "./dates";

/**
 * Every rule about what a person and a fact may be, in one place the form and
 * the server action both call, so the two can never disagree. The agent judges
 * none of it.
 */

export type PersonIssueCode = DateIssueCode | "badBirthday";

/** A person as the form submits them, in the clear. */
export interface PersonDraft {
  name: string;
  nickname: string;
  relation: string;
  birthday: string;
  notes: string;
  /** "1".."5", 5 the innermost circle, or empty when not known. */
  proximity: string;
  /** The other days that matter about them. */
  dates: PersonDate[];
}

/** The fields of a draft that are a line of text. */
export type TextField = Exclude<keyof PersonDraft, "dates">;

export type PersonIssues = Partial<Record<keyof PersonDraft, PersonIssueCode>>;

/** A person on their way to the agent, and the key they are sealed under. */
export interface PersonWrite {
  key: string;
  person: PersonDraft;
}

export interface FactWrite {
  key: string;
  fact: string;
}

export const EMPTY_DRAFT: PersonDraft = {
  name: "",
  nickname: "",
  relation: "",
  birthday: "",
  notes: "",
  proximity: "",
  dates: [],
};

/** Closest first, the order the form offers them in. */
export const PROXIMITY_LEVELS = ["5", "4", "3", "2", "1"] as const;

export type ProximityLevel = (typeof PROXIMITY_LEVELS)[number];

const MAX_NAME = 120;
const MAX_RELATION = 120;
const MAX_NICKNAME = 60;
const MAX_NOTES = 4_000;
export const MAX_FACT = 1_000;

// Ids are UUIDs, minted by Postgres.
const PERSON_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/u;

export function isProximityLevel(value: string): value is ProximityLevel {
  return (PROXIMITY_LEVELS as readonly string[]).includes(value);
}

/** How close someone is as a number, 0 when it is not known. */
export function proximityRank(value: string): number {
  return isProximityLevel(value) ? Number(value) : 0;
}

export function isPersonId(value: unknown): value is string {
  return typeof value === "string" && PERSON_ID.test(value);
}

/** Month and day of a well-formed birthday, or null. Empty is not one. */
export const birthdayParts = dayParts;

function birthday(value: string): PersonIssueCode | undefined {
  if (value.trim() === "") {
    return undefined;
  }

  return birthdayParts(value.trim()) ? undefined : "badBirthday";
}

function proximity(value: string): PersonIssueCode | undefined {
  return value === "" || isProximityLevel(value) ? undefined : "notAllowed";
}

function text(value: string, limit: number, required: boolean): PersonIssueCode | undefined {
  if (required && value.trim() === "") {
    return "required";
  }

  return value.length > limit ? "tooLong" : undefined;
}

/** Every problem with a draft, keyed by field. An empty object means it is good. */
export function validatePerson(draft: PersonDraft): PersonIssues {
  const ret: PersonIssues = {};
  const found: [keyof PersonDraft, PersonIssueCode | undefined][] = [
    ["name", text(draft.name, MAX_NAME, true)],
    ["nickname", text(draft.nickname, MAX_NICKNAME, false)],
    ["relation", text(draft.relation, MAX_RELATION, false)],
    ["birthday", birthday(draft.birthday)],
    ["notes", text(draft.notes, MAX_NOTES, false)],
    ["proximity", proximity(draft.proximity)],
    ["dates", datesProblem(draft.dates)],
  ];

  for (const [field, code] of found) {
    if (code) {
      ret[field] = code;
    }
  }

  return ret;
}

/** A draft as it is stored: trimmed, so " 03-14" and "03-14" are one birthday. */
export function tidyDraft(draft: PersonDraft): PersonDraft {
  return {
    name: draft.name.trim(),
    nickname: draft.nickname.trim(),
    relation: draft.relation.trim(),
    birthday: draft.birthday.trim(),
    notes: draft.notes.trim(),
    proximity: draft.proximity.trim(),
    dates: tidyDates(draft.dates),
  };
}

function draftFrom(value: unknown): PersonDraft | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }

  const candidate = value as Record<string, unknown>;
  const fields = ["name", "nickname", "relation", "birthday", "notes", "proximity"] as const;
  const dates = datesFrom(candidate.dates);

  if (!dates || !fields.every((field) => typeof candidate[field] === "string")) {
    return null;
  }

  return {
    name: candidate.name as string,
    nickname: candidate.nickname as string,
    relation: candidate.relation as string,
    birthday: candidate.birthday as string,
    notes: candidate.notes as string,
    proximity: candidate.proximity as string,
    dates,
  };
}

/**
 * A posted person, tidied, or null when it is not a shape we would send
 * ourselves. Total: what reaches a server action is unknown.
 */
export function personWriteFrom(value: unknown, key: unknown): PersonWrite | null {
  const draft = draftFrom(value);

  if (!draft || typeof key !== "string" || !isAgentKey(key)) {
    return null;
  }

  return { key, person: tidyDraft(draft) };
}

/** Whether a fact could be kept: something to say, and not an essay. */
export function factProblem(fact: string): PersonIssueCode | null {
  return text(fact, MAX_FACT, true) ?? null;
}

export function factWriteFrom(fact: unknown, key: unknown): FactWrite | null {
  if (typeof fact !== "string" || typeof key !== "string" || !isAgentKey(key)) {
    return null;
  }

  return factProblem(fact) ? null : { key, fact: fact.trim() };
}
