import { ringName, scaleOf } from "@/features/widgets/constellation_text";
import type { Constellation } from "@/features/widgets/constellation";
import type { Layout } from "@/features/widgets/constellation_layout";
import type { WidgetsDictionary } from "@/i18n/en_widgets";

/**
 * What a constellation's picture needs beside it to be read on paper: which
 * colour is which circle, what distance means, and what the rings are called
 * when they were renamed. Read off the card's own legend as drawn, so the
 * colours are the ones in the picture.
 */

type Words = WidgetsDictionary["constellation"];

export interface Swatch {
  name: string;
  /** RRGGBB, as a document takes a colour. */
  colour: string;
}

export interface ConstellationKey {
  swatches: Swatch[];
  /** What nearer the centre means; empty when renamed rings leave it unsaid. */
  scale: string;
  /** The rings' names innermost first, only when they were renamed. */
  rings: string[];
}

const HEX = 16;
const BYTE_DIGITS = 2;
const RGB = 3;

// The browser resolves any colour syntax the stylesheet uses; one painted pixel
// reads it back as plain RGB.
function hexOf(colour: string): string {
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext("2d");

  if (!context) {
    return "";
  }

  context.fillStyle = colour;
  context.fillRect(0, 0, 1, 1);

  return Array.from(context.getImageData(0, 0, 1, 1).data.slice(0, RGB), (value) =>
    value.toString(HEX).padStart(BYTE_DIGITS, "0"),
  ).join("");
}

function swatchesIn(legend: Element): Swatch[] {
  return [...legend.querySelectorAll("li")].flatMap((item) => {
    const dot = item.querySelector("span");

    return dot
      ? [{ name: item.textContent ?? "", colour: hexOf(getComputedStyle(dot).backgroundColor) }]
      : [];
  });
}

/** The key, with as many ring names as the picture draws rings. */
export function keyOf(
  host: Element,
  constellation: Constellation,
  drawn: Layout,
  t: Words,
): ConstellationKey {
  return {
    swatches: swatchesIn(host),
    scale: scaleOf(constellation, t),
    rings:
      constellation.rings.length === 0
        ? []
        : drawn.rings.map((_, ring) => ringName(constellation, ring, t)),
  };
}
