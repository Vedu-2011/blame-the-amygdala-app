import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { counts, halves } from "@/lib/counts";
import { fairText, foundLine, headingFor, lookup, mostMentioned } from "@/lib/lookup";
import { compareLine } from "@/lib/words";
import open40 from "./open40.json";
import first20 from "./first20.json";

const pairs = (t: string) => lookup(t).flatMap((l) => l.pairs);
const found = (t: string) => pairs(t).map((p) => `${p.area} / ${p.halves?.topic.id ?? "-"}`);

describe("what it finds", () => {
  const CASES: [string, string[]][] = [
    ["The amygdala lit up, so the voters were afraid of the candidate.", ["amygdala / fear_anxiety"]],
    ["THE AMYGDALA LIT UP, SO VOTERS WERE AFRAID", ["amygdala / fear_anxiety"]],
    ["When volunteers looked at fearful faces, their amygdala became more active.", ["amygdala / fear_anxiety", "amygdala / faces"]],
    ["The insula and the amygdala lit up, so the diners were disgusted.", ["insula / disgust", "amygdala / disgust"]],
    ["The insula lit up. So they loved it.", ["insula / love"]],
    ["The insula flared up.", ["insula / -"]],
    ["Dsp is found in the hippocampus in the central nervous system.", ["hippocampus / -"]],
    ["Oxidative stress harms the hippocampus.", ["hippocampus / -"]],
    ["The hospital opened a new pain center.", []],
    ["Brain scans show that people love their cars.", []],
    // Every feeling or ability it names is looked up, feelings first.
    ["The amygdala handles emotion and memory.", ["amygdala / memory", "amygdala / emotion"]],
    // A nickname never replaces an area the sentence names itself.
    ["The prefrontal cortex is the brain’s memory center.", []],
    ["The claustrum, the brain’s love center, lit up.", []],
    ["The periaqueductal gray is the brain’s pain center.", []],
    // Everyday words that are not a feeling here.
    ["The amygdala lies deep in the temporal lobe.", ["amygdala / -"]],
    ["When they lied, the amygdala lit up.", ["amygdala / lying"]],
    ["Some drugs act on the hippocampus to treat dementia.", ["hippocampus / -"]],
    ["Researchers stress that the insula does many jobs.", ["insula / -"]],
    ["Sound evidence ties the insula to nothing.", ["insula / -"]],
    // Not about a brain at all.
    ["The language center offers after-school activities.", []],
    ["The insular community feared outsiders.", []],
    ["Acc. to the report, people were afraid.", []],
    ["The ACC lit up when they felt pain.", ["anterior cingulate cortex / pain"]],
    // A heading is not part of the sentence under it.
    ["Love at first sight\nThe insula lit up in every volunteer.", ["insula / -"]],
  ];
  for (const [t, want] of CASES) it(t, () => expect(found(t)).toEqual(want));
  it("calls a nickname a guess, in the sentence people copy too", () => {
    const [p] = pairs("The brain’s reward center lit up when shoppers saw the sale sign.");
    expect(p.nickname).toBe("reward center");
    expect(foundLine(p)).toContain("my best guess");
    expect(fairText(p)).toMatch(/^If “reward center” means the nucleus accumbens: of published/);
  });
  it("gives a plain reason when there is nothing to count", () => {
    expect(lookup("Brain scans show that people love their cars.")[0].gap).toContain("can’t find a brain area I know");
    expect(lookup("The prefrontal cortex lit up when they lied.")[0].gap).toContain("too big");
    expect(lookup("The claustrum lit up when they woke.")[0].gap).toContain(`${counts.areas.length} areas`);
    expect(lookup("The entorhinal cortex lit up when they slept.")[0].gap).toContain(`${counts.areas.length} areas`);
    expect(lookup("The cortex lit up when they slept.")[0].gap).toContain("too big");
    expect(lookup("The inferior frontal gyrus lit up when they spoke.")[0].gap).toContain("“left” or “right”");
  });
  it("copes with empty and very long text", () => {
    expect(lookup("").flatMap((l) => l.pairs)).toEqual([]);
    expect(lookup("The insula lit up, so they loved it. ".repeat(900)).length).toBeGreaterThan(100);
  });
});

describe("what it says", () => {
  it("the fair sentence gives the share, the usual share and the half that never mentions it", () => {
    const h = halves("amygdala", "fear_anxiety")!, [p] = pairs("The amygdala lit up, so the voters were afraid.");
    expect(headingFor(p)).toBe(`${h.mention}% mention fear, threat or anxiety`);
    expect(fairText(p)).toBe(`Of published brain-scan studies with a result in or near the amygdala, ${h.mention}% mention fear, threat or anxiety in the title or abstract, against ${h.all}% of all studies. The other ${h.never}% never mention it. One active area can’t show on its own what someone felt or thought.`);
  });
  it("lists the five topics mentioned most, and the sentence’s own topic", () => {
    for (const a of counts.areas) {
      const top = mostMentioned(a.id, 5).map((h) => counts.both[a.id][h.topic.id]);
      const best = counts.topics.filter((t) => t.id !== "fear_threat").map((t) => counts.both[a.id][t.id]).sort((x, y) => y - x).slice(0, 5);
      expect(top).toEqual(best);
    }
    expect(pairs("The insula lit up, so they loved it.")[0].top.map((h) => h.topic.id)).toContain("love");
  });
  it("never judges a sentence", () => {
    for (const s of [...open40, ...first20.items]) for (const l of lookup(s.text)) for (const said of [l.gap ?? "", ...l.pairs.map((p) => `${headingFor(p)} ${foundLine(p)} ${fairText(p)} ${p.halves ? compareLine(p.halves) : ""}`)])
      expect(said).not.toMatch(/too strong|too far|fair as written|wrong|\bleap\b|not this kind/i);
  });
});

/** The old flags must not come back by accident, not even as code nobody sees. */
describe("the shipped files", () => {
  const js = (d: string): string[] => (existsSync(d) ? readdirSync(d, { recursive: true, encoding: "utf8" }).filter((f) => /\.(?:js|html)$/.test(f)).map((f) => join(d, f)) : []);
  // Skipped, not passed, when nothing is built yet.
  for (const [name, files] of [["the site", js("out")], ["the extension", js("dist/extension")], ["the page script", ["public/extension-page.js"]]] as [string, string[]][]) it.skipIf(!files.length)(`${name} holds no verdict`, () => {
    for (const f of files)
      expect(readFileSync(f, "utf8"), f).not.toMatch(/too[ -]strong|fair as written|not-this-kind/i);
  });
});
