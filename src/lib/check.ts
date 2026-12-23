import { lexicon } from "./counts";
import { fix, type Fix } from "./rewrite";
import { read } from "./reader/read";
import type { Reading } from "./reader/types";

export type Checked = { text: string; start: number; reading: Reading; fix: Fix | null };

const ABBR = /(?:\b(?:Dr|Mr|Mrs|Ms|Prof|St|vs|etc|e\.g|i\.e|U\.S|U\.K|No|Jr|Sr|Inc|al)|\b[A-Z])\.$/;

export function sentences(text: string): { text: string; start: number }[] {
  const out: { text: string; start: number }[] = [];
  let from = 0;
  const push = (to: number) => {
    const s = text.slice(from, to), lead = s.length - s.trimStart().length;
    if (s.trim()) out.push({ text: s.trim(), start: from + lead });
    from = to;
  };
  for (const m of text.matchAll(/[.!?…]+["”’)\]]*(?=\s)|\n+/g)) {
    const end = m.index + m[0].length;
    if (m[0] === "." && ABBR.test(text.slice(from, end))) continue;
    push(end);
  }
  push(text.length);
  return out;
}

const CARRIES_ON = /^(?:so\b|therefore|thus|in short|in other words|(?:that|this|it|which) (?:means?|proves?|shows?|suggests?|tells us|is why)|that[’']s why|the (?:conclusion|result|verdict)\b)/i;

/** Reads every sentence. "The insula lit up. So they loved it." is read as one claim. */
export function check(text: string): Checked[] {
  const list = sentences(text.slice(0, 20000));
  const out: Checked[] = [];
  for (let i = 0; i < list.length; i++) {
    const s = list[i], next = list[i + 1];
    let reading = read(s.text, lexicon), body = s.text;
    if (next && CARRIES_ON.test(next.text) && (reading.verdict !== "not-this-kind" || reading.rule === "only-activity") && reading.verdict !== "too-strong") {
      const joined = text.slice(s.start, next.start + next.text.length);
      const r = read(joined, lexicon);
      if (r.verdict === "too-strong") { reading = r; body = joined; i++; }
    }
    let fixed = fix(body, reading);
    if (reading.verdict === "too-strong" && !fixed)
      reading = { ...reading, verdict: "cant-tell", rule: "no-counts", why: "It looks like the leap, but I have no study counts for that pair.", weak: [] };
    if (!fixed) fixed = null;
    out.push({ text: body, start: s.start, reading, fix: fixed });
  }
  return out;
}

/** The one answer for a whole paste: the most serious thing in it. */
export function headline(list: Checked[]): Checked | null {
  const rank = { "too-strong": 0, "cant-tell": 1, fair: 2, "not-this-kind": 3 } as const;
  return [...list].sort((a, b) => rank[a.reading.verdict] - rank[b.reading.verdict])[0] ?? null;
}
