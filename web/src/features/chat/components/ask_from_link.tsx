"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { useChatSender } from "../chat_sender";
import { viewHref } from "@/features/shell/view_url";
import type { Tap } from "@/features/widgets/taps";

/** The query param a page outside the conversation asks it something with. */
export const ASK_PARAM = "ask";

// What a page may ask, by the value it puts in the param; anything else is ignored.
const ASKS: Record<string, Tap> = {
  themes: { widget: "quotes", act: "themes" },
};

/**
 * Sends the tap a link asked for, once the conversation can send at all, and
 * takes the param out of the address so a reload or a back does not ask again.
 * The address is rewritten in place: a navigation would render a new
 * conversation and leave this one behind.
 */
export default function AskFromLink() {
  const params = useSearchParams();
  const sender = useChatSender();
  const asked = useRef(false);
  const tap = ASKS[params.get(ASK_PARAM) ?? ""];

  useEffect(() => {
    if (!tap || asked.current || !sender.ready) {
      return;
    }

    asked.current = true;
    window.history.replaceState(
      null,
      "",
      viewHref(window.location.pathname, new URLSearchParams(window.location.search)),
    );
    void sender.tap(tap);
  }, [tap, sender]);

  return null;
}
