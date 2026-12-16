"use client";

import ExportMenu from "./export_menu";
import PrintView from "./print_view";
import { useExport } from "../use_export";
import { fullDayIn } from "@/features/entries/days";
import type { OpenedEntry } from "@/features/entries/types";
import type { OpenedImage } from "@/features/images/types";
import type { Dictionary } from "@/i18n/en";
import type { Locale } from "@/i18n/config";

export interface EntryExportOptions {
  t: Dictionary;
  locale: Locale;
  /** YYYY-MM-DD, as the entry is filed. */
  date: string;
  /** The words as last kept: an edit not yet saved is not in the export. */
  opened: OpenedEntry;
  pictures: OpenedImage[];
  /** Still fetching or opening them: an export now would leave them out. */
  picturesLoading: boolean;
  /** The panel's top bar, where the menu goes. */
  toolbar: HTMLElement | null;
}

/** Exporting the entry on screen, from the words and pictures the key opened. */
export default function EntryExport(options: EntryExportOptions) {
  const exporting = useExport();
  const day = fullDayIn(options.date, options.locale);
  const labels = options.t.exports;
  const { title, icon, content } = options.opened;

  return (
    <>
      <ExportMenu
        labels={labels}
        onDocx={() =>
          void exporting.downloadDocx(
            {
              title,
              icon,
              content,
              day,
              pictures: options.pictures,
              labels,
              constellation: options.t.widgets.constellation,
            },
            options.date,
          )
        }
        onPrint={exporting.print}
        slot={options.toolbar}
        status={options.picturesLoading ? "waiting" : exporting.status}
      />
      {exporting.status === "failed" && (
        <p aria-live="polite" className="mb-2 text-xs text-accent">
          {labels.failed}
        </p>
      )}
      {exporting.printing && (
        <PrintView
          content={content}
          day={day}
          icon={icon}
          locale={options.locale}
          onDone={exporting.printed}
          pictures={options.pictures}
          t={options.t}
          title={title}
        />
      )}
    </>
  );
}
