import { halves, lexicon, standout, type Halves } from "./counts";
import type { Reading } from "./reader/types";

export type Fix = { kept: string; odds: string; rest: string; full: string; halves: Halves;
  /** Said when the sentence's own feeling has no counts, so the area's most raised topic is shown instead. */
  note: string };

export const the = (label: string) => (/^(Broca|Wernicke)/.test(label) ? label : `the ${label}`);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Both halves, always: how often the topic comes up here and overall, and the share that never mention it. */
export function bothHalves(h: Halves): { odds: string; rest: string } {
  return {
    odds: `Of published brain-scan studies with a result there, ${h.mention}% mention ${h.topic.label} in the title or abstract, against ${h.all}% of all studies.`,
    rest: `The other ${h.never}% never mention it.`,
  };
}

/** What the two shares do and don't show, in one line. */
export const compareLine = (h: Halves) =>
  h.compare === "more" ? `The area is a real clue: the topic comes up ${h.times} times as often. It is still a weak one.`
    : h.compare === "less" ? "A result there points slightly away from the topic, not toward it."
    : h.compare === "few" ? "There are too few studies of that pair to compare the two shares."
    : "These counts can’t show a clear difference between the two.";

/** The reader's reason, with its guess about a nickname said as a guess. */
export const whyLine = (r: Reading) => r.why.replace(/so I counted the (.+?), which the nickname is often used for/, (_, l) => `so ${the(l)} is my best guess`);

const ACTIVE = /\b(?:lit|light|activ|fire|firing|engag|respon|react|spik|surg|trigger|flar|glow|buzz|recruit|stimul|switch|turn|kick)/i;
// Anything that could still carry a conclusion. If one of these is left, the kept words are thrown away.
const LINK = /[,;:—–"“”?]|\b(?:so|because|since|therefore|thus|hence|then|mean(?:s|t|ing)?|prov\w+|show\w*|suggest\w*|reveal\w*|indicat\w*|confirm\w*|demonstrat\w*|tell\w*|told|know\w*|knew|explain\w*|evidence|signs? (?:of|that)|proof|which|that|who|why|how|and|but|if|whether|mak(?:es|ing)|made|caus\w+|leaving|left|of the brain)\b/i;
const FEELING = new RegExp(`(?<![\\w-])(?:${lexicon.topics.filter((t) => t.rank).flatMap((t) => t.words).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?!\\w)`, "i");

/** True only for "[When they saw it,] the area lit up [when they saw it]": what was seen, and nothing about what it means. */
function onlyTheFinding(s: string, label: string): boolean {
  const bare = s.replace(/ \(if that’s what “[^”]*” means\)/, "");
  const lead = bare.match(/^(?:when|while|after|as|during|before)\b[^,]{3,90},\s+/i)?.[0] ?? "";
  const main = bare.slice(lead.length);
  return main.split(" ").length >= 3 && s.length < 220 && ACTIVE.test(main) && !ACTIVE.test(lead) && !LINK.test(main) && !LINK.test(lead.replace(/,\s+$/, ""))
    && !FEELING.test(bare.replace(new RegExp(label, "gi"), "")) && !/\b(?:your|you|our|we)\b/i.test(bare)
    && !/\b(?:of|the|a|or|with|to|in)$/i.test(main) && !/^(?:when|while|after|as|during|before|activ|heighten|increas|a |an |burst)/i.test(main);
}

function keep(text: string, r: Reading, label: string): string {
  const w = r.weak[0];
  const guessed = r.rule === "nickname" && r.area?.start === w?.start;
  const nick = guessed ? text.slice(w.start, w.end).replace(/^(?:brain|mind)['’]s\s+/i, "").replace(/["“”]/g, "") : "";
  if (w && !["one-job", "pet-name", "tag"].includes(r.rule)) {
    let s: string;
    if (r.rule === "nickname") {
      const before = text.slice(0, w.start), after = text.slice(w.end).replace(/^\s+(?:of|in) (?:the|your|our|their) brains?\b/i, "");
      s = !guessed ? before.replace(/[\s,(–—-]*(?:\b(?:the|a|our|your|its|known|as|called|is|or)\b\s*)*$/i, "") + after.replace(/^\s*[,)]/, "")
        : before.replace(/\b(?:the|our|your|their|its|his|her)\s*$/i, "") + `${the(label)} (if that’s what “${nick}” means)` + after;
    } else if (w.start === 0) s = text.slice(w.end);
    else s = text.slice(0, w.start).replace(/[\s,;:(–—-]*(?:\b(?:which|that|this|it|and|but|a|an|is|are|the|region|area|part|often|also|commonly)\b[\s,]*)*$/i, "") + (r.rule === "hint" ? text.slice(w.end).replace(/^\s*(?:[,)–—]\s*)?/, " ") : "");
    s = s.replace(/\s+/g, " ").replace(/\s+([,.;:!?])/g, "$1").replace(/^[\s,;:]+|[\s,;:.!]+$/g, "");
    if (onlyTheFinding(s, label)) return `${cap(s)}.`;
  }
  // The safe sentence. No scan in the source means no scan in the rewrite.
  const start = guessed ? `If “${nick}” means ${the(label)}, ` : "", it = guessed ? "that area" : the(label);
  const event = ACTIVE.test(text) || /\b(?:scan|MRI|imaging)/i.test(text);
  if (!event || ["one-job", "pet-name", "tag"].includes(r.rule) || /\b(?:your|you|our|we|whenever|if)\b/i.test(text.replace(/\b(?:we|you) (?:can |now )?(?:know|tell|see)\b/gi, "")))
    return cap(`${start}${it} turns up in studies of many different things.`);
  const change = /\b(?:drop|fell|quiet|decreas|reduc|less|lower|dampen|shut|deactivat|dimm)/i.test(text) ? "a change" : "activity";
  if (/\b(?:scan|f?MRI|imaging)/i.test(text)) return cap(`${start}the scan showed ${change} ${guessed ? "there" : `in ${the(label)}`}.`);
  return cap(`${start}${it} was reported to ${change === "activity" ? "be active" : "change"}.`);
}

export function fix(text: string, r: Reading): Fix | null {
  if (r.verdict !== "too-strong" || !r.area) return null;
  const own = r.topic && halves(r.area.id, r.topic.id), other = own ? null : standout(r.area.id);
  const h = own || (other ? halves(r.area.id, other) : null);
  if (!h) return null;
  const kept = keep(text, r, h.area.label);
  const { odds, rest } = bothHalves(h);
  const note = own ? "" : `There are no counts here for what the sentence names, so this uses ${h.topic.label}, the topic that stands out most for ${the(h.area.label)}.`;
  return { kept, odds, rest, note, full: [kept, odds, rest, note].filter(Boolean).join(" "), halves: h };
}
