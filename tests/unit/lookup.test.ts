import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { counts, halves } from "@/lib/counts";
import { fairText, foundLine, headingFor, lookup, mostMentioned } from "@/lib/lookup";
import open40 from "./open40.json";
import first20 from "./first20.json";

const pairs = (t: string) => lookup(t).flatMap((l) => l.pairs);
const found = (t: string) => pairs(t).map((p) => `${p.area} / ${p.halves?.topic.id ?? "-"}`);

describe("what it finds", () => {
  const CASES: [string, string[]][] = [
    ["The amygdala lit up, so the voters were afraid of the candidate.", ["amygdala / fear_anxiety"]],
    ["THE AMYGDALA LIT UP, SO VOTERS WERE AFRAID", ["amygdala / fear_anxiety"]],
    ["When volunteers looked at fearful faces, their amygdala became more active.", ["amygdala / fear_anxiety"]],
    ["The insula and the amygdala lit up, so the diners were disgusted.", ["insula / disgust", "amygdala / disgust"]],
    ["The insula lit up. So they loved it.", ["insula / love"]],
    ["The insula flared up.", ["insula / -"]],
    ["Dsp is found in the hippocampus in the central nervous system.", ["hippocampus / -"]],
    ["Oxidative stress harms the hippocampus.", ["hippocampus / -"]],
    ["The hospital opened a new pain center.", []],
    ["Brain scans show that people love their cars.", []],
  ];
  for (const [t, want] of CASES) it(t, () => expect(found(t)).toEqual(want));
  it("calls a nickname a guess, in the sentence people copy too", () => {
    const [p] = pairs("The brain’s reward center lit up when shoppers saw the sale sign.");
    expect(p.nickname).toBe("reward center");
    expect(foundLine(p)).toContain("my best guess");
    expect(fairText(p)).toMatch(/^If “reward center” means the nucleus accumbens: of published/);
  });
  it("gives a plain reason when there is nothing to count", () => {
    expect(lookup("Brain scans show that people love their cars.")[0].gap).toContain("doesn’t name a brain area");
    expect(lookup("The prefrontal cortex lit up when they lied.")[0].gap).toContain("too big");
    expect(lookup("The claustrum lit up when they woke.")[0].gap).toContain(`${counts.areas.length} areas`);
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
    for (const s of [...open40, ...first20.items]) for (const p of pairs(s.text))
      expect(`${headingFor(p)} ${foundLine(p)} ${fairText(p)}`).not.toMatch(/too strong|too far|fair as written|wrong|\bleap\b|not this kind/i);
  });
});

/** The old flags must not come back by accident, not even as code nobody sees. */
describe("the shipped files", () => {
  const js = (d: string): string[] => (existsSync(d) ? readdirSync(d, { recursive: true, encoding: "utf8" }).filter((f) => /\.(?:js|html)$/.test(f)).map((f) => join(d, f)) : []);
  it("hold no verdict", () => {
    for (const f of [...js("out"), ...js("dist/extension"), "public/extension-page.js"])
      expect(readFileSync(f, "utf8"), f).not.toMatch(/too[ -]strong|fair as written|not-this-kind/i);
  });
});
