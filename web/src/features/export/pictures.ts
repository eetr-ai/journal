import type { OpenedImage } from "@/features/images/types";

/**
 * Pictures made ready for a Word document, in the browser and nowhere else.
 *
 * Each is drawn onto a canvas and taken back off as a PNG: Word cannot hold a
 * WebP, and drawing it is also how its size is learned. A picture the key would
 * not open, or the browser will not decode, is simply absent from the map.
 */

/** A picture as a document holds it: PNG bytes and the size to print it at. */
export interface PreparedPicture {
  data: Uint8Array;
  width: number;
  height: number;
  caption: string;
}

// The printable width of a Letter or A4 page at Word's default margins, in the
// 96-to-the-inch pixels a document measures pictures in.
const PAGE_WIDTH_PX = 600;

const DATA_URL = /^data:([^;,]+);base64,([\s\S]*)$/u;

function bytesOf(src: string): Blob | null {
  const found = DATA_URL.exec(src);

  if (!found) {
    return null;
  }

  const binary = atob(found[2]);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));

  return new Blob([bytes], { type: found[1] });
}

function fitted(bitmap: ImageBitmap): { width: number; height: number } {
  const scale = Math.min(1, PAGE_WIDTH_PX / bitmap.width);

  return { width: Math.round(bitmap.width * scale), height: Math.round(bitmap.height * scale) };
}

async function asPng(bitmap: ImageBitmap): Promise<Uint8Array | null> {
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0);

  const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));

  return png ? new Uint8Array(await png.arrayBuffer()) : null;
}

async function prepareOne(image: OpenedImage): Promise<PreparedPicture | null> {
  const blob = image.src ? bytesOf(image.src) : null;

  if (!blob) {
    return null;
  }

  try {
    const bitmap = await createImageBitmap(blob);
    const data = await asPng(bitmap);
    const size = fitted(bitmap);
    bitmap.close();

    return data ? { data, ...size, caption: image.caption } : null;
  } catch {
    return null;
  }
}

/** Every picture that could be made ready, by id. */
export async function preparePictures(
  images: OpenedImage[],
): Promise<Map<string, PreparedPicture>> {
  const ready = await Promise.all(
    images.map(async (image) => [image.id, await prepareOne(image)] as const),
  );
  const ret = new Map<string, PreparedPicture>();

  for (const [id, picture] of ready) {
    if (picture) {
      ret.set(id, picture);
    }
  }

  return ret;
}
