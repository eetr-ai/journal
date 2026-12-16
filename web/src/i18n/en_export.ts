// Taking an entry out of the journal: printed to a PDF, or as a Word document.
const exporting = {
  open: "Export this entry",
  print: "Print or save as PDF",
  docx: "Download as Word (.docx)",
  working: "Preparing the document...",
  waiting: "Waiting for this day's pictures...",
  failed: "The document could not be made. Nothing left this browser — try again in a moment.",
  // Stands in for a card a document cannot draw.
  constellation: "A constellation of the people in your life, drawn in the journal.",
  memory: "A memory from your journal.",
  picture: "A picture that could not be unlocked.",
  // Under a constellation whose rings were renamed, innermost first.
  rings: "Rings, from the centre out: {rings}",
};

export type ExportDictionary = typeof exporting;

export default exporting;
