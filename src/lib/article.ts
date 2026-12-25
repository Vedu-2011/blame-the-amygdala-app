export const LIMIT = 20000;

/** Gets a pasted article ready to read: PDF line breaks joined, long runs of dots shortened, and no half sentence left at the cut. */
export function ready(t: string): { text: string; cut: boolean } {
  // Only a long line is joined to the next one. Short lines are lists and headings ("amygdala: fear"), and those stay apart.
  // A huge paste is cut before anything reads it: a few megabytes of "!" used to stop the page with an error.
  const start = t.slice(0, 5 * LIMIT);
  const all = start.replace(/([.!?])\1{3,}/g, "$1$1$1").replace(/([^\r\n]{39}[^\s.!?:;])[ \t]*\r?\n(?=[ \t]*[a-z])/g, "$1 ");
  if (all.length <= LIMIT && start.length === t.length) return { text: all, cut: false };
  const part = all.slice(0, LIMIT), whole = part.match(/^[\s\S]*(?:[.!?]["”’)]?(?=\s)|\n)/)?.[0];
  return { text: whole?.trim() ? whole : part, cut: true };
}
