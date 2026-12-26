import type { Backup } from "./backup_file";

/**
 * What a backup is made of, without anything it says: the name and type of
 * every field, and how many files of each kind sit in each folder. Safe to hand
 * to somebody fixing the import, which is what it is for.
 */

const MAX_LINES = 400;
const MAX_DEPTH = 8;
// A key like this names a thing rather than a field, so it is not repeated.
const NAMES_A_THING = /\d{3,}|\s|^.{41,}$/u;

function isFields(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function kindOf(value: unknown): string {
  if (value === null) {
    return "null";
  }

  return Array.isArray(value) ? "list" : typeof value;
}

function collect(value: unknown, path: string, depth: number, into: Map<string, Set<string>>) {
  const types = into.get(path) ?? new Set<string>();
  types.add(kindOf(value));
  into.set(path, types);

  if (depth >= MAX_DEPTH) {
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((item) => collect(item, `${path}[]`, depth + 1, into));
  } else if (isFields(value)) {
    for (const [key, item] of Object.entries(value)) {
      collect(item, `${path}.${NAMES_A_THING.test(key) ? "*" : key}`, depth + 1, into);
    }
  }
}

function folders(files: string[]): string[] {
  const counts = new Map<string, number>();

  for (const file of files) {
    const depth = file.split("/").length - 1;
    const kind = `${"*/".repeat(depth)}*${/\.[a-z0-9]{1,5}$/iu.exec(file)?.[0] ?? ""}`;
    counts.set(kind, (counts.get(kind) ?? 0) + 1);
  }

  return [...counts].map(([kind, count]) => `${kind} x ${count}`);
}

export function shapeOf(backup: Pick<Backup, "documents" | "files">): string {
  const fields = new Map<string, Set<string>>();
  // Without its folders, which somebody named.
  backup.documents.forEach((document, path) =>
    collect(document, path.slice(path.lastIndexOf("/") + 1), 0, fields),
  );

  const lines = [...fields].map(([path, types]) => `${path}: ${[...types].join(" | ")}`);

  return [...folders(backup.files), ...lines].slice(0, MAX_LINES).join("\n");
}
