/**
 * Resolves once every diagram under `root` is a picture ready to be painted, or
 * has said it cannot be one. Printing copies the page as it stands, so what is
 * still being drawn would print as a blank. Gives up waiting after a while: a
 * printout missing a picture is better than none.
 */

const PATIENCE_MS = 8000;

function settled(root: Element): Promise<void> {
  return new Promise((resolve) => {
    const observer = new MutationObserver(check);

    function check() {
      if (!root.querySelector("[data-drawing]")) {
        observer.disconnect();
        resolve();
      }
    }

    observer.observe(root, { attributes: true, childList: true, subtree: true });
    setTimeout(() => {
      observer.disconnect();
      resolve();
    }, PATIENCE_MS);
    check();
  });
}

export async function whenDrawn(root: Element): Promise<void> {
  await settled(root);
  // A picture that will not decode is not worth holding the rest back for.
  await Promise.allSettled(
    [...root.querySelectorAll<HTMLImageElement>("img[data-diagram]")].map((image) =>
      image.decode(),
    ),
  );
}
