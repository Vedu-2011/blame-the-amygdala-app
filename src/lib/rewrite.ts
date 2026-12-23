import { halves, standout, type Halves } from "./counts";
import type { Reading } from "./reader/types";

export type Fix = { kept: string; odds: string; rest: string; full: string; halves: Halves;
  /** True when the sentence's own feeling has no counts and the area's most raised topic is shown instead. */
  swapped: boolean };

const the = (label: string) => (/^(Broca|Wernicke)/.test(label) ? label : `the ${label}`);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Both halves, always: how often the topic comes up here and overall, and the share that never mention it. */
export function bothHalves(h: Halves): { odds: string; rest: string } {
  return {
    odds: `Of published brain-scan studies reporting activity there, ${h.mention}% mention ${h.topic.label} in the title or abstract, against ${h.all}% of all studies.`,
    rest: `The other ${h.never}% never mention it.`,
  };
}

function keep(text: string, r: Reading, label: string): string {
  const w = r.weak[0];
  const plain = `The scan showed activity in ${the(label)}.`;
  if (!w) return plain;
  let s: string;
  if (r.rule === "nickname") {
    const named = r.area && r.area.start !== w.start;
    const before = text.slice(0, w.start), after = text.slice(w.end);
    s = named ? before.replace(/[\s,(–—-]*(?:\b(?:the|a|our|your|its|known|as|called|is|or)\b\s*)*$/i, "") + after.replace(/^\s*[,)]/, "")
      : before.replace(/\b(?:the|our|your|their|its|his|her)\s*$/i, (m) => (/^[A-Z]/.test(m) ? "The " : "the ")) + (/(?:the|our|your|their|its|his|her)\s*$/i.test(before) ? label : the(label)) + after;
  } else if (w.start === 0) s = text.slice(w.end);
  else s = text.slice(0, w.start).replace(/[\s,;:(–—-]*(?:\b(?:which|that|this|it|and|but|a|an|is|are|the|region|area|part|often|also|commonly)\b[\s,]*)*$/i, "") + (r.rule === "hint" ? text.slice(w.end).replace(/^\s*(?:[,)–—]\s*)?/, " ") : "");
  s = s.replace(/\s+/g, " ").replace(/\s+([,.;:!?])/g, "$1").replace(/^[\s,;:]+|[\s,;:.!?]+$/g, "");
  const ok = s.split(" ").length >= 3 && s.length < 220 && !/["“”]/.test(s) && /\b(lit|light|activ|fire|engag|respon|react|spik|surg|trigger|flar|glow|buzz|recruit|stimul|switch|turn|kick)/i.test(s)
    && !/\b(?:of|the|a|and|or|with|to|in|that|which|scans? show\w*)$/i.test(s) && /^(?!(?:activ|heighten|increas|a |an |burst))/i.test(s);
  return ok ? `${cap(s)}.` : plain;
}

export function fix(text: string, r: Reading): Fix | null {
  if (r.verdict !== "too-strong" || !r.area ) return null;
  const own = r.topic && halves(r.area.id, r.topic.id), other = own ? null : standout(r.area.id);
  const h = own || (other ? halves(r.area.id, other) : null);
  if (!h) return null;
  // No scan in the sentence means no scan in the rewrite.
  const jobOnly = ["one-job", "pet-name", "tag"].includes(r.rule) || (r.rule === "nickname" && !/\b(?:lit|light|activ|fir(?:e|ing)|respon|react|spik|scan|MRI|engag|surg|trigger|flar|glow|buzz|stimul|switch|turn|kick)/i.test(text));
  const kept = jobOnly ? `${cap(the(h.area.label))} turns up in studies of many different things.` : keep(text, r, h.area.label);
  const { odds, rest } = bothHalves(h);
  const swapped = !own;
  return { kept, odds, rest, full: `${kept} ${odds} ${rest}`, halves: h, swapped };
}
