// The whole journal, out as a file and in from another app.
const transfer = {
  title: "Your data",
  exportTitle: "Export your journal",
  exportHint:
    "Every entry with its pictures, and the people you keep, in one zip file. It is put together in this browser and is not encrypted, so keep it somewhere safe. Conversations are not in it.",
  export: "Export everything",
  exporting: "Opened {count} entries so far...",
  exported: "Saved {entries} entries and {people} people.",
  unreadable: "{count} things in it could not be opened with your key and are left blank.",
  exportFailed:
    "Your journal could not be read all the way through, so no file was made. Try again.",
  importTitle: "Import from stoic.",
  importHint:
    "In stoic., open Your Profile, Your Data, Import & Export, turn on Include Attachments and choose Export Stoic JSON Backup. Then pick that zip here.",
  choose: "Choose a backup",
  opening: "Reading the backup...",
  notABackup:
    "That file could not be read as a stoic. backup. Pick the JSON backup (.zip), not the TXT export.",
  tooLarge:
    "That backup holds more than 200 MB of text, which is more than can be read here. Nothing was imported, and picking it again will not help. Whoever runs this service can raise the limit.",
  nothing: "No entries were recognised in that file. Nothing was imported.",
  found: "Found {count} entries, from {first} to {last}, with {pictures} pictures.",
  wordless:
    "{count} items were only ratings, or had nothing written in them, and will be left out.",
  sample: "The most recent ones",
  shape: "What this file is made of (field names only, none of your writing)",
  start: "Import {count} entries",
  cancel: "Cancel",
  working:
    "Imported {read} of {total}. Keep this page open. If it closes or the journal locks, choose the same file again to carry on.",
  done: "Added {added} entries. {already} were already here.",
  stopped:
    "The journal stopped answering, so the import stopped. Added {added} entries. Choose the same file again to carry on.",
  failed: "These days have an entry that could not be saved: {days}.",
  picturesLost: "{count} pictures could not be kept.",
  again: "Import another file",
  // The title of an entry that came without one, by what it was in the other app.
  untitled: {
    entry: "From stoic.",
    morning: "Morning reflection",
    evening: "Evening reflection",
    checkIn: "Emotions check-in",
    letter: "Unsent letter",
    whys: "Five whys",
    therapy: "Therapy session summary",
    daily: "Daily check-in",
    thought: "Thought",
  },
};

export type TransferDictionary = typeof transfer;

export default transfer;
