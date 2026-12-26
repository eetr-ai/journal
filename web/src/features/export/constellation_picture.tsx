import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import type { Nodes } from "mdast";
import ConstellationGraph from "@/features/widgets/components/constellation_graph";
import ConstellationLegend from "@/features/widgets/components/constellation_legend";
import { layoutOf } from "@/features/widgets/constellation_layout";
import type { Constellation } from "@/features/widgets/constellation";
import type { WidgetsDictionary } from "@/i18n/en_widgets";
import { keyOf, type ConstellationKey } from "./constellation_key";
import { cardsIn } from "./kept_cards";
import type { PreparedPicture } from "./pictures";
import { borrowedCorner, PRINTED_WIDTH_PX, rasterised, type Size } from "./rasterise";

/**
 * A constellation as a picture a document can hold, drawn in this tab.
 *
 * The card's own graph is rendered off-screen on the paper palette, every
 * colour and font it takes from the stylesheet is written onto the SVG itself,
 * and the result is rasterised: a picture outside the page has no stylesheet.
 * Its legend is drawn beside it, only to read the colours off.
 * A drawing that fails is absent, and the document says what stood there.
 */

type Words = WidgetsDictionary["constellation"];

/** A constellation's picture, and what it takes to read it. */
export interface Drawing extends PreparedPicture {
  key: ConstellationKey;
}

const STYLED = [
  "fill",
  "fill-opacity",
  "stroke",
  "stroke-opacity",
  "stroke-width",
  "stroke-dasharray",
  "stroke-linejoin",
  "paint-order",
  "opacity",
  "font-family",
  "font-size",
  "font-weight",
  "text-anchor",
  "dominant-baseline",
];

/** The same constellation, keyed by what it says, finds the same drawing. */
export function drawingKey(constellation: Constellation): string {
  return JSON.stringify(constellation);
}

function inlined(svg: SVGSVGElement): string {
  for (const element of [svg, ...svg.querySelectorAll<SVGElement>("*")]) {
    const style = getComputedStyle(element);
    element.setAttribute(
      "style",
      STYLED.map((name) => `${name}:${style.getPropertyValue(name)}`).join(";"),
    );
  }

  return new XMLSerializer().serializeToString(svg);
}

function sizeOf(svg: SVGSVGElement): Size {
  const box = svg.viewBox.baseVal;

  return {
    width: PRINTED_WIDTH_PX,
    height: Math.round((PRINTED_WIDTH_PX * box.height) / box.width),
  };
}

async function drawOne(constellation: Constellation, t: Words): Promise<Drawing | null> {
  const host = borrowedCorner();
  const root = createRoot(host);

  try {
    const layout = layoutOf(constellation);
    flushSync(() =>
      root.render(
        <>
          <ConstellationGraph
            constellation={constellation}
            label=""
            large={false}
            layout={layout}
            t={t}
          />
          <ConstellationLegend constellation={constellation} large={false} t={t} />
        </>,
      ),
    );
    const svg = host.querySelector("svg");

    if (!svg) {
      return null;
    }

    const size = sizeOf(svg);
    const data = await rasterised(inlined(svg), size);

    return data
      ? { data, ...size, caption: constellation.title, key: keyOf(host, constellation, layout, t) }
      : null;
  } catch {
    return null;
  } finally {
    root.unmount();
    host.remove();
  }
}

/** Every constellation in the parsed words that could be drawn, by its key. */
export async function drawConstellations(
  tree: Nodes,
  source: string,
  t: Words,
): Promise<Map<string, Drawing>> {
  const ret = new Map<string, Drawing>();

  // One at a time: each borrows the same corner of the page to be drawn in.
  for (const constellation of cardsIn(tree, source, "constellation")) {
    const drawn = await drawOne(constellation, t);

    if (drawn) {
      ret.set(drawingKey(constellation), drawn);
    }
  }

  return ret;
}
