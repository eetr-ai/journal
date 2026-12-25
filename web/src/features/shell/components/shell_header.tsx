import Image from "next/image";
import Link from "next/link";
import LayoutSwitch from "./layout_switch";
import NewEntryButton from "@/features/entries/components/new_entry_button";
import QuotesButton from "./quotes_button";
import SearchButton from "./search_button";
import type { Dictionary } from "@/i18n/en";
import type { Locale } from "@/i18n/config";

const LOGO_SIZE = 28;

export interface ShellHeaderOptions {
  t: Dictionary;
  locale: Locale;
  account: React.ReactNode;
}

/**
 * The bar along the top, where there is room to spend on one. On a phone the
 * panel being read has the whole screen, and none of this is drawn.
 */
export default function ShellHeader(options: ShellHeaderOptions) {
  return (
    <header className="hidden shrink-0 items-center gap-3 border-b border-border bg-surface px-4 py-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] md:flex">
      <Link className="flex shrink-0 items-center gap-2" href={`/${options.locale}`}>
        <Image alt="" height={LOGO_SIZE} priority src="/mascot.png" width={LOGO_SIZE} />
        <span className="font-semibold">{options.t.appName}</span>
      </Link>

      <div className="flex-1" />

      <NewEntryButton t={options.t} />
      <SearchButton t={options.t} />
      <QuotesButton locale={options.locale} t={options.t} />
      <LayoutSwitch t={options.t} />

      {options.account}
    </header>
  );
}
