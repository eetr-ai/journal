// What the chat says while the journal uses each of its tools, keyed by the
// tool's own name. `other` is for a tool nobody has named here yet.
const tools = {
  read_profile: {
    running: "Remembering who you are...",
    done: "Remembered who you are",
    failed: "Could not remember who you are",
  },
  read_today: {
    running: "Checking the date...",
    done: "Checked the date",
    failed: "Could not check the date",
  },
  write_entry: {
    running: "Writing in your journal...",
    done: "Wrote in your journal",
    failed: "Could not write in your journal",
  },
  create_entry: {
    running: "Starting a new entry...",
    done: "Wrote a new entry",
    failed: "Could not write a new entry",
  },
  delete_entry: {
    running: "Finding the entry to throw away...",
    done: "Found the entry to throw away",
    failed: "Could not find the entry to throw away",
  },
  keep_image: {
    running: "Keeping your picture...",
    done: "Kept your picture with the day",
    failed: "Could not keep your picture",
  },
  find_entries: {
    running: "Looking through your journal...",
    done: "Looked through your journal",
    failed: "Could not look through your journal",
  },
  read_entry: {
    running: "Reading an entry...",
    done: "Read an entry",
    failed: "Could not read the entry",
  },
  recall_entry: {
    running: "Finding where you wrote it...",
    done: "Found where you wrote it",
    failed: "Could not find where you wrote it",
  },
  open_entry: {
    running: "Opening an entry...",
    done: "Opened an entry",
    failed: "Could not open the entry",
  },
  arrange_page: {
    running: "Rearranging your page...",
    done: "Rearranged your page",
    failed: "Could not rearrange your page",
  },
  search_books: {
    running: "Looking the book up...",
    done: "Looked the book up",
    failed: "Could not look the book up",
  },
  search_gutenberg: {
    running: "Finding the passage...",
    done: "Found the passage",
    failed: "Could not find the passage",
  },
  search_wikipedia: {
    running: "Looking it up on Wikipedia...",
    done: "Looked it up on Wikipedia",
    failed: "Could not reach Wikipedia",
  },
  search_web: {
    running: "Searching the web...",
    done: "Searched the web",
    failed: "Could not search the web",
  },
  search_scripture: {
    running: "Finding the verse...",
    done: "Found the verse",
    failed: "Could not find the verse",
  },
  search_bronze_age_pervert: {
    running: "Reading BAP...",
    done: "Read BAP",
    failed: "Could not reach BAP",
  },
  search_lyrics: {
    running: "Looking up the lyrics...",
    done: "Looked up the lyrics",
    failed: "Could not find the lyrics",
  },
  load_skill: {
    running: "Gathering my thoughts...",
    done: "Gathered my thoughts",
    failed: "Could not gather my thoughts",
  },
  remember: {
    running: "Making a note of that...",
    done: "Made a note of that",
    failed: "Could not make a note of that",
  },
  forget: { running: "Letting that go...", done: "Let that go", failed: "Could not let that go" },
  search_memory: {
    running: "Thinking back...",
    done: "Thought back",
    failed: "Could not think back",
  },
  find_people: {
    running: "Thinking of who that is...",
    done: "Thought of who that is",
    failed: "Could not think of who that is",
  },
  read_person: {
    running: "Remembering them...",
    done: "Remembered them",
    failed: "Could not remember them",
  },
  remember_person: {
    running: "Remembering who they are...",
    done: "Remembered who they are",
    failed: "Could not remember who they are",
  },
  remember_fact: {
    running: "Keeping that in mind...",
    done: "Kept that in mind",
    failed: "Could not keep that in mind",
  },
  forget_fact: {
    running: "Letting that go...",
    done: "Let that go",
    failed: "Could not let that go",
  },
  forget_person: {
    running: "Going over your people...",
    done: "Went over your people",
    failed: "Could not go over your people",
  },
  merge_people: {
    running: "Going over who is who...",
    done: "Went over who is who",
    failed: "Could not go over who is who",
  },
  upcoming_birthdays: {
    running: "Checking for birthdays...",
    done: "Checked for birthdays",
    failed: "Could not check for birthdays",
  },
  upcoming_dates: {
    running: "Checking the dates coming up...",
    done: "Checked the dates coming up",
    failed: "Could not check the dates coming up",
  },
  other: {
    running: "Looking something up...",
    done: "Looked something up",
    failed: "Could not look that up",
  },
};

export type ToolDictionary = typeof tools;

export default tools;
