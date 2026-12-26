import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";
import { diagramTheme } from "./diagram_theme";
import { drawDiagram, type DrawnDiagram, type Undrawn } from "./draw_diagram";

// The scheme is a class on <html>, and changes without a reload.
function onScheme(changed: () => void): () => void {
  const observer = new MutationObserver(changed);

  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

  return () => observer.disconnect();
}

const scheme = () => document.documentElement.className;
const noScheme = () => "";

/**
 * The lines drawn in the colours in force on `host`, and drawn again when the
 * scheme changes. Null while the first drawing is on its way; after that the
 * last one stands until the next replaces it.
 */
export function useDiagram(
  source: string,
  host: RefObject<HTMLElement | null>,
): DrawnDiagram | Undrawn | null {
  const [drawn, setDrawn] = useState<DrawnDiagram | Undrawn | null>(null);
  const colours = useSyncExternalStore(onScheme, scheme, noScheme);

  useEffect(() => {
    if (!host.current) {
      return undefined;
    }

    let abandoned = false;

    void drawDiagram(source, diagramTheme(host.current)).then((result) => {
      if (!abandoned) {
        setDrawn(result);
      }
    });

    return () => {
      abandoned = true;
    };
    // `colours` is read through the host: it is here because it changes what is there.
  }, [colours, host, source]);

  return drawn;
}
