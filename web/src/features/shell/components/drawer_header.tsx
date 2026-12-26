import Image from "next/image";
import Link from "next/link";
import NewEntryButton from "@/features/entries/components/new_entry_button";
import PanelToggle from "./panel_toggle";
import SearchButton from "./search_button";
import type { Dictionary } from "@/i18n/en";
import type { Locale } from "@/i18n/config";

const LOGO_SIZE = 28;

export interface DrawerHeaderOptions {
  t: Dictionary;
  locale: Locale;
  account: React.ReactNode;
}

/**
 * The app's own controls, on a phone. There the panels have the whole screen,
 * and what a wider one keeps along the top is in the drawer instead.
 */
export default function DrawerHeader(options: DrawerHeaderOptions) {
  return (
    <header className="flex shrink-0 items-center gap-1 px-2 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 md:hidden">
      <PanelToggle panel="drawer" t={options.t} />
      <Link aria-label={options.t.appName} className="shrink-0" href={`/${options.locale}`}>
        <Image alt="" height={LOGO_SIZE} src="/mascot.png" width={LOGO_SIZE} />
      </Link>
      <div className="flex-1" />
      <NewEntryButton t={options.t} />
      <SearchButton t={options.t} />
      <div className="flex shrink-0 px-1.5">{options.account}</div>
    </header>
  );
}
