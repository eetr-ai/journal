"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { QuotesIcon } from "@phosphor-icons/react";
import { useViewHref } from "../use_view_href";
import type { Dictionary } from "@/i18n/en";
import type { Locale } from "@/i18n/config";

const ICON_SIZE = 20;

export interface QuotesButtonOptions {
  t: Dictionary;
  locale: Locale;
}

/**
 * What has stayed with someone, one tap from anywhere. Not on a phone's bar,
 * which has no room left: there it is in the menu only.
 */
export default function QuotesButton(options: QuotesButtonOptions) {
  const href = useViewHref();
  const path = `/${options.locale}/quotes`;
  const here = usePathname() === path;

  return (
    <Link
      aria-current={here ? "page" : undefined}
      aria-label={options.t.quotes.menu}
      className={`tap-target hidden shrink-0 rounded p-1 hover:bg-surface-muted hover:text-foreground sm:inline-flex ${
        here ? "bg-surface-muted text-foreground" : "text-muted"
      }`}
      href={href(path)}
      title={options.t.quotes.menu}
    >
      <QuotesIcon size={ICON_SIZE} />
    </Link>
  );
}
