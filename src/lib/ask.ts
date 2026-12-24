import { area, counts, topic } from "./counts";
import { areaHints, topicHints } from "./hints";
import { BRAIN, broadIn, findIn, lookup, named, NO_SPOT, type Lookup } from "./lookup";
import type { Hit } from "./reader/types";
import { cap } from "./words";

/** What was read in one sentence. A number is shown only when both are settled: the sentence is plain about it, or the visitor picked. */
export type Read = {
  text: string; area: Hit | null; topic: Hit | null;
  /** Plain enough to use without asking. */
  sureArea: boolean; sureTopic: boolean;
  /** Every area and topic there are counts for, the nearest to the sentence first. The first few are shown as buttons. */
  areas: string[]; topics: string[]; near: number;
  /** How many counted areas and topics the sentence names. */
  named: { areas: number; topics: number };
  animal: boolean;
  /** Words that name a place the counts don't cover, or are only a nickname for one. */
  place: { text: string; why: "spot" | "big" | "other" | "nickname" | "side" } | null;
};

export const QUICK = 6;
/** "fear or threat" is a narrower copy of "fear, threat or anxiety". */
export const TOPICS = counts.topics.filter((t) => t.id !== "fear_threat").sort((a, b) => b.mention - a.mention).map((t) => t.id);
export const AREAS = counts.areas.map((a) => a.id);

const once = (l: string[]) => [...new Set(l)];
/** Names that two of the counted areas could answer to. */
const LOOSE_AREA = /^(?:visual cortex|insular|ventral striatum|sensory cortex|subgenual cortex|frontal insula|striatal)$/i;
/** "The ventral stream of the anterior cingulate" and "the hypothalamic-pituitary axis" are not plainly the area whose name they hold. */
const PART = /\b(?:ventral|dorsal|rostral|caudal|medial|lateral|anterior|posterior|upper|lower|front|back)\b[\w\s-]{0,24}$/i, SPLITS = new Set(["insula", "acc", "striatum", "cingulate_mid"]);
const plain = (text: string, a: Hit) => !LOOSE_AREA.test(a.text) && !/^-\w/.test(text.slice(a.end)) && !(SPLITS.has(a.id) && PART.test(text.slice(Math.max(0, a.start - 40), a.start)));
/** The sentence is also about other places, or about wiring between places. */
const ELSEWHERE = /\bother (?:\w+ ){0,2}(?:areas?|regions?|parts?|structures?)\b|\b(?:connect(?:s|ed|ions?|ivity)?|project(?:s|ions?)?|pathways?|circuits?|networks?) (?:to|with|from|between)\b|\bsends? (?:\w+ ){0,3}to\b|\b(?:locus coeruleus|pons|medulla|midbrain|raphe|operculum|olfactory bulbs?|spinal cord|retina|brain\s?stem|forebrain|(?:brain|whole|entire)(?:’s|'s)? (?:\w+ )?(?:network|hub|center|centre)|(?:across|throughout) the brain)\b/i;
/** The counts are from brain-scan studies, so a sentence about animals is never settled for the visitor. */
const ANIMAL = /\b(?:mice|mouse|rats?|rodents?|monkeys?|macaques?|marmosets?|primates|apes?|chimpanzees?|dogs?|cats?|birds?|songbirds?|finch(?:es)?|fish|zebrafish|flies|fly|bees?|honeybees?|sheep|pigs?|seals?|seahorses?|sharks?|hamsters?|voles?|gerbils?|ferrets?|bats?|rabbits?|insects?|animals?|worms?|octopus(?:es)?|whales?|dolphins?|frogs?|toads?|lizards?|squirrels?|kittens?|pupp(?:y|ies)|horses?|cows?|goats?|snakes?|turtles?|reptiles?|chicks?|hens?|crows?|parrots?|elephants?)\b/i;
/** The area is set aside, not the one the sentence is about. */
const ASIDE = /\b(?:not|apart from|aside from|other than|rather than|instead of|unlike|without|lacks?|lacking|no|except(?: for)?|excluded?|excluding)\s+(?:\w+\s+){0,2}$/i;
/** Harm to the area, so a feeling named next may be a symptom or something else. */
const HARM = /\b(?:tumou?rs?|strokes?|bleed\w*|cysts?|lesions?|damaged?|injur\w+|removed|removal|shr[aiu]nk\w*|shrinks?|excluded|atrophy|epilep\w+|destroy\w*|calcif\w*|lesion\w*|ha?emorrhag\w*|surger\w+|surgical\w*)\b/i;
/** Letters that also stand for leagues, colleges and trains. */
const LETTERS = /^[A-Z]{2,5}s?$/;
const shout = (t: string) => t === t.toUpperCase();
/** A capital letter in the middle of a sentence: a person, a place, a title. */
const title = (text: string, h: Hit) => !shout(text) && /^[A-Z][a-z]/.test(h.text) && /[\w,.’”)]\s+["“‘(]?$/.test(text.slice(0, h.start));
const inName = (text: string, h: Hit) => title(text, h) || (!shout(text) && (/^\s+[A-Z][a-z]/.test(text.slice(h.end)) || /[^.!?\s]\s+[A-Z][a-z]+\s+$/.test(text.slice(0, h.start)) || (/^[A-Z][a-z]/.test(h.text) && /^, an? /.test(text.slice(h.end)))));
/** Words that often mean something other than the topic they are listed under. */
const LOOSE_WORD = /^(?:words?|faces?|facial|mistakes?|errors?|focused|sentences?|sounds?|sound|reading|choices?|treats?|hurts?|touch(?:ed)?|economic|social(?:ly)?|surprising|recall|forgetting|inhibit(?:ion|ory)|motor|feelings?|sex|sexual(?:ly)?|depressed|reaching|stress|cortisol|violent|violence|learned|learns?|song|songs|talking|speaking|moving|visual(?:ly)?|viewing|imagined?|reinforcement|attention|depression|dreams?|reject(?:ed|ion)|trust|decide[ds]?|heard|ate|risky|affective|attachment|route|routes|mad at|lies?|lying|smokers|gambl\w+)$/i;

/** What stands out near an area, furthest above its usual share first. */
export function standouts(areaId: string): string[] {
  const a = area(areaId);
  if (!a) return [];
  return TOPICS.filter((t) => counts.both[areaId][t] >= 10)
    .map((t) => ({ t, gap: counts.both[areaId][t] / a.lit - topic(t)!.mention / counts.studies })).sort((x, y) => y.gap - x.gap).map((x) => x.t);
}
/** The areas where a topic comes up most, against its usual share. */
function homes(topicId: string): string[] {
  return AREAS.filter((a) => counts.both[a][topicId] >= 10).sort((a, b) => counts.both[b][topicId] / area(b)!.lit - counts.both[a][topicId] / area(a)!.lit);
}

export function read(text: string): Read {
  const { areas, topics, nickname, spot } = findIn(text), a = areas[0] ?? null, t = topics[0] ?? null;
  const rest = areas.reduce((s, h) => s.slice(0, h.start) + " , ".padEnd(h.end - h.start, " ") + s.slice(h.end), text);
  const side = /\binferior frontal (?:gyrus|cortex)\b/i.exec(rest)?.[0], big = broadIn(rest)?.text, other = named(rest);
  const place: Read["place"] = nickname ? { text: nickname, why: "nickname" } : spot ? { text: spot, why: "spot" } : a ? null : side ? { text: side, why: "side" } : big && (!other || other.toLowerCase().replace(/^(?:the|a|an|this|human|whole|entire|and|in|of)\s+/g, "").length <= big.length + 1) ? { text: big, why: "big" } : other ? { text: other, why: "other" } : null;
  const hintA = areaHints(text), hintT = topicHints(text);
  const nearT = once([...topics.map((x) => x.id), ...hintT]);
  const nearA = once([...areas.map((x) => x.id), ...hintA]);
  const clean = areas.length === 1 && !nickname && !spot;
  const animal = ANIMAL.test(text);
  const sureArea = clean && !animal && !ELSEWHERE.test(text) && !ASIDE.test(text.slice(0, a!.start)) && !inName(text, a!) && !(LETTERS.test(a!.text) && !shout(text) && !BRAIN.test(text.replace(a!.text, " "))) && plain(text, a!) && !big && !other && !side;
  const sureTopic = (clean || (!!nickname && saidWith(text, a!, t))) && !animal && topics.length === 1 && !HARM.test(text) && !inName(text, t!) && !LOOSE_WORD.test(t!.text) && between(text, a!, t!);
  return {
    text, area: a, topic: t, sureArea, sureTopic, place, animal,
    areas: once([...nearA, ...(nearT[0] ? homes(nearT[0]) : []), ...AREAS]),
    topics: feelings(text, a?.id ?? null),
    near: nearA.length,
    named: { areas: areas.length, topics: topics.length },
  };
}

/** "The brain's fear center lit up", with nothing after it but what people were shown. Any word this doesn't expect makes it ask. */
const PLAIN_NICK = /^\W*(?:the\s+)?(?:(?:human\s+)?brain(?:[’']s)?\s+)?NICK\s+(?:lit up|lights? up|became active|becomes active|was active|is active)(?:\s+(?:when|as|while)\s+(?:[\w’'-]+\s+){1,4}(?:saw|see|sees|looked at|look at|were shown|viewed)\s+(?:[\w’'-]+\s+){0,4}[\w’'-]+)?[.!?"”’)\s]*$/i;
/** Signs of a second claim inside those last words. */
const MORE = /\b(?:so|and|or|but|because|that|which|who|whom|whose|they|he|she|it|we|you|i|not|never|no|without|than|like|made|make)\b/i;
/** A feeling that is set aside, or shares the sentence with another. */
const JOINED = /\b(?:and|or|nor|but|not|never|no|none|without|hardly|less|instead|neither)\b|n[’']t\b/i;
/**
 * A nickname holds a feeling ("fear center"). It is used without asking in two cases only: the sentence says nothing else,
 * or it names the same feeling again ("fear center lit up, so they were afraid"). A word I don't know is a reason to ask.
 */
function saidWith(text: string, nick: Hit, t: Hit | null): boolean {
  if (!t) return false;
  const before = text.slice(0, nick.start), after = text.slice(nick.end), rest = `${before}${" ".repeat(nick.end - nick.start)}${after}`;
  if (PLAIN_NICK.test(`${before}NICK${after}`)) {
    const shown = after.replace(/^.*?\b(?:lit up|lights? up|active)\b/i, "").replace(/^\s+(?:when|as|while)\b/i, "");
    return !MORE.test(shown.replace(/^\s+(?:they|he|she|we|you|i)\b/i, "")) && !findIn(rest).topics.length && topicHints(shown).every((id) => id === "vision");
  }
  const again = findIn(rest).topics.filter((x) => x.id === t.id && !LOOSE_WORD.test(x.text))[0];
  if (!again || again.start < nick.end) return false;
  // Only a plain "so they were" may stand between the two, and a few plain words after the feeling.
  return !JOINED.test(rest) && between(text, nick, again) && /^\W*(?:lit up|lights? up|became active|was active)\W+(?:so|when|because|as)\s+(?:they|he|she|we|you|i|(?:the\s+)?(?:people|volunteers|participants|subjects|patients|viewers|voters|shoppers|listeners|players|fans|drivers|students|users|customers))\s+(?:was|were|is|are|felt|feel|feels|got|became)\s+(?:very\s+|so\s+)?$/i.test(text.slice(nick.end, again.start))
    && /^(?:\s+of\s+(?:[\w’'-]+\s+){0,4}[\w’'-]+)?[.!?"”’)\s]*$/i.test(text.slice(again.end))
    && !topicHints(text.slice(again.end)).length;
}

/** Every topic, nearest first: what the sentence says, then what stands out near the area. Asked again when the visitor picks another area. */
export function feelings(text: string, areaId: string | null): string[] {
  return once([...findIn(text).topics.map((t) => t.id), ...topicHints(text), ...(areaId ? standouts(areaId) : []), ...TOPICS]);
}

/** The area and the feeling are close enough to be about each other. */
function between(text: string, a: Hit, t: Hit): boolean {
  const gap = text.slice(Math.min(a.end, t.end), Math.max(a.start, t.start));
  return gap.trim().split(/\s+/).length <= 12 && !/[;:()]|, and\b|\b(?:but|while|whereas|although|unlike|not|without|instead|than)\b/i.test(gap);
}

/** The one sentence a visitor is asked about: the first that names a counted area, or else the first. */
export function onlyOne(all: Lookup[]): Lookup | undefined { return all.find((l) => l.pairs.length) ?? all[0]; }
export const readPaste = (text: string): Read => read(onlyOne(lookup(text))?.text ?? text);

const has = (q: string, l: string[]) => l.some((x) => x.toLowerCase().includes(q));
/** Finds an area or topic by its name, the words that count for it, or a nearby place ("occipital lobe"). */
export function search(kind: "area" | "topic", query: string, order: string[]): string[] {
  const q = query.trim().toLowerCase().replace(/’/g, "'");
  if (!q) return order;
  const names = order.filter((id) => (kind === "area" ? has(q, [area(id)!.label, ...area(id)!.names]) : has(q, [topic(id)!.label, ...topic(id)!.words])));
  return once([...names, ...(kind === "area" ? areaHints(query) : topicHints(query))]);
}

/** Why it is asking, in one or two plain sentences. */
export function whyArea(r: Read): string {
  if (r.place?.why === "nickname") return `“${cap(r.place.text)}” is a nickname, not the name of an area.`;
  if (r.place?.why === "spot") return `“${cap(r.place.text)}”: ${NO_SPOT} If a wider area near it will do, pick that.`;
  if (r.place?.why === "side") return "I count the left and right sides of that area apart, and this doesn’t say which one.";
  if (r.place?.why === "big") return `“${cap(r.place.text)}” is too big for one count. If you know which part it means, pick that.`;
  if (r.place) return "I don’t see an area I have counts for. If the place it means is part of one of these, pick that.";
  if (r.named.areas > 1) return `It names ${r.named.areas} areas I have counts for. Pick one. You can change it after.`;
  if (r.area && r.animal) return "It mentions an animal. My counts come from published brain-scan studies. If you still want them, pick the area.";
  if (r.area) return `I found “${r.area.text}”, but I’m not sure that’s the one place this is about.`;
  return "I don’t see an area I have counts for. If you know which one it means, pick it.";
}
export function whyTopic(r: Read): string {
  if (r.named.topics > 1) return "It mentions more than one. Pick the one you care about. You can change it after.";
  if (r.topic) return `I found “${r.topic.text}”, but I’m not sure that’s what it’s about.`;
  return "I don’t see one I know for certain, so I won’t guess.";
}
