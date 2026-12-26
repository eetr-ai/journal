"use client";

import PictureDialog from "./picture_dialog";
import { asImageUrl, type DrawnDiagram } from "../draw_diagram";
import type { Diagram } from "../diagram";
import type { Point } from "../constellation_layout";
import type { WidgetsDictionary } from "@/i18n/en_widgets";

export interface DiagramDialogOptions {
  diagram: Diagram;
  drawn: DrawnDiagram;
  t: WidgetsDictionary["viewer"];
  /** Must be stable: the dialog reopens whenever it changes. */
  onClose: () => void;
}

// Nothing in a diagram moves on its own.
const NOTHING_MOVES: Point[] = [];
const HALF = 0.5;

/** The diagram large, over the page. Still an image, centred on the origin zooming works about. */
export default function DiagramDialog(options: DiagramDialogOptions) {
  const { diagram, drawn } = options;
  const { height, width } = drawn;
  const left = -width * HALF;
  const top = -height * HALF;

  return (
    <PictureDialog
      footer={
        diagram.alt === diagram.title ? undefined : (
          <p className="text-sm text-muted">{diagram.alt}</p>
        )
      }
      onClose={options.onClose}
      renderPicture={(_, view) => (
        <svg
          aria-hidden
          className="h-full w-full select-none"
          viewBox={`${left} ${top} ${width} ${height}`}
        >
          <g transform={view}>
            <image height={height} href={asImageUrl(drawn.svg)} width={width} x={left} y={top} />
          </g>
        </svg>
      )}
      places={NOTHING_MOVES}
      t={options.t}
      title={diagram.title}
    />
  );
}
