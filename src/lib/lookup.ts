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

const NEXT_PART = /^(?:so\b|therefore|thus|in short|in other words|instead\b|(?:that|this|it|which) (?:means?|proves?|shows?|suggests?|tells us|is why)|that[’']s why|the (?:conclusion|result|verdict)\b)/i;
const MOST = 4;
const END = "One active area can’t show on its own what someone felt or thought.";
/** "fear or threat" is a narrower copy of "fear, threat or anxiety", so listing both would count the same words twice. */
const COPY = "fear_threat";
const rank = new Map(lexicon.topics.map((t) => [t.id, t.rank ?? 0]));

const list = (a: string[]) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`);
const once = (hits: Hit[]) => hits.filter((h, i) => hits.findIndex((x) => x.id === h.id) === i);

export function mostMentioned(area: string, n: number): Halves[] {
  return counts.topics.filter((t) => t.id !== COPY).sort((a, b) => counts.both[area][b.id] - counts.both[area][a.id]).slice(0, n).map((t) => halves(area, t.id)!);
}

function find(text: string): { areas: Hit[]; topics: Hit[]; nickname: string | null } {
  let areas = findAll(text, lexicon.areas);
  let topics = findAll(text, lexicon.topics).filter((t) => !areas.some((a) => t.start < a.end && a.start < t.end))
    // "Oxidative stress" is chemistry inside cells and the "nervous system" is wiring. Neither is a feeling.
    .filter((t) => !(t.text.toLowerCase() === "nervous" && /^[\s-]+systems?\b/i.test(text.slice(t.end))))
    .filter((t) => !/\boxidative[\s-]{1,3}$/i.test(text.slice(Math.max(0, t.start - 14), t.start)));
  let nickname: string | null = null;
  const nick = text.match(new RegExp(NICKNAME.source, "i"));
  // A hospital's "pain center" is not a brain area, so a nickname needs the brain or a scan nearby.
  if (nick && (areas.length || /\bbrain|neuro|MRI|\bscan|\b(?:lit|lights?|lighting)\b|activ/i.test(text))) {
    const word = nick[1].toLowerCase(), at = { start: nick.index!, end: nick.index! + nick[0].length };
    const t = findAll(word === "emotional" ? "emotion" : word, lexicon.topics)[0];
    topics = topics.filter((x) => x.start >= at.end || x.end <= at.start);
    if (t) topics.unshift({ ...t, ...at, text: nick[0] });
    const a = lexicon.areas.find((x) => (NICK_AREA[word] ?? []).some((n) => x.words.includes(n)));
    if (!areas.length && a) {
      nickname = nick[0].replace(/^brain(?:['’]s)?\s+/i, "").replace(/^(?:own|so-called)\s+/i, "").replace(/["“”'‘’]/g, "").toLowerCase();
      areas = [{ id: a.id, ...at, text: nick[0] }];
    }
  }
  areas = once(areas);
  // A named feeling comes before a loose word ("emotion") or a thing people were shown ("faces").
  const best = Math.max(...topics.map((t) => rank.get(t.id)!));
  return { areas, topics: once(topics.filter((t) => rank.get(t.id) === best)), nickname };
}

function gapIn(text: string): string {
  const broad = findAll(text, [{ id: "broad", words: lexicon.tooBroad ?? [] }])[0];
  if (broad) return `“${broad.text}” is too big, or too loosely defined, for one count. A sentence that names a smaller part, like the amygdala, can be counted.`;
  if (new RegExp(OTHER_AREA.source, "i").test(text)) return `I don’t have counts for the brain area it names. I have them for ${counts.areas.length} areas, listed on the method page.`;
  return "It doesn’t name a brain area, so there is nothing to count. Look for the name of the area in the story, then paste that sentence.";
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

export const fairText = (p: Pair) => `${p.fair.lead} ${p.fair.rest} ${p.fair.end}`;
/** What was found in the sentence, so a wrong match is easy to see. */
export const foundLine = (p: Pair) =>
  `${p.nickname ? `“${cap(p.nickname)}” is a nickname, and ${the(p.area)} is my best guess at the area. ` : ""}${
    p.halves ? (p.nickname ? `So I looked up ${the(p.area)} with ${p.halves.topic.label}.` : `I found “${p.areaWord}” and “${p.topicWord}”, so I looked up ${the(p.area)} with ${p.halves.topic.label}.`)
      : `I found “${p.areaWord}”, but no feeling or ability I have counts for.`}`;
export const headingFor = (p: Pair) => (p.halves ? `${p.halves.mention}% mention ${p.halves.topic.label}` : `What studies of ${the(p.area)} mention`);

function one(text: string, start: number): Lookup {
  const { areas, topics, nickname } = find(text);
  if (!areas.length) return { text, start, words: [], pairs: [], more: 0, gap: gapIn(text) };
  const all = areas.flatMap((a) => (topics.length ? topics.map((t) => pair(a, t, nickname)) : [pair(a, null, nickname)]));
  const words = [...areas, ...topics].map(({ start, end }) => ({ start, end })).sort((a, b) => a.start - b.start).filter((w, i, l) => !i || w.start >= l[i - 1].end);
  return { text, start, words, pairs: all.slice(0, MOST), more: Math.max(0, all.length - MOST), gap: null };
}

/** Looks up every sentence. "The insula lit up. So they loved it." is one claim, so it is read as one. */
export function lookup(text: string): Lookup[] {
  const short = text.slice(0, 20000), all = sentences(short), out: Lookup[] = [];
  for (let i = 0; i < all.length; i++) {
    const s = all[i], next = all[i + 1];
    let r = one(s.text, s.start);
    if (next && r.pairs.length && !r.pairs[0].halves && NEXT_PART.test(next.text)) {
      const both = one(short.slice(s.start, next.start + next.text.length), s.start);
      if (both.pairs[0]?.halves && !one(next.text, 0).pairs.length) { r = both; i++; }
    }
    out.push(r);
  }
  return out;
}
