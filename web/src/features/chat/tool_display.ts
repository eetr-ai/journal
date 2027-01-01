import {
  ArrowsMergeIcon,
  BarbellIcon,
  BookBookmarkIcon,
  BookOpenTextIcon,
  BooksIcon,
  BrainIcon,
  CakeIcon,
  CalendarBlankIcon,
  CalendarHeartIcon,
  CalendarPlusIcon,
  GlobeIcon,
  GlobeSimpleIcon,
  ImageIcon,
  type Icon,
  LayoutIcon,
  LightbulbIcon,
  MagnifyingGlassIcon,
  MusicNotesIcon,
  PencilSimpleLineIcon,
  ScrollIcon,
  SparkleIcon,
  TrashIcon,
  UserCircleIcon,
  UserIcon,
  UserMinusIcon,
  UserPlusIcon,
  UsersIcon,
} from "@phosphor-icons/react";
import type { ToolDictionary } from "@/i18n/en_tools";

/**
 * How a tool shows up in the chat. Keyed by the same names as the dictionary's
 * tool strings, so a tool given words and no icon, or the other way round,
 * fails the build.
 */

type ToolName = Exclude<keyof ToolDictionary, "other">;

const ICONS: Record<ToolName, Icon> = {
  read_profile: UserCircleIcon,
  read_today: CalendarBlankIcon,
  write_entry: PencilSimpleLineIcon,
  create_entry: CalendarPlusIcon,
  delete_entry: TrashIcon,
  keep_image: ImageIcon,
  find_entries: MagnifyingGlassIcon,
  read_entry: BookOpenTextIcon,
  recall_entry: MagnifyingGlassIcon,
  open_entry: BookOpenTextIcon,
  arrange_page: LayoutIcon,
  search_books: BooksIcon,
  search_gutenberg: ScrollIcon,
  search_wikipedia: GlobeIcon,
  search_web: GlobeSimpleIcon,
  search_scripture: BookBookmarkIcon,
  search_bronze_age_pervert: BarbellIcon,
  search_lyrics: MusicNotesIcon,
  load_skill: LightbulbIcon,
  remember: BrainIcon,
  forget: BrainIcon,
  search_memory: BrainIcon,
  find_people: UsersIcon,
  read_person: UserIcon,
  remember_person: UserPlusIcon,
  remember_fact: UserIcon,
  forget_fact: UserIcon,
  forget_person: UserMinusIcon,
  merge_people: ArrowsMergeIcon,
  // Kept for conversations from before it was upcoming_dates.
  upcoming_birthdays: CakeIcon,
  upcoming_dates: CalendarHeartIcon,
};

function isKnown(name: string): name is ToolName {
  return Object.hasOwn(ICONS, name);
}

export interface ToolDisplay {
  icon: Icon;
  running: string;
  done: string;
  failed: string;
}

export function toolDisplay(name: string, tools: ToolDictionary): ToolDisplay {
  if (!isKnown(name)) {
    return { icon: SparkleIcon, ...tools.other };
  }

  return { icon: ICONS[name], ...tools[name] };
}
