"use client";

import ConstellationGraph from "./constellation_graph";
import ConstellationLegend from "./constellation_legend";
import PictureDialog from "./picture_dialog";
import type { Constellation } from "../constellation";
import type { Layout } from "../constellation_layout";
import type { WidgetsDictionary } from "@/i18n/en_widgets";

export interface ConstellationDialogOptions {
  constellation: Constellation;
  layout: Layout;
  t: WidgetsDictionary;
  title: string;
  /** The picture's accessible name. */
  label: string;
  onClose: () => void;
}

/** The constellation large, over the page, where a person can also be dragged to move them. */
export default function ConstellationDialog(options: ConstellationDialogOptions) {
  const { constellation, layout } = options;
  const t = options.t.constellation;

  return (
    <PictureDialog
      footer={<ConstellationLegend constellation={constellation} large t={t} />}
      onClose={options.onClose}
      renderPicture={(at, view) => (
        <ConstellationGraph
          at={at}
          constellation={constellation}
          label={options.label}
          large
          layout={layout}
          t={t}
          view={view}
        />
      )}
      places={layout.at}
      t={options.t.viewer}
      title={options.title}
    />
  );
}
