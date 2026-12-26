/**
 * A diagram or a chart, written in Mermaid between the fences:
 *
 *     :::mermaid{title="A Sunday" alt="A bad night leads to coffee, and back to a bad night"}
 *     flowchart TD
 *       night[Bad night] --> coffee[Coffee] --> night
 *     :::
 *
 * Only what can be checked without drawing is checked here: it is titled, it
 * is of a size and a kind this app draws. Whether the lines themselves hold is
 * only known once they are drawn.
 */

export interface Diagram {
  name: "mermaid";
  title: string;
  /** What it shows, for whoever cannot see it; the title when nothing was said. */
  alt: string;
  source: string;
}

const MAX_TITLE_CHARS = 80;
const MAX_ALT_CHARS = 300;
// Several times a diagram that still reads on a card.
const MAX_SOURCE_CHARS = 5000;

// The first word of a diagram, by the kinds the agent is taught.
const KIND =
  /^(?:flowchart|graph|sequenceDiagram|stateDiagram(?:-v2)?|classDiagram|erDiagram|timeline|gantt|journey|mindmap|kanban|pie|quadrantChart|xychart(?:-beta)?|sankey(?:-beta)?|radar-beta)(?=[\s;:]|$)/u;

export interface WrittenDiagram {
  attributes: Record<string, string | null | undefined>;
  body: string;
}

function tidy(value: string | null | undefined, max: number): string {
  const trimmed = (value ?? "").trim().replaceAll(/\s+/gu, " ");

  return trimmed.length <= max ? trimmed : `${trimmed.slice(0, max - 1).trimEnd()}…`;
}

/** A titled diagram of a kind that is drawn here, or null. Never clipped: half of one is another. */
export function diagramFrom(written: WrittenDiagram): Diagram | null {
  const title = tidy(written.attributes.title, MAX_TITLE_CHARS);
  // Its own indentation is kept: in some kinds, that is what says what belongs to what.
  const source = written.body.replace(/^(?:[ \t]*\n)+/u, "").trimEnd();

  if (title === "" || source.length > MAX_SOURCE_CHARS || !KIND.test(source.trimStart())) {
    return null;
  }

  return {
    name: "mermaid",
    title,
    alt: tidy(written.attributes.alt, MAX_ALT_CHARS) || title,
    source,
  };
}
