import { describe, expect, it } from "vitest";
import { AREAS, feelings, QUICK, read, readPaste, search, TOPICS, whyArea, whyTopic } from "@/lib/ask";
import { counts } from "@/lib/counts";
import { lookup, pairFor } from "@/lib/lookup";

/** What is used without asking. */
const settled = (t: string) => { const r = read(t); return [r.sureArea ? r.area!.id : "ask", r.sureTopic ? r.topic!.id : "ask"]; };
const quick = (t: string) => { const r = read(t); return [r.areas.slice(0, QUICK), r.topics.slice(0, QUICK)]; };

describe("when it asks", () => {
  const CASES: [string, string[]][] = [
    ["The amygdala lit up, so the voters were afraid of the candidate.", ["amygdala", "fear_anxiety"]],
    ["The insula lit up when they heard the phone, so they were in love.", ["insula", "ask"]],
    ["The insula lit up when they fell in love.", ["insula", "love"]],
    ["The brain’s reward center lit up when shoppers saw the sale sign.", ["ask", "reward"]],
    ["The insula and the amygdala lit up, so the diners were disgusted.", ["ask", "ask"]],
    ["Brain scans show that people love their cars.", ["ask", "ask"]],
    ["The prefrontal cortex lit up when they lied.", ["ask", "ask"]],
    ["When volunteers looked at fearful faces, their amygdala became more active.", ["amygdala", "ask"]],
    ["The amygdala projects to the hypothalamus.", ["ask", "ask"]],
    ["The amygdala, like other brain areas, answers to fear.", ["ask", "fear_anxiety"]],
    ["The ventral striatum answers to money.", ["ask", "money"]],
    // Animals, names, letters that stand for something else, and an area that is set aside.
    ["In mice, the amygdala drives fear of cats.", ["ask", "ask"]],
    ["Dr. Amygdala, a DJ from Berlin, plays music all night.", ["ask", "music"]],
    ["Professor Joy Lee studies the hippocampus.", ["hippocampus", "ask"]],
    ["The Pain Society funded the study of the insula.", ["insula", "ask"]],
    ["The ACC basketball tournament ended in pain for Duke.", ["ask", "pain"]],
    ["The ACC was active when they felt pain.", ["acc", "pain"]],
    ["The locus coeruleus, not the insula, sets off anxiety.", ["ask", "anxiety"]],
    ["Apart from the amygdala, the whole network handles fear.", ["ask", "fear_anxiety"]],
    ["A cyst in the cerebellum gave the boy anxiety about school.", ["cerebellum", "ask"]],
  ];
  for (const [t, want] of CASES) it(t, () => expect(settled(t)).toEqual(want));
});

/** The names below sit at an exact spot that is not where I count. The studies nearby are real, but not studies of that spot. */
describe("a name whose exact spot has no count", () => {
  const SPOTS: [string, string, string][] = [
    ["The fusiform face area lit up when they looked at faces.", "fusiform face area", "fusiform"],
    ["Both Fusiform Face Areas lit up when they fell in love.", "fusiform face areas", "fusiform"],
    ["The primary motor cortex lit up when they fell in love.", "primary motor cortex", "motor"],
    ["The intraparietal sulcus lit up when they fell in love.", "intraparietal sulcus", "parietal_inf"],
    ["The secondary somatosensory cortex lit up when they were in pain.", "secondary somatosensory cortex", "somatosensory"],
  ];
  for (const [t, name, near] of SPOTS) it(name, () => {
    const r = read(t);
    expect(r.sureArea).toBe(false);
    expect(r.area).toBeNull();
    expect(whyArea(r)).toContain("I have no count for that exact spot");
    expect(whyArea(r).toLowerCase()).toContain(name);
    expect(r.areas[0]).toBe(near);
    expect(lookup(t)[0].pairs).toEqual([]);
    expect(lookup(t)[0].gap).toContain("I have no count for that exact spot");
  });
  it("still asks when the sentence names a counted area too", () => {
    const r = read("The fusiform face area and the amygdala lit up when they fell in love.");
    expect([r.sureArea, r.sureTopic]).toEqual([false, false]);
    expect(whyArea(r)).toContain("I have no count for that exact spot");
    expect(r.areas.slice(0, 2).sort()).toEqual(["amygdala", "fusiform"]);
  });
  it("still settles the wider area when that is what it says", () => {
    expect(settled("The fusiform gyrus lit up when they fell in love.")).toEqual(["fusiform", "love"]);
    expect(settled("The motor cortex lit up when they fell in love.")).toEqual(["motor", "love"]);
    expect(settled("The supplementary motor cortex lit up when they fell in love.")).toEqual(["sma", "love"]);
  });
  it("is not a name for an area anywhere in the list", () => {
    for (const a of counts.areas) for (const n of counts.noCount) expect(a.names).not.toContain(n);
    expect(search("area", "fusiform face area", AREAS)).toEqual(["fusiform", "occipital_outer"]);
  });
});

/** The area is always asked. The feeling is asked too, unless the sentence is plain about it. */
describe("a nickname and its feeling", () => {
  const CASES: [string, string][] = [
    ["The brain’s reward center lit up when shoppers saw the sale sign.", "reward"],
    ["The brain’s fear center lit up, so the voters were afraid.", "fear_anxiety"],
    ["The brain’s fear center lit up, so the voters felt afraid.", "fear_anxiety"],
    // Two feelings, or a sense and a feeling.
    ["The sound of a cash register set off the brain’s fear center.", "ask"],
    ["The brain’s reward center lit up, so they were in love.", "ask"],
    ["The brain’s reward center and pain center lit up.", "ask"],
    // A hint of something else, or a feeling with no name I know.
    ["The brain’s reward center lit up when they heard their favorite tunes.", "ask"],
    ["The brain’s reward center lit up, so they felt smug.", "ask"],
    ["The brain’s reward center lit up, so they were hooked and craving more.", "ask"],
    ["In mice, the brain’s fear center lit up.", "ask"],
    ["A tumor pressed on the brain’s memory center.", "ask"],
  ];
  for (const [t, want] of CASES) it(t, () => expect(settled(t)).toEqual(["ask", want]));
});

describe("what it offers", () => {
  it("puts what the sentence names first", () => {
    expect(quick("The insula and the amygdala lit up, so the diners were disgusted.")[0].slice(0, 2)).toEqual(["insula", "amygdala"]);
    expect(quick("When volunteers looked at fearful faces, their amygdala became more active.")[1].slice(0, 2).sort()).toEqual(["faces", "fear_anxiety"]);
  });
  it("offers every area and topic once, whatever the sentence", () => {
    for (const t of ["The insula flared up.", "Cars are nice.", ""]) {
      const r = read(t);
      expect([...r.areas].sort()).toEqual([...AREAS].sort());
      expect([...r.topics].sort()).toEqual([...TOPICS].sort());
      expect([...feelings(t, "hippocampus")].sort()).toEqual([...TOPICS].sort());
    }
  });
  it("finds a name, a word that counts for it, and shows nothing for nonsense", () => {
    expect(search("area", "Hippo", AREAS)).toContain("hippocampus");
    expect(search("topic", "scared", TOPICS)).toContain("fear_anxiety");
    expect(search("topic", "  ", TOPICS)).toEqual(TOPICS);
    expect(search("area", "xyzzy", AREAS)).toEqual([]);
  });
  it("asks about the first sentence that names an area it can count", () =>
    expect(readPaste("The shop was busy. The insula lit up when they were in love.").area!.id).toBe("insula"));
});

describe("what it says", () => {
  it("gives the reason it is asking", () => {
    expect(whyArea(read("The brain’s reward center lit up."))).toBe("“Reward center” is a nickname, not the name of an area.");
    expect(whyArea(read("The prefrontal cortex lit up when they lied."))).toContain("too big for one count");
    expect(whyArea(read("The insula and the amygdala lit up."))).toContain("It names 2 areas");
    expect(whyArea(read("Brain scans show that people love their cars."))).toContain("don’t see an area");
    expect(whyTopic(read("The insula flared up."))).toContain("won’t guess");
  });
  it("has counts for every pair a visitor can pick", () => {
    for (const a of AREAS) for (const t of [...TOPICS, null]) { const p = pairFor(a, t); expect(p.fair.rest).toBeTruthy(); expect(p.fair.rest + p.fair.lead).not.toMatch(/NaN|undefined/); }
  });
});
