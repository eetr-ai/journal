"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import DiagramDialog from "./diagram_dialog";
import ExpandButton from "./expand_button";
import WidgetFrame from "./widget_frame";
import { asImageUrl, type DrawnDiagram, type Undrawn } from "../draw_diagram";
import { useDiagram } from "../use_diagram";
import type { Diagram } from "../diagram";
import type { Dictionary } from "@/i18n/en";

export interface DiagramWidgetOptions {
  diagram: Diagram;
  t: Dictionary;
}

interface PictureOptions {
  diagram: Diagram;
  drawn: DrawnDiagram | Undrawn | null;
  t: Dictionary["widgets"]["diagram"];
}

// Without its picture a diagram is still its lines, which say most of it.
function Picture(options: PictureOptions) {
  const { diagram, drawn, t } = options;

  if (drawn === null) {
    return <p className="text-xs text-muted">{t.drawing}</p>;
  }

  if (typeof drawn === "string") {
    return (
      <>
        <p className="text-xs text-accent">{t[drawn]}</p>
        <pre className="overflow-x-auto rounded-lg bg-surface-muted p-3 text-xs">
          {diagram.source}
        </pre>
      </>
    );
  }

  return (
    <Image
      alt={diagram.alt}
      className="mx-auto h-auto max-h-112 w-auto max-w-full"
      data-diagram=""
      height={Math.ceil(drawn.height)}
      src={asImageUrl(drawn.svg)}
      unoptimized
      width={Math.ceil(drawn.width)}
    />
  );
}

/**
 * A diagram or a chart the agent wrote. The card is a glance; expanded, it can
 * be panned and zoomed. `data-drawing` is on it until its picture is in place.
 */
export default function DiagramWidget(options: DiagramWidgetOptions) {
  const { diagram, t } = options;
  const host = useRef<HTMLDivElement>(null);
  const drawn = useDiagram(diagram.source, host);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const ready = drawn !== null && typeof drawn !== "string" ? drawn : null;

  return (
    <WidgetFrame
      actions={
        ready ? (
          <ExpandButton label={t.widgets.viewer.expand} onExpand={() => setOpen(true)} />
        ) : undefined
      }
      label={<span className="font-semibold text-brand-strong">{t.widgets.diagram.label}</span>}
    >
      <h3 className="text-base font-semibold">{diagram.title}</h3>
      <div data-drawing={drawn === null ? "" : undefined} ref={host}>
        <Picture diagram={diagram} drawn={drawn} t={t.widgets.diagram} />
      </div>
      {open && ready ? (
        <DiagramDialog diagram={diagram} drawn={ready} onClose={close} t={t.widgets.viewer} />
      ) : null}
    </WidgetFrame>
  );
}
