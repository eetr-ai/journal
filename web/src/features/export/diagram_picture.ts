import type { Nodes } from "mdast";
import { diagramTheme } from "@/features/widgets/diagram_theme";
import { drawDiagram, type DrawnDiagram } from "@/features/widgets/draw_diagram";
import { cardsIn } from "./kept_cards";
import type { PreparedPicture } from "./pictures";
import { borrowedCorner, PRINTED_WIDTH_PX, rasterised, type Size } from "./rasterise";

/**
 * An entry's diagrams as pictures a document can hold, on the paper palette.
 * One that cannot be drawn is absent, and the document keeps its lines instead.
 */

// Leaves room on a Letter page, at Word's default margins, for the title.
const PRINTED_HEIGHT_PX = 780;

function printed(drawn: DrawnDiagram): Size {
  const scale = Math.min(1, PRINTED_WIDTH_PX / drawn.width, PRINTED_HEIGHT_PX / drawn.height);

  return { width: Math.round(drawn.width * scale), height: Math.round(drawn.height * scale) };
}

async function pictureOf(
  source: string,
  host: Element,
): Promise<Omit<PreparedPicture, "caption"> | null> {
  const drawn = await drawDiagram(source, diagramTheme(host));

  if (typeof drawn === "string") {
    return null;
  }

  const size = printed(drawn);
  const data = await rasterised(drawn.svg, size).catch(() => null);

  return data ? { data, ...size } : null;
}

/** Every diagram in the parsed words that could be drawn, by its source. */
export async function drawDiagrams(
  tree: Nodes,
  source: string,
): Promise<Map<string, PreparedPicture>> {
  const ret = new Map<string, PreparedPicture>();
  const host = borrowedCorner();

  try {
    for (const diagram of cardsIn(tree, source, "mermaid")) {
      const picture = await pictureOf(diagram.source, host);

      if (picture) {
        ret.set(diagram.source, { ...picture, caption: diagram.alt });
      }
    }
  } finally {
    host.remove();
  }

  return ret;
}
