// Cards a reply can draw in the conversation, and the memory and birthdays a new
// one opens on.
const widgets = {
  copy: "Copy the words",
  copied: "Copied",
  copyFailed: "Could not copy. Try again, or select the words.",
  memory: {
    label: "From your journal",
    open: "Open entry",
    talk: "Talk about this",
    write: "Write from this",
    another: "Another memory",
    opening: "Opening...",
    missing: "That entry isn't in your journal any more.",
    failed: "This memory could not be opened. Try again in a moment.",
  },
  quote: {
    label: "Quote",
    add: "Add to entry",
    sent: "Sent ✓",
    added: "Added ✓",
    source: "Open source",
  },
  lyrics: {
    label: "Song",
    add: "Add to entry",
    sent: "Sent ✓",
    added: "Added ✓",
    source: "Full lyrics",
  },
  constellation: {
    label: "People",
    title: "Your people",
    you: "You",
    others: "Others",
    // What the picture means, channel by channel.
    nearer: "Closer to the centre is closer to you",
    colour: "Colour is the circle they belong to",
    size: "Size is how connected they are",
    // The rings, innermost first; the last is for people whose closeness is not known.
    rings: ["closest", "close", "in between", "further", "distant", "not sure yet"],
    // What a screen reader is told instead of the picture.
    picture: "{title}, a map of {count} people",
    list: "Who is in it",
    closeness: "closeness {near} of {of}",
    unknown: "closeness not known yet",
    between: "{one} and {other}",
  },
  // The picture on a card, opened large.
  viewer: {
    expand: "Expand",
    close: "Close",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    fit: "Fit to view",
  },
  diagram: {
    label: "Diagram",
    drawing: "Drawing...",
    // What the lines hold is shown under either of these.
    unreadable:
      "This diagram could not be drawn: what was written for it is not a valid diagram. Ask for it again. This is what was written:",
    unavailable:
      "This diagram could not be drawn because part of the app did not load. Check your connection and reload the page. This is what it says:",
  },
  search: {
    label: "From your journal",
  },
  // The journal asking before an entry goes. Nothing is gone until it is answered here.
  delete: {
    label: "Throw this entry away?",
    warning: "It goes for good. This cannot be undone.",
    confirm: "Throw it away",
    deleting: "Throwing it away...",
    keep: "Keep it",
    kept: "You kept this entry.",
    missing: "This entry isn't in your journal any more.",
    unreachable:
      "This entry could not be opened, so it was not thrown away. Reload the page to try again.",
    trouble: {
      failed: "This entry could not be thrown away. It is still here. Try again in a moment.",
      unknown:
        "The journal did not answer, so this entry may or may not be gone. Check your connection and throw it away again to be sure.",
    },
  },
  birthdays: {
    label: "Coming up",
    today: "Today",
    tomorrow: "Tomorrow",
    inDays: "In {days} days",
    turns: "turns {age}",
    youTurn: "you turn {age}",
    you: "You",
    oneYear: "1 year",
    years: "{years} years",
    talk: "Plan something",
    remember: "Remember them",
    everyone: "See everyone",
  },
  // A tap, as the conversation shows it. The agent reads the tap itself.
  taps: {
    talk: "You chose to talk about the memory from {date}",
    write: "You started writing from the memory from {date}",
    open: "You opened the memory from {date}",
    deleted: "You threw away the entry from {date}",
    kept: "You kept the entry from {date}",
    birthdayTalk: "You asked for help with the birthday on {date}",
    dateTalk: "You asked for help with the day on {date}",
    quotesThemes: "You asked what the quotes and songs you kept have in common",
    quoteAdd: "You asked to add the quote by {by} to the entry",
    lyricsAdd: "You asked to add “{title}” by {by} to the entry",
  },
};

export type WidgetsDictionary = typeof widgets;

export default widgets;
