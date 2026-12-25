"use client";

import { useEffect } from "react";

/**
 * Publishes where the visible part of the window is while a keyboard is over
 * it, so a screen that must not scroll can sit on what is left. Renders
 * nothing.
 *
 * iOS is the reason this exists. `interactive-widget` is a Chrome feature;
 * Safari answers an opening keyboard by shrinking the visual viewport and
 * pushing the page up to show what was focused, although the screen is about to
 * be cut to fit and needs no pushing. So the push is undone, and whatever of it
 * Safari keeps is followed.
 *
 * Only while a keyboard is up. The visual viewport also moves for a rubber-band
 * at the end of a scroll and for a pinch, and a screen that followed those
 * would slide the other way from the finger dragging it. Nothing below the
 * threshold is a keyboard, and everything above it is worth following.
 */

// Smaller than any on-screen keyboard and larger than the wobble of a URL bar
// or the last few pixels of an overscroll.
const KEYBOARD_MIN_PX = 120;

// Safari goes on moving the page after its last event says it has stopped, so
// the measuring goes on for as long as a keyboard takes to arrive or leave.
const SETTLE_MS = 700;

// The taller of the two heights the window claims: `innerHeight` can shrink with
// the keyboard, and measured against that nothing would seem covered. Scaled,
// because a pinch shrinks the visible part without covering any of it.
function keyboardUp(viewport: VisualViewport): boolean {
  const full = Math.max(window.innerHeight, document.documentElement.clientHeight);

  return full - viewport.height * viewport.scale >= KEYBOARD_MIN_PX;
}

function publish(viewport: VisualViewport): void {
  const root = document.documentElement.style;

  if (!keyboardUp(viewport)) {
    root.removeProperty("--visible-height");
    root.removeProperty("--visible-top");

    return;
  }

  root.setProperty("--visible-height", `${Math.round(viewport.height)}px`);

  if (window.scrollY !== 0 || (viewport.scale === 1 && viewport.offsetTop > 0)) {
    window.scrollTo(0, 0);
  }

  root.setProperty("--visible-top", `${Math.max(0, Math.round(viewport.offsetTop))}px`);
}

export default function VisibleViewport() {
  useEffect(() => {
    const viewport = window.visualViewport;

    if (!viewport) {
      return;
    }

    let until = 0;
    let frame = 0;

    // Arrows rather than declarations: a hoisted one is not covered by the
    // guard above it, and these read the viewport that guard proved is there.
    const follow = () => {
      publish(viewport);
      frame = performance.now() < until ? requestAnimationFrame(follow) : 0;
    };
    const settle = () => {
      until = performance.now() + SETTLE_MS;
      frame ||= requestAnimationFrame(follow);
    };

    settle();
    viewport.addEventListener("resize", settle);
    viewport.addEventListener("scroll", settle);
    document.addEventListener("focusin", settle);
    document.addEventListener("focusout", settle);

    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener("resize", settle);
      viewport.removeEventListener("scroll", settle);
      document.removeEventListener("focusin", settle);
      document.removeEventListener("focusout", settle);
      document.documentElement.style.removeProperty("--visible-height");
      document.documentElement.style.removeProperty("--visible-top");
    };
  }, []);

  return null;
}
