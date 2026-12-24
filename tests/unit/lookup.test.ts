import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { counts, halves } from "@/lib/counts";
import { fairText, foundLine, headingFor, lookup, mostMentioned } from "@/lib/lookup";
import { HOLDS, INSIDE, NEAR, SAME, SAY, SHORT } from "@/lib/names";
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
    // More names for the same place.
    ["V1 answers to the angle of an edge.", ["primary visual cortex / vision"]],
    ["The visual and auditory cortices lit up.", ["primary visual cortex / vision", "hearing cortex / hearing"]],
    ["The suprachiasmatic nucleus starts sleep each night.", ["hypothalamus / sleep"]],
    ["The areas of the brain responsible for sight lit up.", ["primary visual cortex / vision"]],
    ["Table S1 lists the insula.", ["insula / -"]],
    // Many places, or a place with no count, is never guessed at.
    ["Brain areas involved in memory got stronger.", []],
    ["The locus coeruleus, part of the brain that controls movement, was quiet.", []],
    // The same letters with another meaning.
    ["Machine learning found the hippocampus.", ["hippocampus / -"]],
    ["The insula got much attention.", ["insula / -"]],
    ["Violin plots show the hippocampus.", ["hippocampus / -"]],
    ["Long-term depression changes the cerebellum.", ["cerebellum / -"]],
    ["Drugs inhibit cells in the insula.", ["insula / -"]],
    ["Friends light up the nucleus accumbens.", ["nucleus accumbens / social"]],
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
    expect(lookup("The cortex lit up when they slept.")[0].gap).toContain("too big");
  });
  it("offers the nearest places that are counted, and still says there is no count for that one", () => {
    const [big] = lookup("The prefrontal cortex lit up when they lied."), [beside] = lookup("The premotor cortex is busy when people move.");
    expect(big.pairs).toEqual([]);
    expect(big.near).toBe(true);
    const shares = ["dlpfc", "dmpfc", "vmpfc", "ofc"].map((a) => halves(a, "lying")!).sort((a, b) => a.both / a.area.lit - b.both / b.area.lit).map((h) => h.mention);
    expect(big.gap).toContain(`${shares[0]}% to ${shares[3]}% mention lying, against ${halves("dlpfc", "lying")!.all}% of all studies`);
    expect(beside.gap).toContain("I have no count for “premotor cortex”");
  });
  it("says when the counted place is only part of the named one, or the other way round", () => {
    const line = (t: string) => foundLine(pairs(t)[0]);
    expect(line("The entorhinal cortex helps with navigation.")).toContain("It is inside the parahippocampal gyrus");
    expect(line("The occipital lobe lets us see faces.")).toContain("is bigger than any place I count");
    expect(line("The inferior frontal gyrus lit up when they spoke.")).toContain("the left one or the right one");
    expect(line("The part of the brain that controls movement was quiet.")).toContain("my best guess");
    expect(fairText(pairs("The brain’s reward center lit up when they won money.")[0])).toMatch(/^If “reward center” means the nucleus accumbens: of/);
  });
  it("shows both and says so when it can’t tell which feeling goes with the area", () => {
    const [l] = lookup("Brain scans show that the motor cortex is active when we listen to speech.");
    expect(l.unsure).toContain("can’t tell which one it ties to the motor cortex");
    expect(l.pairs.map((p) => p.halves?.topic.id).sort()).toEqual(["hearing", "language"]);
    const [c] = lookup("The cingulate cortex was active when they were in pain.");
    expect(c.unsure).toContain("“Cingulate cortex” is 3 places I count apart");
    expect(new Set(c.pairs.map((p) => p.area)).size).toBe(3);
  });
  it("does not call it unclear when the sentence ties them together, or names a pair", () => {
    for (const t of ["The hippocampus is important for learning and memory.", "After a bad night, people who saw upsetting pictures had more activity in the amygdala, a part of the brain involved in emotions.", "The amygdala handles fear and aggression."]) expect(lookup(t)[0].unsure, t).toBeNull();
    expect(found("After a bad night’s sleep, the amygdala, a part of the brain involved in emotions, was more active.")[0]).toBe("amygdala / emotion");
  });
  it("makes no guess for a system of several places", () => {
    for (const t of ["Drugs hijack the brain’s reward system.", "Activating reward circuits feels good."]) {
      const [l] = lookup(t);
      expect(l.pairs).toEqual([]);
      expect(l.near).toBe(true);
      expect(l.gap).toContain("nucleus accumbens");
    }
  });
  it("skips a place that is only a landmark or where a signal goes", () => {
    expect(found("The parietal cortex, which is located between the visual cortex and the motor cortex, translates sight into movement.")).toEqual([]);
    expect(found("The hippocampus sends signals to the amygdala when we remember.").every((x) => x.startsWith("hippocampus"))).toBe(true);
    expect(found("The link between the amygdala and the hippocampus grew when they were afraid.").length).toBe(2);
  });
  it("does not take how the animals moved for the topic", () => {
    expect(found("Hippocampal neurons were recorded in freely moving mice.")).toEqual(["hippocampus / -"]);
  });
  it("copes with empty and very long text", () => {
    expect(lookup("").flatMap((l) => l.pairs)).toEqual([]);
    expect(lookup("The insula lit up, so they loved it. ".repeat(900)).length).toBeGreaterThan(100);
  });
});

describe("the extra names", () => {
  it("each belongs to a real area or topic, and to only one", () => {
    const areas = new Set(counts.areas.map((a) => a.id)), topics = new Set(counts.topics.map((t) => t.id));
    for (const id of [...Object.keys(SAME), ...Object.keys(INSIDE), ...Object.keys(SHORT), ...HOLDS.flatMap((h) => h.parts), ...NEAR.flatMap((n) => n.parts)]) expect(areas, id).toContain(id);
    for (const id of Object.keys(SAY)) expect(topics, id).toContain(id);
    const all = [...Object.values(SAME), ...Object.values(INSIDE), ...HOLDS.map((h) => h.words), ...counts.areas.map((a) => a.names)].flat().map((w) => w.toLowerCase());
    expect(all.filter((w, i) => all.indexOf(w) !== i)).toEqual([]);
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

/** Sentences a fresh reader used to break the lookup on Dec 24. */
describe("sentences that used to get a wrong answer", () => {
  it.each([
    "The pre-supplementary motor area handles decisions.", "Cingulate motor areas respond to pain.", "Visual area V4 processes color.", "The secondary visual areas respond to faces.",
    "Secondary somatosensory cortex responds to pain.", "The cerebellar vermis helps with balance.", "The middle temporal cortex (MT) responds to moving dots.",
    "Tones were played at 70 dB SPL during the scan.", "A herniated disc at S1 causes pain.", "Free fatty acid (FFA) levels rose after a meal.", "Children with SMA struggle to walk.", "The new M1 chip moves data faster.",
    "The region controls movement of goods, and brain drain hurts it.", "These parts control movement in a robot inspired by the brain.", "The part of the brain that controls eye movements lit up.",
    "Responses to visual and auditory stimuli across areas were weak.",
  ])("picks no area: %s", (t) => expect(found(t)).toEqual([]));
  it.each([
    ["In a landmark study, the amygdala lit up.", "amygdala"], ["Nobel Prize-winning work mapped the hippocampus.", "hippocampus"], ["Dr. Tania Singer found that the insula lit up.", "insula"],
    ["The orbitofrontal cortex sits just above the eyes.", "orbitofrontal cortex"], ["In awake monkeys, the amygdala lit up.", "amygdala"], ["Don't forget that the insula does many jobs.", "insula"],
    ["Neurons feeding information to the amygdala lit up.", "amygdala"], ["The word amygdala comes from the Greek for almond.", "amygdala"],
  ])("finds no feeling or ability: %s", (t, area) => expect(found(t)).toEqual([`${area} / -`]));
  it.each([
    ["The hippocampus is near the amygdala, which processes fear.", "amygdala / fear_anxiety"], ["The hippocampus sends signals to the amygdala, which triggers fear.", "amygdala / fear_anxiety"],
    ["The amygdala and the cingulate cortex handle fear and anger.", "amygdala / fear_anxiety"], ["The right pars opercularis is key for impulse control.", "right inferior frontal gyrus / self_control"],
    ["The anterior cingulate cortex, part of the cingulate cortex, processes pain.", "anterior cingulate cortex / pain"], ["The SMA, a brain region, handles movement.", "supplementary motor area / movement"],
    ["The part of the brain that handles sight lit up.", "primary visual cortex / vision"],
  ])("puts the right one first: %s", (t, first) => expect(found(t)[0]).toBe(first));
  // A second reader, the same night.
  it.each([
    ["The frontal lobe controls speech, the cerebellum controls balance.", "cerebellum / movement"], ["The temporal lobe processes sound, the hippocampus stores memories.", "hippocampus / memory"],
    ["The brain stem controls sleep, the cerebellum controls movement and the hypothalamus controls hunger.", "cerebellum / movement"], ["The area that controls sleep, called the hypothalamus, is small.", "hypothalamus / sleep"],
    ["Just behind the motor cortex is the somatosensory cortex, which processes touch.", "touch cortex / touch"], ["The NAc receives input from the VTA and is important in addiction.", "nucleus accumbens / addiction"],
    ["The FFA responds to faces more than to houses.", "fusiform gyrus / faces"], ["Activity in the SMA rose before people tapped a finger.", "supplementary motor area / movement"], ["Stimulating S1 made patients feel touch in a robotic hand.", "touch cortex / touch"],
    ["The ACC was more active when people made errors.", "anterior cingulate cortex / surprise"], ["When we learn something new, connections grow in the hippocampus.", "hippocampus / learning"], ["The insula contains the primary taste cortex.", "insula / food"],
    ["Neurons in the early visual cortex varied across trials.", "primary visual cortex / vision"], ["The hippocampus helps with finding your way.", "hippocampus / navigation"],
  ])("puts the right one first: %s", (t, first) => expect(found(t)[0]).toBe(first));
  it.each([
    ["The insula sends signals to the motor cortex.", "insula"], ["The amygdala sits near the visual cortex.", "amygdala"], ["The olfactory cortex is close to the amygdala.", "amygdala"], ["The surprising finding was that the insula shrank.", "insula"],
    ["Scientists were surprised to find that the cerebellum was active too.", "cerebellum"], ["Watching a loved one receive a shock activated the anterior insula.", "front insula"], ["Researchers from the University of Reading studied the hippocampus.", "hippocampus"],
    ["The Center for Pain Research studied the insula.", "insula"], ["The insula study was published in the journal Pain.", "insula"], ["Too much screen time may hurt the hippocampus.", "hippocampus"], ["We learned that the insula is large.", "insula"],
  ])("finds no feeling or ability in: %s", (t, area) => expect(found(t)).toEqual([`${area} / -`]));
  it.each(["The VTA announced new bus routes on Monday.", "The ACC announced its decision on the basketball tournament.", "Children with SMA were less active than their friends."])("is not about the brain: %s", (t) => expect(found(t)).toEqual([]));
  it("shows both sides when the sentence names both", () => expect(found("The left and right inferior frontal gyrus were active during reading.")).toEqual(["Broca's area / language", "right inferior frontal gyrus / language"]));
  it("drops what the sentence says it is not linked to", () => expect(found("The amygdala is linked to fear, not to memory.")).toEqual(["amygdala / fear_anxiety"]));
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
