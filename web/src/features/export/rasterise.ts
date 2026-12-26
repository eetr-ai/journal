/**
 * An SVG as a PNG, drawn in this tab and handed to nobody: a Word document
 * holds pictures as pixels.
 */

export interface Size {
  width: number;
  height: number;
}

/** A picture as PNG bytes, and the size to print it at. */
export interface Pixels extends Size {
  data: Uint8Array;
}

// The width a picture is printed at, in the 96-to-the-inch pixels a document
// measures pictures in.
export const PRINTED_WIDTH_PX = 600;
// Drawn at twice the size it is printed at, so the words stay sharp.
const DENSITY = 2;

export async function rasterised(markup: string, size: Size): Promise<Uint8Array | null> {
  const url = URL.createObjectURL(new Blob([markup], { type: "image/svg+xml" }));

  try {
    const image = new Image(size.width * DENSITY, size.height * DENSITY);
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
    const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));

    return png ? new Uint8Array(await png.arrayBuffer()) : null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Somewhere on the paper palette to draw in. Whoever borrows it removes it. */
export function borrowedCorner(): HTMLDivElement {
  const ret = document.createElement("div");
  ret.setAttribute("data-export-host", "");
  ret.setAttribute("aria-hidden", "true");
  // Off-screen but laid out: a hidden element has no computed colours to copy.
  ret.style.cssText = `position:fixed;left:-10000px;top:0;width:${PRINTED_WIDTH_PX}px;height:${PRINTED_WIDTH_PX}px`;
  document.body.append(ret);

  return ret;
}
