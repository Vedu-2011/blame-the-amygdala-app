import type { Hit } from "./types";

/** Finds the brain areas, nicknames and topics a sentence names. It says nothing about whether the sentence is right. */

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\\?[\s-]+/g, "[\\s-]+");

// "fear center": a nickname for an area.
export const NICKNAME =
  /\b(?:brain(?:['’]s)?\s+)?(?:(?:own|so-called)\s+)?["“'‘]?(fear|pleasure|reward|love|pain|disgust|empathy|anger|memory|language|emotion(?:al)?|addiction|happiness|anxiety)[\s-]+(?:cent(?:er|re)s?|hubs?|spots?|headquarters)\b["”'’]?/;
export const NICK_AREA: Record<string, string[]> = {
  fear: ["amygdala"], anxiety: ["amygdala"], anger: ["amygdala"], emotion: ["amygdala"], emotional: ["amygdala"],
  pleasure: ["nucleus accumbens", "ventral striatum"], reward: ["nucleus accumbens", "ventral striatum"],
  addiction: ["nucleus accumbens", "ventral striatum"], happiness: ["nucleus accumbens", "ventral striatum"],
  love: ["insula", "anterior insula"], disgust: ["insula", "anterior insula"],
  pain: ["insula", "anterior insula"], empathy: ["insula", "anterior insula"],
  memory: ["hippocampus"], language: ["broca's area", "inferior frontal gyrus"],
};

/** Named places there are no counts for. */
export const OTHER_AREA =
  /\b(?:zona incerta|habenula|claustrum|periaqueductal gr[ae]y|(?:[a-z-]+\s+){0,2}(?:cortex|gyrus|sulcus|lobule|lobes?|nucleus|nuclei|striatum|thalamus|colliculus|cerebell\w+|brainstem|junction))\b/;

export function findAll(text: string, entries: { id: string; words: string[] }[]): Hit[] {
  const hits: Hit[] = [];
  for (const e of entries)
    for (const w of e.words)
      for (const m of text.matchAll(new RegExp(`(?<![\\w-])${esc(w)}(?![\\w])`, "gi")))
        hits.push({ id: e.id, start: m.index, end: m.index + m[0].length, text: m[0] });
  // Longest match wins where two overlap ("anterior insula" beats "insula").
  hits.sort((a, b) => b.end - b.start - (a.end - a.start) || a.start - b.start);
  const kept: Hit[] = [];
  for (const h of hits) if (!kept.some((k) => h.start < k.end && k.start < h.end)) kept.push(h);
  return kept.sort((a, b) => a.start - b.start);
}

