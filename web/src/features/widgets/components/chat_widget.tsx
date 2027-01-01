"use client";

import ConstellationWidget from "./constellation_widget";
import DeleteWidget from "./delete_widget";
import DiagramWidget from "./diagram_widget";
import LyricsWidget from "./lyrics_widget";
import MemoryWidget from "./memory_widget";
import QuoteWidget from "./quote_widget";
import SearchWidget from "./search_widget";
import type { Place, Widget } from "../rules";
import type { Dictionary } from "@/i18n/en";
import type { Locale } from "@/i18n/config";

export interface ChatWidgetOptions {
  /** A widget as the reply's renderer checked it, as JSON. */
  encoded: string;
  t: Dictionary;
  locale: Locale;
  /** Where it is drawn. In an entry a card is something to reread, not to act on. */
  place?: Place;
  /** Still being written: a card's body may not have all its words yet. */
  live?: boolean;
}

function decoded(encoded: string): Widget | null {
  try {
    return JSON.parse(encoded) as Widget;
  } catch {
    return null;
  }
}

/** The catalog, as components. A widget is drawn here or not at all. */
export default function ChatWidget(options: ChatWidgetOptions) {
  const widget = decoded(options.encoded);
  const place = options.place ?? "chat";

  switch (widget?.name) {
    case "memory":
      return <MemoryWidget id={widget.id} locale={options.locale} place={place} t={options.t} />;
    case "search":
      return <SearchWidget locale={options.locale} search={widget} t={options.t} />;
    case "delete":
      return (
        <DeleteWidget id={widget.id} live={options.live} locale={options.locale} t={options.t} />
      );
    case "quote":
      return <QuoteWidget live={options.live} place={place} quote={widget} t={options.t} />;
    case "lyrics":
      return <LyricsWidget live={options.live} lyrics={widget} place={place} t={options.t} />;
    case "constellation":
      return <ConstellationWidget constellation={widget} t={options.t} />;
    case "mermaid":
      return <DiagramWidget diagram={widget} t={options.t} />;
    default:
      return null;
  }
}
