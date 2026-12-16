"use client";

import AddButton from "./add_button";
import CopyButton from "./copy_button";
import { lyricsDirective } from "../directives";
import { startOf } from "../taps";
import WidgetFrame, { SourceLink } from "./widget_frame";
import type { Place, Widget } from "../rules";
import type { Dictionary } from "@/i18n/en";

export interface LyricsWidgetOptions {
  lyrics: Extract<
    Widget,
    {
      name: "lyrics";
    }
  >;
  t: Dictionary;
  /** In an entry the words are already kept, so there is nothing to add them to. */
  place?: Place;
  /** Still streaming, so not yet whole enough to add. */
  live?: boolean;
  /** As wide as its longest line; by default, only where an entry keeps it. */
  fit?: boolean;
}

/**
 * A few lines of a song, line by line as they are sung. Held to a verse: past
 * that it is the song, and the link is where the song is.
 */
export default function LyricsWidget(options: LyricsWidgetOptions) {
  const { lyrics } = options;
  const t = options.t.widgets.lyrics;
  const adding = options.place !== "entry";
  // Kept in an entry, a verse reads as an epigraph: no wider than its longest line.
  const fit = options.fit ?? options.place === "entry";

  return (
    <WidgetFrame
      actions={
        adding || lyrics.href !== "" ? (
          <>
            {adding ? (
              <AddButton
                added={t.added}
                live={options.live ?? false}
                label={t.add}
                sent={t.sent}
                source={lyricsDirective(lyrics)}
                tap={{
                  widget: "lyrics",
                  act: "add",
                  title: lyrics.title,
                  by: lyrics.by,
                  start: startOf(lyrics.lines.join(" ")),
                }}
              />
            ) : null}
            <SourceLink href={lyrics.href}>{t.source}</SourceLink>
          </>
        ) : undefined
      }
      corner={
        <CopyButton
          copied={options.t.widgets.copied}
          copy={options.t.widgets.copy}
          failed={options.t.widgets.copyFailed}
          text={`${lyrics.lines.join("\n")}${lyrics.cut ? "\n…" : ""}\n— ${[lyrics.by, lyrics.title].filter((part) => part !== "").join(", ")}`}
        />
      }
      fit={fit}
      label={
        <>
          <span className="font-semibold text-brand-strong">{t.label}</span>
          {` · ${lyrics.by}`}
        </>
      }
    >
      <h3 className="font-serif text-base">{lyrics.title}</h3>
      <p className="font-serif text-sm wrap-break-word whitespace-pre-line italic leading-relaxed">
        {lyrics.lines.join("\n")}
        {lyrics.cut ? "\n…" : ""}
      </p>
    </WidgetFrame>
  );
}
