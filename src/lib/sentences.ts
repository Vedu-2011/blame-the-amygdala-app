const ABBR = /(?:\b(?:Dr|Mr|Mrs|Ms|Prof|St|vs|etc|e\.g|i\.e|U\.S|U\.K|No|Jr|Sr|Inc|al)|\b[A-Z])\.$/;

export function sentences(text: string): { text: string; start: number }[] {
  const out: { text: string; start: number }[] = [];
  let from = 0;
  const push = (to: number) => {
    const s = text.slice(from, to), lead = s.length - s.trimStart().length;
    if (s.trim()) out.push({ text: s.trim(), start: from + lead });
    from = to;
  };
  for (const m of text.matchAll(/(?<![.!?…])[.!?…]+["”’)\]]*(?=\s)|\n+/g)) {
    const end = m.index + m[0].length;
    if (m[0] === "." && ABBR.test(text.slice(from, end))) continue;
    push(end);
  }
  push(text.length);
  return out;
}
