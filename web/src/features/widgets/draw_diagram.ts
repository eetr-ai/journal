import type { MermaidConfig } from "mermaid";

/**
 * A diagram's lines as a picture, drawn in this tab.
 *
 * What comes back is only ever to be shown as an image, never put in the page
 * as markup: an SVG shown as an image runs no script and fetches nothing, so
 * whatever the lines say, they cannot reach the page or call out of it.
 */

export interface DrawnDiagram {
  svg: string;
  width: number;
  height: number;
}

/** `unreadable`: the lines are not valid. `unavailable`: what draws them did not load or broke. */
export type Undrawn = "unreadable" | "unavailable";

// About a page's width on paper, and past a card's on screen: layouts that can
// are folded to fit it, so words stay a readable size.
const FIT_WIDTH_PX = 600;
const MAX_EDGES = 200;

// The look is the app's: a diagram's own directives may not change it.
const LOCKED = ["theme", "themeVariables", "themeCSS", "fontFamily", "look", "layout"];

// The ways the lines themselves can be at fault. The rest is ours: each kind's
// renderer loads on its first drawing, and one that does not is an error too.
const LINES_AT_FAULT = new Set(["SYNTAX", "SEMANTIC", "UNSUPPORTED_DIAGRAM", "LIMIT"]);

// An image is sized by its own attributes; a percentage would leave it none.
function sized(svg: string, width: number, height: number): string {
  return svg.replace(/(<svg\b[^>]*?) width="100%"/u, `$1 width="${width}" height="${height}"`);
}

/** The picture, or why there is none. Never throws. */
export async function drawDiagram(
  source: string,
  theme: MermaidConfig,
): Promise<DrawnDiagram | Undrawn> {
  // Loaded with the first diagram: most conversations never draw one.
  const mermaid = await import("mermaid").catch(() => null);

  if (!mermaid) {
    return "unavailable";
  }

  try {
    const { svg, width, height } = await mermaid.render("diagram", source, {
      availableWidth: FIT_WIDTH_PX,
      config: { ...theme, securityLevel: "stricter", maxEdges: MAX_EDGES, secure: LOCKED },
    });

    return { svg: sized(svg, width, height), width, height };
  } catch (error) {
    const fault = error instanceof mermaid.MermaidError && LINES_AT_FAULT.has(error.code);

    return fault ? "unreadable" : "unavailable";
  }
}

export function asImageUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
