import { strFromU8, unzipSync } from "fflate";

/**
 * A backup somebody picked, read in the browser: its JSON up front, and the
 * rest of it one file at a time, so a backup full of videos is never unpacked
 * whole. For now the zip itself is held in memory while it is being imported.
 */

export interface Backup {
  /** Every JSON document in it, parsed, by its path. */
  documents: Map<string, unknown>;
  /** The path of everything that is not JSON. */
  files: string[];
  /** One file's bytes, or null when it is not there. */
  read: (path: string) => Uint8Array<ArrayBuffer> | null;
}

// Far past any journal in words; what it stops is a small zip that unpacks
// into more than a browser tab can hold.
const MAX_JSON_BYTES = 209_715_200;

/** Thrown for a backup that may well be sound and is too large to read here. */
export class BackupTooLarge extends Error {}

const ZIP_SIGNATURE = "PK";
const isJson = (path: string) => path.toLowerCase().endsWith(".json");
// What macOS adds to a zip beside each file: same name, none of its content.
const isJunk = (path: string) => path.endsWith("/") || /(^|\/)(__MACOSX\/|\._)/u.test(path);

function parsed(bytes: Uint8Array): unknown {
  // A byte order mark is not JSON, and some writers start with one.
  return JSON.parse(strFromU8(bytes).replace(/^﻿/u, ""));
}

function fromZip(bytes: Uint8Array): Backup {
  const files: string[] = [];
  let budget = MAX_JSON_BYTES;

  const documents = unzipSync(bytes, {
    filter: (file) => {
      if (isJunk(file.name)) {
        return false;
      }

      if (!isJson(file.name)) {
        files.push(file.name);

        return false;
      }

      budget -= file.originalSize;

      if (budget < 0) {
        throw new BackupTooLarge();
      }

      return true;
    },
  });

  return {
    documents: new Map(Object.entries(documents).map(([path, json]) => [path, parsed(json)])),
    files,
    read: (path) => {
      const found = unzipSync(bytes, { filter: (file) => file.name === path })[path];

      return found ? new Uint8Array(found) : null;
    },
  };
}

/** Throws when it is not a zip of readable JSON, and `BackupTooLarge` when it is too large. */
export async function openBackup(file: File): Promise<Backup> {
  const bytes = new Uint8Array(await file.arrayBuffer());

  if (strFromU8(bytes.subarray(0, ZIP_SIGNATURE.length), true) !== ZIP_SIGNATURE) {
    throw new Error("not a zip");
  }

  return fromZip(bytes);
}
