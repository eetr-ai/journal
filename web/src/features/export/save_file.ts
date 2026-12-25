"use client";

/** Hands bytes made in this browser to its downloads, under `name`. */
export function saveFile(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  // The click has handed the bytes to the download; the URL is only a handle on them.
  setTimeout(() => URL.revokeObjectURL(url));
}
