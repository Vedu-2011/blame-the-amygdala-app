import raw from "@/data/counts.json";
import { EVERYDAY, FEELINGS } from "./reader/everyday";
import type { Lexicon } from "./reader/types";

export type Area = { id: string; label: string; names: string[]; centers: number[][]; source: string; lit: number; litBy: Record<string, number> };
export type Topic = { id: string; label: string; words: string[]; mention: number };
export type Counts = {
  sample: boolean; mm: number; studies: number; areas: Area[]; topics: Topic[];
  /** both[area][topic] = studies that report a point near the area AND mention the topic. */
  both: Record<string, Record<string, number>>;
  /** The same counts at every distance, topics in list order. */
  distances: number[]; bothBy: Record<string, Record<string, number[]>>; tooBroad: string[];
  /** Names of an exact spot that sits away from the center that is counted. */
  noCount: string[];
};
export const counts = raw as unknown as Counts;

// "fear or threat" is a narrower copy of "fear, threat or anxiety". The reader uses the wider one, which gives the claim its best chance.
const HIDE = new Set(["fear_threat", "social"]);
export const lexicon: Lexicon = {
  tooBroad: counts.tooBroad.filter((w) => !/cent(?:er|re)s?$/.test(w)),
  noCount: counts.noCount,
  areas: counts.areas.map((a) => ({ id: a.id, name: a.label, words: a.names })),
  topics: counts.topics
    .filter((t) => !HIDE.has(t.id))
    .map((t) => ({
      id: t.id,
      name: t.label,
      rank: t.id === "emotion" ? 1 : FEELINGS.has(t.id) ? 2 : 0,
      // "anxious" on its own belongs to "anxiety"; fear words belong to the wider list.
      words: [...(t.id === "fear_anxiety" ? t.words.filter((w) => !/^(anxi|worr)/.test(w)) : t.id === "vision" ? t.words.filter((w) => w !== "seeing") : t.words), ...(EVERYDAY[t.id] ?? [])],
    })),
};

export const area = (id: string) => counts.areas.find((a) => a.id === id);
export const topic = (id: string) => counts.topics.find((t) => t.id === id);

export type Halves = {
  area: Area; topic: Topic; both: number;
  /** Shown shares. `mention` and `never` always add up to 100. */
  mention: string; never: string; all: string;
  /** Whether the topic is really more common here than overall. */
  compare: "more" | "less" | "same" | "few"; times: string;
  /** Lowest and highest share that never mention it, over the four distances. */
  range: [string, string];
};

/** The topic that stands out most near an area: raised at all, then furthest above its usual share. */
export function standout(areaId: string): string | null {
  const a = area(areaId);
  if (!a) return null;
  const best = counts.topics
    .filter((t) => !HIDE.has(t.id) && t.mention >= 100 && (counts.both[areaId]?.[t.id] ?? 0) >= 10)
    .map((t) => ({ id: t.id, gap: counts.both[areaId][t.id] / a.lit - t.mention / counts.studies }))
    .sort((x, y) => y.gap - x.gap)[0];
  return best && best.gap > 0 ? best.id : null;
}

const show = (x: number) => (x >= 10 ? String(Math.round(x)) : x.toFixed(1));

export function halves(areaId: string, topicId: string): Halves | null {
  const a = area(areaId), t = topic(topicId);
  const both = counts.both[areaId]?.[topicId];
  if (!a || !t || both === undefined || !a.lit) return null;
  const p = (100 * both) / a.lit, all = (100 * t.mention) / counts.studies;
  const mention = show(p);
  const never = p >= 10 ? String(100 - Number(mention)) : (100 - Number(mention)).toFixed(1);
  // The data repo's rule: say "more" or "less" only when the whole 95% range (Wilson) is on that side of the usual share.
  const n = a.lit, k = both / n, z = 1.96, d = 1 + (z * z) / n, mid = k + (z * z) / (2 * n), half = z * Math.sqrt((k * (1 - k)) / n + (z * z) / (4 * n * n));
  const low = (mid - half) / d, high = (mid + half) / d, usual = t.mention / counts.studies;
  // Same cut-off as the data repo: too few studies to compare.
  const few = a.lit < 100 || t.mention < 100 || both < 10;
  const compare = few ? "few" : low > usual ? "more" : high < usual ? "less" : "same";
  const i = counts.topics.indexOf(t);
  const nevers = counts.distances.map((d) => 100 - (100 * counts.bothBy[areaId][d][i]) / a.litBy[d]).sort((x, y) => x - y);
  const digits = p >= 10 ? 0 : 1;
  const range: [string, string] = [nevers[0].toFixed(digits), nevers[nevers.length - 1].toFixed(digits)];
  return { range, area: a, topic: t, both, mention, never, all: show(all), compare, times: (p / all).toFixed(1) };
}
