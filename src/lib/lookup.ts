import { counts, halves, lexicon, type Halves } from "./counts";
import { findAll, NICK_AREA, NICKNAME, OTHER_AREA } from "./reader/find";
import type { Hit } from "./reader/types";
import { sentences } from "./sentences";
import { cap, the } from "./words";

/** One brain area with, when the sentence names one, the feeling or ability it is tied to. It never says whether the sentence is right. */
export type Pair = {
  area: string; areaWord: string; topicWord: string | null;
  /** The nickname this area is a guess for, like "fear center". */
  nickname: string | null;
  halves: Halves | null;
  /** What studies with a result there mention most, plus the sentence's own topic. */
  top: Halves[];
  /** The sentence to copy. The last part is the half people leave out. */
  fair: { lead: string; rest: string; end: string };
};
export type Lookup = { text: string; start: number; words: { start: number; end: number }[]; pairs: Pair[]; more: number; gap: string | null };

/** Signs that a sentence is about a brain or a scan, for words that also mean other things. */
export const BRAIN = /\bbrain|neuro|MRI|\bscan|\b(?:lit|lights?|lighting)\b|\bactiv(?:e|ates?|ated|ating|ation|ations|ity)\b/i;
const NEXT_PART = /^(?:so\b|therefore|thus|in short|in other words|instead\b|(?:that|this|it|which) (?:means?|proves?|shows?|suggests?|tells us|is why)|that[’']s why|the (?:conclusion|result|verdict)\b)/i;
const MOST = 4;
const END = "One active area can’t show on its own what someone felt or thought.";
/** "fear or threat" is a narrower copy of "fear, threat or anxiety", so listing both would count the same words twice. */
const COPY = "fear_threat";
const rank = new Map(lexicon.topics.map((t) => [t.id, t.rank ?? 0]));

const NO_COUNTS = `I don’t have counts for the brain area it names. I have them for ${counts.areas.length} areas, listed on the method page.`;
/** The counts are from one center for each area. A name for another exact spot gets no number. */
export const NO_SPOT = "I have no count for that exact spot.";
/** Everyday words that mean something else before these: "lies deep in", "stress that". */
const NOT_A_FEELING: [RegExp, RegExp][] = [
  [/^(?:lies?|lying)$/i, /^\s+(?:just\s+)?(?:deep|beneath|under|below|above|in|inside|near|behind|within|between|next|at|on|close|along)\b/i],
  [/^stress$/i, /^\s+that\b/i],
];

const list = (a: string[]) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`);
const once = (hits: Hit[]) => hits.filter((h, i) => hits.findIndex((x) => x.id === h.id) === i);

export function mostMentioned(area: string, n: number): Halves[] {
  return counts.topics.filter((t) => t.id !== COPY).sort((a, b) => counts.both[area][b.id] - counts.both[area][a.id]).slice(0, n).map((t) => halves(area, t.id)!);
}

export function findIn(text: string): { areas: Hit[]; topics: Hit[]; nickname: string | null; spot: string | null } {
  const spots = spotsIn(text);
  let areas = findAll(text, lexicon.areas)
    // The "motor cortex" inside "primary motor cortex" is not a name of its own.
    .filter((a) => !spots.some((s) => a.start < s.end && s.start < a.end))
    // "acc. to the report" and "an insular town" are not brain areas.
    .filter((a) => !/^(?:acc|pcc|ofc|vta|tpj)$/i.test(a.text) || a.text === a.text.toUpperCase())
    .filter((a) => a.text.toLowerCase() !== "insular" || BRAIN.test(text));
  let topics = findAll(text, lexicon.topics).filter((t) => ![...areas, ...spots].some((a) => t.start < a.end && a.start < t.end))
    .filter((t) => !NOT_A_FEELING.some(([word, after]) => word.test(t.text) && after.test(text.slice(t.end))))
    .filter((t) => !(/^treats?$/i.test(t.text) && /\b(?:to|can|could|may|might|will|would|that|which|drugs?|doctors?|they|we)\s+$/i.test(text.slice(0, t.start))))
    .filter((t) => !(/^sound$/i.test(t.text) && /^\s+(?:evidence|science|advice|judge?ment|reason\w*|sleep|argument|method\w*)\b/i.test(text.slice(t.end))))
    // "Oxidative stress" is chemistry inside cells and the "nervous system" is wiring. Neither is a feeling.
    .filter((t) => !(t.text.toLowerCase() === "nervous" && /^[\s-]+systems?\b/i.test(text.slice(t.end))))
    .filter((t) => !/\boxidative[\s-]{1,3}$/i.test(text.slice(Math.max(0, t.start - 14), t.start)));
  let nickname: string | null = null;
  const nick = text.match(new RegExp(NICKNAME.source, "i"));
  // A hospital's "pain center" is not a brain area, so a nickname needs the brain or a scan nearby.
  if (nick && (areas.length || BRAIN.test(text))) {
    const word = nick[1].toLowerCase(), at = { start: nick.index!, end: nick.index! + nick[0].length };
    const t = findAll(word === "emotional" ? "emotion" : word, lexicon.topics)[0];
    topics = topics.filter((x) => x.start >= at.end || x.end <= at.start);
    if (t) topics.unshift({ ...t, ...at, text: nick[0] });
    const a = lexicon.areas.find((x) => (NICK_AREA[word] ?? []).some((n) => x.words.includes(n)));
    // "The claustrum, the brain's love center" names its own area, so guessing another one would be wrong.
    const outside = `${text.slice(0, at.start)} , ${text.slice(at.end)}`;
    if (!areas.length && !spots.length && a && !named(outside) && !broadIn(outside)) {
      nickname = nick[0].replace(/^brain(?:['’]s)?\s+/i, "").replace(/^(?:own|so-called)\s+/i, "").replace(/["“”'‘’]/g, "").toLowerCase();
      areas = [{ id: a.id, ...at, text: nick[0] }];
    }
  }
  areas = once(areas);
  // A named feeling comes before a loose word ("emotion") or a thing people were shown ("faces").
  return { areas, topics: once(topics).sort((a, b) => rank.get(b.id)! - rank.get(a.id)!), nickname, spot: spots[0]?.text ?? null };
}

/** Words that can stand inside the name of a spot: "the primary (M1) motor cortex", "the primary left motor cortex". */
const INSIDE = String.raw`(?:(?:\([^)]{1,12}\)|and|or|left|right|human|hand|foot|leg|arm|face|mouth|tongue|lip|primary|secondary|somatosensory|sensory|visual|auditory|premotor)\s+){0,4}`;
const PATCH = String.raw`["“(]?(?:face|body|word)["”)]?(?:[\s-]+(?:form|selective|responsive|sensitive))?["”)]?[\s-]+(?:area|region|patch)(?:e?s)?`;
/** Other ways to write the exact spots in the list. */
const SPOT = new RegExp([
  String.raw`\bfusiform(?:['’]s)?\s+(?:(?:gyrus|cortex)(?:['’]s)?\s+)?${PATCH}\b`,
  String.raw`\bprimary\s+${INSIDE}motor\s+cort(?:ex|ices)`,
  String.raw`\bprimary\s+(?:area|part|region)\s+of\s+the\s+motor\s+cortex|\bmotor\s+cortex['’]s\s+primary\s+(?:area|part|region)\b`,
  String.raw`\bsecondary\s+${INSIDE}(?:motor|somatosensory|auditory)\s+cort(?:ex|ices)`,
  String.raw`\bsecond\s+${INSIDE}somatosensory\s+cort(?:ex|ices)`,
  String.raw`\bintraparietal\s+sulc(?:us|i)\b`,
].join("|"), "gi");
/** Short names, used only where the sentence shows what they stand for. */
const SHORT: [RegExp, RegExp][] = [
  [new RegExp(String.raw`\b${PATCH}\b`, "i"), /fusiform/i], [/\bFFAs?\b/, new RegExp(`fusiform|\\bface|${BRAIN.source}`, "i")],
  [/\bM1\b/, /motor/i], [/\bS2\b|\bSII\b/, /somatosens/i], [/\bIPS\b/, /parietal/i],
];
function spotsIn(text: string): { start: number; end: number; text: string }[] {
  const at = (m: RegExpMatchArray) => ({ start: m.index!, end: m.index! + m[0].length, text: m[0].replace(/["“”]/g, "").replace(/\s+/g, " ") });
  const all = [...findAll(text, [{ id: "spot", words: lexicon.noCount ?? [] }]), ...[...text.matchAll(SPOT)].map(at), ...SHORT.flatMap(([word, near]) => { const m = text.match(word); return m && near.test(text) ? [at(m)] : []; })];
  // The longest name first, so "primary (M1) motor cortex" is read whole.
  return all.sort((a, b) => b.end - b.start - (a.end - a.start) || a.start - b.start);
}
export const broadIn = (text: string) => findAll(text, [{ id: "broad", words: lexicon.tooBroad ?? [] }])[0];
export const named = (text: string) => text.match(new RegExp(OTHER_AREA.source, "i"))?.[0];

function gapIn(text: string): string {
  if (/\binferior frontal (?:gyrus|cortex)\b/i.test(text)) return "I count the left and right inferior frontal gyrus apart, and this doesn’t say which one. Add “left” or “right” to look it up.";
  const spot = spotsIn(text)[0];
  if (spot) return `“${cap(spot.text)}”: ${NO_SPOT} A sentence that names a wider area, like the fusiform gyrus or the motor cortex, can be counted.`;
  const broad = broadIn(text), other = named(text);
  // "Entorhinal cortex" is a place of its own, not the whole cortex.
  const own = other && !/\s/.test(broad?.text ?? "") && other.split(/\s+/).slice(0, -1).some((w) => !/^(?:the|an?|this|that|their|his|her|your|our|its|whole|entire|human|brain|of|in|and|cerebral|outer)$/i.test(w));
  if (own) return NO_COUNTS;
  if (broad) return `“${broad.text}” is too big, or too loosely defined, for one count. A sentence that names a smaller part, like the amygdala, can be counted.`;
  if (other) return NO_COUNTS;
  return "I can’t find a brain area I know in it, so there is nothing to count. Look for the name of the area in the story, then paste that sentence.";
}

function pair(a: Hit, t: Hit | null, nickname: string | null): Pair {
  const h = t && halves(a.id, t.id), label = lexicon.areas.find((x) => x.id === a.id)!.name;
  const top = mostMentioned(a.id, 5), of = `f published brain-scan studies with a result in or near ${the(label)}`;
  const guess = nickname ? `If “${nickname}” means ${the(label)}: o` : "O";
  if (h && !top.some((x) => x.topic.id === h.topic.id)) top.push(h);
  const fair = h
    ? { lead: `${guess}${of}, ${h.mention}% mention ${h.topic.label} in the title or abstract, against ${h.all}% of all studies.`, rest: `The other ${h.never}% never mention it.`, end: END }
    : { lead: `${guess}${of}, no single topic is in all of them.`, rest: `The ones mentioned most are ${list(top.slice(0, 3).map((x) => `${x.topic.label} (${x.mention}%)`))}.`, end: END };
  return { area: label, areaWord: a.text, topicWord: t?.text ?? null, nickname, halves: h, top, fair };
}

/** The counts for an area and a topic the visitor settled on. */
export const pairFor = (areaId: string, topicId: string | null): Pair => {
  const at = { start: 0, end: 0 };
  return pair({ id: areaId, ...at, text: "" }, topicId ? { id: topicId, ...at, text: "" } : null, null);
};

export const fairText = (p: Pair) => `${p.fair.lead} ${p.fair.rest} ${p.fair.end}`;
/** What was found in the sentence, so a wrong match is easy to see. */
export const foundLine = (p: Pair) =>
  `${p.nickname ? `“${cap(p.nickname)}” is a nickname, and ${the(p.area)} is my best guess at the area. ` : ""}${
    p.halves ? (p.nickname ? `So I looked up ${the(p.area)} with ${p.halves.topic.label}.` : `I found “${p.areaWord}” and “${p.topicWord}”, so I looked up ${the(p.area)} with ${p.halves.topic.label}.`)
      : `I found “${p.areaWord}”, but no feeling or ability I have counts for.`}`;
export const headingFor = (p: Pair) => (p.halves ? `${p.halves.mention}% mention ${p.halves.topic.label}` : `What studies of ${the(p.area)} mention`);

function one(text: string, start: number): Lookup {
  const { areas, topics, nickname } = findIn(text);
  if (!areas.length) return { text, start, words: [], pairs: [], more: 0, gap: gapIn(text) };
  const all = (topics.length ? topics : [null]).flatMap((t) => areas.map((a) => pair(a, t, nickname)));
  const words = [...areas, ...topics].map(({ start, end }) => ({ start, end })).sort((a, b) => a.start - b.start).filter((w, i, l) => !i || w.start >= l[i - 1].end);
  return { text, start, words, pairs: all.slice(0, MOST), more: Math.max(0, all.length - MOST), gap: null };
}

/** Looks up every sentence. "The insula lit up. So they loved it." is one claim, so it is read as one. */
export function lookup(text: string): Lookup[] {
  const short = text.slice(0, 20000), all = sentences(short), out: Lookup[] = [];
  for (let i = 0; i < all.length; i++) {
    const s = all[i], next = all[i + 1];
    let r = one(s.text, s.start);
    // A nickname brings its own feeling ("fear center"), so the next sentence may still name another one.
    if (next && r.pairs.length && (!r.pairs[0].halves || r.pairs[0].nickname) && NEXT_PART.test(next.text)) {
      const both = one(short.slice(s.start, next.start + next.text.length), s.start);
      if (both.pairs[0]?.halves && !one(next.text, 0).pairs.length) { r = both; i++; }
    }
    out.push(r);
  }
  return out;
}
