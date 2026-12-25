"use client";

import { useEffect, useRef } from "react";

/**
 * Publishes the height of whatever holds the composer as `--composer-height` on
 * its parent, so a conversation running underneath can end clear of it. It
 * changes as a message grows, a picture is attached, or a notice appears.
 */
export function useComposerHeight() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dock = ref.current;
    const parent = dock?.parentElement;

    if (!dock || !parent) {
      return;
    }

    let frame = 0;

    // A frame later, because the padding this sets resizes something else that
    // is being observed, and a browser reports that as a loop.
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() =>
        parent.style.setProperty("--composer-height", `${dock.offsetHeight}px`),
      );
    });

    observer.observe(dock);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return ref;
}
