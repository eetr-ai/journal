"use client";

import OverlayDialog from "@/components/overlay_dialog";
import QuotesBody from "./quotes_body";
import { useViewHref } from "@/features/shell/use_view_href";
import type { Dictionary } from "@/i18n/en";
import type { Locale } from "@/i18n/config";

export interface QuotesOverlayOptions {
  subject: string;
  locale: Locale;
  t: Dictionary;
}

/** A cover over the journal, like People: everything on it is opened here. */
export default function QuotesOverlay(options: QuotesOverlayOptions) {
  const href = useViewHref();
  const t = options.t;

  return (
    <OverlayDialog
      closeHref={href(`/${options.locale}`)}
      closeLabel={t.close}
      fill
      subtitle={t.quotes.subtitle}
      title={t.quotes.title}
      width="narrow"
    >
      <QuotesBody locale={options.locale} subject={options.subject} t={t} />
    </OverlayDialog>
  );
}
