import { counts, halves, lexicon as base, type Halves } from "./counts";
import { BRAIN_WORD, CIRCUIT, HOLDS, INSIDE, JOB, JOB_AREA, KIN, LONGER, MORE_PLACES, NATIVE, NEAR, NOT_BRAIN, NOT_MOTOR, OTHER_SENSE, PASSING, SAME, SAY, SEE, SHARED, SHARED_AREA, SHORT, SHORT_NEEDS_BRAIN, TIED } from "./names";
import { findAll, NICK_AREA, NICKNAME, OTHER_AREA } from "./reader/find";
import type { Hit } from "./reader/types";
import { sentences } from "./sentences";
import { cap, the } from "./words";

/** One brain area with, when the sentence names one, the feeling or ability it is tied to. It never says whether the sentence is right. */
export type Pair = {
  area: string; areaWord: string; topicWord: string | null;
  /** The nickname this area is a guess for, like "fear center". */
  nickname: string | null;
  /** The sentence names a smaller place inside this area, or a bigger one this area is a part of. */
  place: "inside" | "part" | "side" | null;
  /** The ability comes from the area’s own name, like "visual" in "visual cortex". */
  own: boolean;
  halves: Halves | null;
  /** What studies with a result there mention most, plus the sentence's own topic. */
  top: Halves[];
  /** The sentence to copy. The last part is the half people leave out. */
  fair: { lead: string; rest: string; end: string };
};
export type Lookup = { text: string; start: number; words: { start: number; end: number }[]; pairs: Pair[]; more: number; gap: string | null;
  /** The gap text offers the nearest places that are counted. */
  near: boolean;
  /** Why no single answer is picked, when the sentence could mean more than one. Every pair is then shown as equal. */
  unsure: string | null };

type Place = Hit & { place: Pair["place"]; unclear?: boolean };

/** The counted names, plus the extra ones in names.ts. Those only help to recognise a sentence. */
const social = counts.topics.find((t) => t.id === "social")!;
const lexicon = {
  tooBroad: base.tooBroad,
  areas: base.areas,
  topics: [...base.topics, { id: social.id, name: social.label, rank: 0, words: social.words.filter((w) => !base.topics.some((t) => t.words.includes(w))) }]
    .map((t) => ({ ...t, words: [...new Set([...t.words, ...(SAY[t.id] ?? [])])] })),
};
const PLACES = [
  ...base.areas.map((a) => ({ id: a.id, words: [...a.words, ...(SAME[a.id] ?? [])] })),
  ...Object.entries(INSIDE).map(([id, words]) => ({ id: `inside:${id}`, words })),
  ...HOLDS.map((h, i) => ({ id: `part:${i}`, words: h.words })),
];

/** Signs that a sentence is about a brain or a scan, for words that also mean other things. */
const BRAIN = /\bbrain|neuro|MRI|\bscan|\b(?:lit|lights?|lighting)\b|\bactiv(?:e|ates?|ated|ating|ation|ations|ity)\b/i;
const NEXT_PART = /^(?:so\b|therefore|thus|in short|in other words|instead\b|(?:that|this|it|which) (?:means?|proves?|shows?|suggests?|tells us|is why)|that[’']s why|the (?:conclusion|result|verdict)\b)/i;
const MOST = 4;
const END = "One active area can’t show on its own what someone felt or thought.";
/** "fear or threat" is a narrower copy of "fear, threat or anxiety", so listing both would count the same words twice. */
const COPY = "fear_threat";
const rank = new Map(lexicon.topics.map((t) => [t.id, t.rank ?? 0]));

const NO_COUNTS = `I don’t have counts for the brain area it names. I have them for ${counts.areas.length} areas, listed on the method page.`;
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

/** Every counted place a sentence names, by any of its names. */
function places(text: string): Place[] {
  const hits = findAll(text, PLACES);
  const add = (id: string, m: RegExpMatchArray, word = m[0]) => {
    const start = m.index!, end = start + word.length;
    if (!hits.some((h) => start < h.end && h.start < end)) hits.push({ id, start, end, text: word });
  };
  const short = Object.entries(SHORT).flatMap(([id, re]) => [...text.matchAll(re)].map((m) => ({ id, m })));
  const sure = hits.length > 0 || new Set(short.map((x) => x.id)).size > 1 || BRAIN_WORD.test(text);
  for (const { id, m } of short) if (sure || !SHORT_NEEDS_BRAIN.test(m[0])) add(id, m);
  for (const m of text.matchAll(SHARED)) add(SHARED_AREA[m[1].toLowerCase()], m);
  // "Visual area V4" is not the visual area that is counted.
  const other = (h: Hit) => LONGER.some(([id, word, before, after]) => id === h.id.split(":")[0] && word.test(h.text) && (before?.test(text.slice(Math.max(0, h.start - 40), h.start)) || after?.test(text.slice(h.end))));
  return hits.filter((h) => !other(h)).sort((a, b) => a.start - b.start).flatMap((h): Place[] => {
    const [kind, rest] = h.id.split(":");
    // "The right pars opercularis" says which side it is.
    const side = kind === "part" && HOLDS[Number(rest)].sides && !/\b(?:left|right)\s+(?:and|or)\s+(?:left|right)\s+$/i.test(text.slice(0, h.start)) && text.slice(0, h.start).match(/\b(left|right)[\s-]+$/i)?.[1].toLowerCase();
    if (side) return [{ ...h, id: side === "left" ? "broca" : "ifg_right", place: "inside" }];
    // "The left and right inferior frontal gyrus" is both.
    if (/^(?:left|right)\b/i.test(h.text) && /^(?:broca|ifg_right)$/.test(kind) && /\b(?:left|right)\s+(?:and|or)\s+$/i.test(text.slice(0, h.start))) return ["broca", "ifg_right"].map((id) => ({ ...h, id, place: null }));
    if (kind === "inside") return [{ ...h, id: rest, place: "inside" }];
    if (kind === "part") return HOLDS[Number(rest)].parts.map((id) => ({ ...h, id, place: HOLDS[Number(rest)].sides ? "side" : "part", unclear: HOLDS[Number(rest)].unclear }));
    return [{ ...h, place: null }];
  });
}

function find(text: string): { areas: Place[]; topics: Hit[]; nickname: string | null } {
  const every = places(text);
  let areas = every
    // "acc. to the report" and "an insular town" are not brain areas.
    .filter((a) => !/^(?:acc|pcc|ofc|vta|tpj)$/i.test(a.text) || (a.text === a.text.toUpperCase() && !(/^(?:ACC|VTA)$/.test(a.text) && NOT_BRAIN.test(text))))
    .filter((a) => a.text.toLowerCase() !== "insular" || BRAIN.test(text));
  // "It sits between the visual cortex and the motor cortex" is about another place.
  const others = uncounted(text, areas);
  const only = areas.filter((a) => !passing(text, a, areas));
  if (only.length || others.some((o) => o.start < areas[0]?.start)) areas = only;
  const seen = [...text.matchAll(SEE)].map((m) => ({ id: "vision", start: m.index, end: m.index + m[0].length, text: m[0] }));
  let topics = [...findAll(text, lexicon.topics), ...seen].filter((t) => ![...areas, ...every].some((a) => t.start < a.end && a.start < t.end))
    // "The olfactory cortex is close to the amygdala": the name of a place is not what the amygdala does.
    .filter((t) => !/^olfactory$/i.test(t.text) || !/^\s+(?:cortex|cortices|nucle(?:us|i))\b/i.test(text.slice(t.end)))
    .filter((t) => !NOT_A_FEELING.some(([word, after]) => word.test(t.text) && after.test(text.slice(t.end))))
    .filter((t) => !OTHER_SENSE.some(([word, before, after]) => word.test(t.text) && (before?.test(text.slice(Math.max(0, t.start - 40), t.start)) || after?.test(text.slice(t.end)))))
    .filter((t) => !(/^treats?$/i.test(t.text) && /\b(?:to|can|could|may|might|will|would|that|which|drugs?|doctors?|they|we)\s+$/i.test(text.slice(0, t.start))))
    .filter((t) => !(/^sound$/i.test(t.text) && /^\s+(?:evidence|science|advice|judge?ment|reason\w*|sleep|argument|method\w*)\b/i.test(text.slice(t.end))))
    // "Linked to fear, not to memory".
    .filter((t, _, l) => l.length < 2 || !/\bnot\s+(?:(?:to|for|in|with|about)\s+)?$/i.test(text.slice(Math.max(0, t.start - 20), t.start)))
    // "Oxidative stress" is chemistry inside cells and the "nervous system" is wiring. Neither is a feeling.
    .filter((t) => !(t.text.toLowerCase() === "nervous" && /^[\s-]+systems?\b/i.test(text.slice(t.end))))
    .filter((t) => !/\boxidative[\s-]{1,3}$/i.test(text.slice(Math.max(0, t.start - 14), t.start)));
  let nickname: string | null = null;
  const nick = text.match(new RegExp(NICKNAME.source, "i")) ?? text.match(CIRCUIT);
  // A hospital's "pain center" is not a brain area, so a nickname needs the brain or a scan nearby.
  if (nick && (areas.length || BRAIN.test(text))) {
    const word = nick[1].toLowerCase(), at = { start: nick.index!, end: nick.index! + nick[0].length };
    const t = findAll(word === "emotional" ? "emotion" : word, lexicon.topics)[0];
    topics = topics.filter((x) => x.start >= at.end || x.end <= at.start);
    if (t) topics.unshift({ ...t, ...at, text: nick[0] });
    const a = word !== "pain" && lexicon.areas.find((x) => (NICK_AREA[word] ?? []).some((n) => x.words.includes(n)));
    // "The claustrum, the brain's love center" names its own area, so guessing another one would be wrong.
    const outside = `${text.slice(0, at.start)} , ${text.slice(at.end)}`;
    if (!areas.length && a && !named(outside) && !broadIn(outside)) {
      nickname = nick[0].replace(/^brain(?:['’]s)?\s+/i, "").replace(/^(?:own|so-called)\s+/i, "").replace(/["“”'‘’]/g, "").toLowerCase();
      areas = [{ id: a.id, ...at, text: nick[0], place: null }];
    }
  }
  // "The part of the brain that controls movement" names a place by its job.
  const job = areas.length || !/\bbrain/i.test(text) || named(text) || broadIn(text) ? null : text.match(JOB);
  if (job) {
    // "Areas involved in memory" are many places. "Areas for sight" are one.
    const word = [job[1].trim(), job[2]].find((w) => JOB_AREA.some(([re, id, many]) => re.test(w) && !(id === "motor" && NOT_MOTOR.test(text)) && (many || !/^(?:areas|regions)/i.test(job[0]))));
    if (word) {
      const start = job.index!, short = text.slice(start, job.index! + job[0].length).replace(word === job[2] ? /$/ : /\s+[\w-]+$/, "");
      nickname = short.toLowerCase();
      areas = [{ id: JOB_AREA.find(([re]) => re.test(word))![1], start, end: start + short.length, text: short, place: null }];
    }
  }
  // "The anterior cingulate, part of the cingulate cortex" already says which part.
  const clear = areas.filter((a) => !a.unclear);
  if (areas.some((a) => a.unclear && clear.some((c) => c.id === a.id || HOLDS.some((h) => h.unclear && h.parts.includes(a.id) && h.parts.some((id) => c.id.startsWith(id)))))) areas = clear;
  areas = [...clear, ...areas.filter((a) => a.unclear)].filter((h, i, l) => l.findIndex((x) => x.id === h.id) === i);
  // A named feeling comes before a loose word ("emotion") or a thing people were shown ("faces").
  return { areas, topics: once(topics).sort((a, b) => rank.get(b.id)! - rank.get(a.id)!), nickname };
}

/** Places the sentence names that have no count, outside the ones that do. */
function uncounted(text: string, areas: Hit[]): Hit[] {
  const more = [...text.matchAll(new RegExp(`${OTHER_AREA.source}|${MORE_PLACES.source}`, "gi"))].map((m) => ({ id: "", start: m.index, end: m.index + m[0].length, text: m[0] }));
  return [...findAll(text, NEAR.map((n) => ({ id: "", words: n.words }))), ...more].filter((h) => !areas.some((a) => h.start < a.end && a.start < h.end));
}
const passing = (text: string, a: Hit, areas: Hit[]) => {
  // "Between the X and the Y": the second one has the first in front of it.
  const list = areas.filter((x) => x.end <= a.start && /^\s*(?:,|and|or)\s+(?:the\s+)?$/i.test(text.slice(x.end, a.start))).pop();
  // "Near the amygdala, which processes fear": the sentence goes on about it.
  if (/^\s*(?:\([^)]*\)\s*)?(?:,\s*(?:which|that|where|the|an?|your|our)\b|\s(?:which|that)\b)/i.test(text.slice(a.end))) return false;
  return PASSING.test(text.slice(0, a.start)) || (!!list && PASSING.test(text.slice(0, list.start)));
};

const broadIn = (text: string) => findAll(text, [{ id: "broad", words: lexicon.tooBroad ?? [] }])[0];
const named = (text: string) => (text.match(new RegExp(OTHER_AREA.source, "i")) ?? text.match(MORE_PLACES))?.[0];

/** The counted places nearest to one that has no count, with what their studies mention. */
function nearest(text: string, topics: Hit[]): string | null {
  const hit = findAll(text, NEAR.map((n, i) => ({ id: String(i), words: n.words })))[0];
  if (!hit) return null;
  const n = NEAR[Number(hit.id)], names = list(n.parts.map((id) => the(lexicon.areas.find((a) => a.id === id)!.name)));
  const h = topics.length ? n.parts.map((id) => halves(id, topics[0].id)!).sort((a, b) => a.both / a.area.lit - b.both / b.area.lit) : [];
  const low = h[0]?.mention, high = h[h.length - 1]?.mention;
  return `${n.beside ? `I have no count for “${hit.text}”. ${n.parts.length > 1 ? "The nearest places I count are" : "The nearest place I count is"} ${names}.` : `“${cap(hit.text)}” is too big, or too loosely defined, for one count. I do count ${n.parts.length} parts of it: ${names}.`}${
    h.length ? ` In studies with a result in or near one of those, ${low === high ? `${low}%` : `${low}% to ${high}%`} mention ${h[0].topic.label}, against ${h[0].all}% of all studies.` : ""}`;
}

function gapIn(text: string): string {
  const broad = broadIn(text), other = named(text);
  // "Entorhinal cortex" is a place of its own, not the whole cortex.
  const own = other && !/\s/.test(broad?.text ?? "") && other.split(/\s+/).slice(0, -1).some((w) => !/^(?:the|an?|this|that|their|his|her|your|our|its|whole|entire|human|brain|of|in|and|cerebral|outer)$/i.test(w));
  if (own) return NO_COUNTS;
  if (broad) return `“${broad.text}” is too big, or too loosely defined, for one count. A sentence that names a smaller part, like the amygdala, can be counted.`;
  if (other) return NO_COUNTS;
  return "I can’t find a brain area I know in it, so there is nothing to count. Look for the name of the area in the story, then paste that sentence.";
}

/** "Neurons in the visual cortex" names an ability itself, for a sentence that names no other. */
function own(a: Place): Hit | null {
  const short = ({ V1: "visual", A1: "auditory", M1: "motor", S1: "somatosensory" } as Record<string, string>)[a.text];
  if (short) return { ...findAll(short, lexicon.topics)[0], start: a.start, end: a.end, text: a.text };
  const word = a.text.match(/^(?:(?:primary|early|sensory) )?(visual|auditory|motor|somatosensory)\b/i);
  const t = word && findAll(word[1], lexicon.topics)[0];
  return t ? { ...t, start: a.start + word[0].length - word[1].length, end: a.start + word[0].length } : null;
}

function pair(a: Place, t: Hit | null, nickname: string | null): Pair {
  const h = t && halves(a.id, t.id), label = lexicon.areas.find((x) => x.id === a.id)!.name;
  const top = mostMentioned(a.id, 5), of = `f published brain-scan studies with a result in or near ${the(label)}`;
  const guess = nickname ? `If “${nickname}” means ${the(label)}: o` : "O";
  if (h && !top.some((x) => x.topic.id === h.topic.id)) top.push(h);
  const fair = h
    ? { lead: `${guess}${of}, ${h.mention}% mention ${h.topic.label} in the title or abstract, against ${h.all}% of all studies.`, rest: `The other ${h.never}% never mention it.`, end: END }
    : { lead: `${guess}${of}, no single topic is in all of them.`, rest: `The ones mentioned most are ${list(top.slice(0, 3).map((x) => `${x.topic.label} (${x.mention}%)`))}.`, end: END };
  return { area: label, areaWord: a.text, topicWord: t?.text ?? null, nickname, place: a.place, own: !!t && t.start >= a.start && t.end <= a.end && !nickname, halves: h, top, fair };
}

export const fairText = (p: Pair) => `${p.fair.lead} ${p.fair.rest} ${p.fair.end}`;
const PLACE_SAYS = {
  side: (p: Pair) => `“${cap(p.areaWord)}” can be the left one or the right one, and I count those apart. ${/^Broca/.test(p.area) ? "The left one is Broca’s area" : "This is the right one"}, so I looked that up`,
  inside: (p: Pair) => `“${cap(p.areaWord)}” has no count of its own. It is inside ${the(p.area)}, so I looked that up`,
  part: (p: Pair) => `“${cap(p.areaWord)}” is bigger than any place I count. One part of it is ${the(p.area)}, so I looked that up`,
};
/** What was found in the sentence, so a wrong match is easy to see. */
export function foundLine(p: Pair): string {
  const topic = p.halves?.topic.label;
  if (p.place) return `${PLACE_SAYS[p.place](p)}${topic ? `, with ${topic} for “${p.topicWord}”.` : ". I found no feeling or ability I have counts for."}`;
  if (p.nickname) return `“${cap(p.nickname)}” ${/^(?:parts?|areas?|regions?)\b/.test(p.nickname) ? "is not a name" : "is a nickname"}, and ${the(p.area)} is my best guess at the area. ${topic ? `So I looked up ${the(p.area)} with ${topic}.` : "I found no feeling or ability I have counts for."}`;
  if (p.own) return `I found “${p.areaWord}” and no other feeling or ability, so I looked up ${the(p.area)} with ${topic}.`;
  return topic ? `I found “${p.areaWord}” and “${p.topicWord}”, so I looked up ${the(p.area)} with ${topic}.` : `I found “${p.areaWord}”, but no feeling or ability I have counts for.`;
}
export const headingFor = (p: Pair) => (p.halves ? `${p.halves.mention}% mention ${p.halves.topic.label}` : `What studies of ${the(p.area)} mention`);

/** "The amygdala, which triggers fear", "the amygdala, the brain's fear center". */
const RIGHT_AFTER = /^\s*(?:,?\s*(?:which|that)\s+(?:[\w-]+\s+){1,2}|,\s*(?:the|your|our)\s+(?:brain['’]s\s+)?)$/i;
/** Puts the pair the sentence ties together first. When it is not clear which one that is, it says so and nothing is picked. */
function choose(text: string, areas: Place[], topics: Hit[], all: Pair[], nickname: string | null): string | null {
  const wide = areas.every((a) => a.unclear) ? areas[0] : null;
  const others = uncounted(text, areas), places = [...areas, ...others];
  const free = (from: number, to: number) => !places.some((p) => p.start >= from && p.end <= to);
  // "The brain stem controls sleep, the cerebellum controls movement": sleep already belongs to the brain stem.
  const named = [...places, ...findAll(text, [{ id: "", words: lexicon.tooBroad ?? [] }])];
  const taken = (t: Hit, a?: Hit) => named.some((p) => p !== a && p.end <= t.start && !named.some((x) => x.start >= p.end && x.end <= t.start) && TIED.test(text.slice(p.end, t.start)));
  const tied = (a: Hit, t: Hit) => (t.start >= a.end ? free(a.end, t.start) && (TIED.test(text.slice(a.end, t.start)) || RIGHT_AFTER.test(text.slice(a.end, t.start)))
    // "The area that controls sleep, called the hypothalamus".
    : t.end <= a.start && !taken(t, a) && TIED.test(text.slice(Math.max(0, t.start - 60), t.start)) && /^(?:\s+[\w-]+){0,2}\s*[,:(–—-]+\s*(?:is\s+|called\s+|known\s+as\s+|such\s+as\s+|including\s+)?(?:the\s+)?$/i.test(text.slice(t.end, a.start)));
  const at = new Map(all.map((p) => { const a = areas.find((x) => lexicon.areas.find((l) => l.id === x.id)!.name === p.area)!; return [p, { a, t: topics.find((t) => t.id === p.halves?.topic.id) }]; }));
  const strong = (p: Pair) => { const { a, t } = at.get(p)!; return !!t && tied(a, t); };
  // A feeling tied to another place in the same sentence is not this place's.
  const theirs = (p: Pair) => { const { a, t } = at.get(p)!; return !!t && (others.some((o) => o.end <= t.start && free(o.end, t.start) && TIED.test(text.slice(o.end, t.start))) || (t.end <= a.start && taken(t, a))); };
  // "Visual attention", "math anxiety": the last word is the main one, so a word right in front of another feeling comes after it.
  const front = (p: Pair) => { const { t } = at.get(p)!; return !!t && topics.some((x) => x.id !== "faces" && x.start > t.end && /^\s+$/.test(text.slice(t.end, x.start))); };
  const order = new Map(all.map((p, i) => [p, (strong(p) ? 0 : theirs(p) ? 2000 : 1000) + (front(p) ? 500 : 0) + (at.get(p)!.a.unclear && !wide ? 5000 : 0) + i]));
  all.sort((a, b) => order.get(a)! - order.get(b)!);
  if (wide) return `“${cap(wide.text)}” is ${HOLDS.find((h) => h.unclear && h.parts.includes(wide.id))!.parts.length} places I count apart, and they show up in different kinds of studies. I can’t tell which one it means, so I didn’t pick one.`;
  if (nickname || topics.length < 2) return null;
  const first = all[0], mine = all.filter((p) => at.get(p)!.a === at.get(first)!.a && !theirs(p)), native = NATIVE[at.get(first)!.a.id];
  const id = first.halves?.topic.id, rest = mine.filter((p) => p !== first && !strong(p) && !goes(id!, p.halves!.topic.id) && !joined(text, at.get(first)!.t!, at.get(p)!.t!));
  // "The visual cortex, which processes visual information, follows speech": the name again, so the other word may be the point.
  if (!rest.length || (strong(first) && id !== native)) return null;
  return `It names more than one feeling or ability, and I can’t tell which one it ties to ${the(first.area)}. So I didn’t pick one.`;
}
const goes = (a: string, b: string) => KIN.some((k) => k.includes(a) && k.includes(b)) || (a === "emotion" && rank.get(b) === 2) || (b === "emotion" && rank.get(a) === 2);
/** "Fear and aggression", "math anxiety": one phrase, so both count. */
const joined = (text: string, a: Hit, b: Hit) => { const [x, y] = a.start < b.start ? [a, b] : [b, a]; return /^(?:[\s,/-]+|\s*,?\s+(?:and|or|as well as)\s+(?:[\w-]+\s+)?|[\s-]based\s+)$/i.test(text.slice(x.end, y.start)); };

function one(text: string, start: number): Lookup {
  const { areas, topics, nickname } = find(text);
  if (!areas.length) {
    const near = nearest(text, topics);
    return { text, start, words: [], pairs: [], more: 0, gap: near ?? gapIn(text), near: !!near, unsure: null };
  }
  const all = topics.length ? topics.flatMap((t) => areas.map((a) => pair(a, t, nickname)))
    : areas.map((a) => pair(a, own(a), nickname)).sort((a, b) => Number(b.own) - Number(a.own));
  const unsure = choose(text, areas, topics, all, nickname);
  const words = [...areas, ...topics].map(({ start, end }) => ({ start, end })).sort((a, b) => a.start - b.start).filter((w, i, l) => !i || w.start >= l[i - 1].end);
  return { text, start, words, pairs: all.slice(0, MOST), more: Math.max(0, all.length - MOST), gap: null, near: false, unsure };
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
