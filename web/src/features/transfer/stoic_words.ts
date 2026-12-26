/** The words of a stoic. record, as Markdown that reads the way they were typed. */

const HEADING = /^# +(.+)(?:\n+|$)/u;
const WRITTEN = /[\p{L}\p{Extended_Pictographic}]/u;
const INDENTED = /^\s+\S/u;
// Lines of the same one of these belong together; any other two are paragraphs.
const BLOCKS = [/^\s*[-*+] /u, /^\s*\d+[.)] /u, /^\s*>/u];

/** Whether an answer says something, rather than being a rating or a list of choices. */
export const isWritten = (text: string) => WRITTEN.test(text);

/** Splits off the heading the app opens a titled entry with. */
export function titled(text: string): { title: string; body: string } {
  const lines = text.replaceAll("\r\n", "\n");
  const heading = HEADING.exec(lines);

  return heading
    ? { title: heading[1].trim(), body: lines.slice(heading[0].length) }
    : { title: "", body: lines };
}

function together(above: string, below: string): boolean {
  return (
    above.trim() === "" ||
    below.trim() === "" ||
    INDENTED.test(below) ||
    BLOCKS.some((block) => block.test(above) && block.test(below))
  );
}

/**
 * Every line its own paragraph, which is how the other app shows them. Markdown
 * would otherwise run lines together, and pull one after a quote into the quote.
 */
export function paragraphs(text: string): string {
  const lines = text.replaceAll("\r\n", "\n").split("\n");

  return lines
    .flatMap((line, at) => (at === 0 || together(lines[at - 1], line) ? [line] : ["", line]))
    .join("\n")
    .trim();
}
