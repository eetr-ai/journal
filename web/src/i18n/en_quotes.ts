// The quotes and songs a journal keeps, gathered on a page of their own.
const quotes = {
  menu: "Quotes & songs",
  title: "What stayed with you",
  subtitle:
    "Every quote and song your entries keep, and the days you kept them. Gathered from your encrypted entries in this browser each time you look; no separate list of them is kept.",
  opening: "Unlocking...",
  reading: "Reading back through {count} entries...",
  quoteOne: "1 quote",
  quoteMany: "{count} quotes",
  songOne: "1 song",
  songMany: "{count} songs",
  since: "since {day}",
  unreadableOne:
    "1 entry could not be unlocked with your key, so anything it keeps is missing here.",
  unreadable:
    "{count} entries could not be unlocked with your key, so anything they keep is missing here.",
  none: "Nothing kept yet. When a quote or a song goes into an entry, it shows up here.",
  failed:
    "Part of your journal could not be read, so this may be missing some. Nothing changed — try again in a moment.",
  order: {
    label: "Order",
    recent: "Most recent",
    often: "Most kept",
    author: "By author",
  },
  kinds: {
    label: "Show",
    all: "Both",
    quote: "Quotes",
    lyrics: "Songs",
  },
  keptOnce: "Kept once",
  keptMany: "Kept {count} times",
  authors: "Who you come back to",
  returns: "What you keep returning to",
  askThemes: "Ask what these have in common",
  // Read aloud for a chip naming a card by how it begins; its size is how often it was kept.
  returnCount: "{start}, kept on {count} days",
  search: "Find a word, an author or a song",
  noMatch: "Nothing you kept matches that.",
  clear: "Show everything",
  everyone: "Everyone",
  // Read aloud for an author chip, whose size is how often they were kept.
  authorCount: "{name}, kept {count} times",
  openEntry: "Open the entry from {day}",
};

export type QuotesDictionary = typeof quotes;

export default quotes;
