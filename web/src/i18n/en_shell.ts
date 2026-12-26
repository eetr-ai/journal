// The frame around the panels: moving between them and arranging them.
const shell = {
  transcripts: "Recent chats",
  // Beside "Journal", where the two are tabs.
  chats: "Chats",
  entries: "Journal",
  drawerTabs: "Journal or chats",
  todayTitle: "Today",
  todayDate: "Today · {day}",
  resizeToday: "Resize today's entry",
  resizeChat: "Resize the conversation",
  layout: {
    label: "Page layout",
    conversation: "Conversation in the middle",
    writing: "Entry in the middle",
    focus: "Only the entry",
  },
  openDrawer: "Show chats and journal",
  closeDrawer: "Hide chats and journal",
  openToday: "Show the entry",
  closeToday: "Hide the entry",
  chatOptions: "Conversation options",
  entryOptions: "Entry options",
  dismiss: "Close this panel",
};

export type ShellDictionary = typeof shell;

export default shell;
