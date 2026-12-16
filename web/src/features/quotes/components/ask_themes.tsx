"use client";

import Link from "next/link";
import { SparkleIcon } from "@phosphor-icons/react";
import { ASK_PARAM } from "@/features/chat/components/ask_from_link";
import { useViewHref } from "@/features/shell/use_view_href";
import type { Locale } from "@/i18n/config";

export interface AskThemesOptions {
  locale: Locale;
  label: string;
}

const ICON_SIZE = 16;

/**
 * Hands the question of what these have in common to the conversation, in a
 * new one: the agent reads the cards itself, under the key, in that run.
 */
export default function AskThemes(options: AskThemesOptions) {
  const href = useViewHref();
  const home = href(`/${options.locale}`, { chat: null });
  const joiner = home.includes("?") ? "&" : "?";

  return (
    <Link
      className="inline-flex w-fit items-center gap-1.5 rounded-full border border-brand px-3 py-1 text-sm text-brand-strong hover:bg-surface-muted"
      href={`${home}${joiner}${ASK_PARAM}=themes`}
    >
      <SparkleIcon aria-hidden size={ICON_SIZE} />
      {options.label}
    </Link>
  );
}
