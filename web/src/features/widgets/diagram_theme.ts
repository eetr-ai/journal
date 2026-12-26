import type { MermaidConfig } from "mermaid";

/**
 * The app's palette as Mermaid takes one. Read off an element rather than the
 * page, so a diagram on paper takes the paper colours whatever is on screen.
 */

// The colours handed to data, in the order they are handed out.
const DATA = [
  "--constellation-1",
  "--constellation-2",
  "--constellation-3",
  "--constellation-4",
  "--constellation-5",
  "--constellation-6",
];
// How many entries Mermaid reads from each of its lists.
const SCALE_LENGTH = 12;
const SERIES_LENGTH = 20;

function cycled(colours: string[], length: number): string[] {
  return Array.from({ length }, (_, at) => colours[at % colours.length]);
}

/** Every colour a diagram uses, from the custom properties in force on `element`. */
export function diagramTheme(element: Element): MermaidConfig {
  const style = getComputedStyle(element);
  const role = (name: string) => style.getPropertyValue(name).trim();
  const surface = role("--surface");
  const raised = role("--surface-muted");
  const ink = role("--foreground");
  const border = role("--border");
  const brand = role("--brand");
  const data = DATA.map(role);
  // Where words sit on a colour it is a tint, so the ink reads in either scheme.
  const tints = data.map((colour) => `color-mix(in srgb, ${colour} 45%, ${surface})`);

  return {
    theme: "base",
    fontFamily: style.fontFamily,
    themeVariables: {
      background: surface,
      primaryColor: raised,
      primaryTextColor: ink,
      primaryBorderColor: brand,
      secondaryColor: raised,
      secondaryTextColor: ink,
      secondaryBorderColor: border,
      tertiaryColor: surface,
      tertiaryTextColor: ink,
      tertiaryBorderColor: border,
      textColor: ink,
      titleColor: ink,
      lineColor: role("--muted"),
      clusterBkg: surface,
      clusterBorder: border,
      edgeLabelBackground: surface,
      noteBkgColor: raised,
      noteTextColor: ink,
      noteBorderColor: role("--highlight"),
      seriesTextColor: ink,
      scaleLabelColor: ink,
      git0: brand,
      gitBranchLabel0: role("--on-brand"),
      plotColorArray: data,
      cScale: cycled(tints, SCALE_LENGTH),
      cScaleInv: cycled(data, SCALE_LENGTH),
      cScaleLabel: cycled([ink], SCALE_LENGTH),
      seriesColorArray: cycled(tints, SERIES_LENGTH),
    },
  };
}
