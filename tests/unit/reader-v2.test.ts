import { describe, expect, test } from "vitest";
import { check, headline } from "@/lib/check";
import { read } from "@/lib/reader/entry";

// Dec 23: on real text 25 of 38 flags were wrong. These guard the four causes that were fixed. All sentences here are made up.
const cases: [string, string, string][] = [
  // "Involved in", "associated with" and "linked to" say the area takes part.
  ["involved in", "The task raised activity in the insula and the cerebellum, areas involved in pain.", "fair"],
  ["associated with, as the finding", "Activity in the amygdala was associated with anxiety.", "fair"],
  ["linked to, as the finding", "Activation in the hippocampus was linked to memory.", "fair"],
  ["a feeling was tested", "During a fear task, volunteers activated the insula, which is associated with disgust.", "fair"],
  // Set beside the area as its label, with nothing else tested, it still makes the reader leap.
  ["label after the area", "The insula, which is associated with disgust, flared up at the sight of the logo.", "too_strong"],
  ["label before the area", "The logo lit up the brain area associated with reward, the ventral striatum.", "too_strong"],
  ["mainly", "Activation of the insula is mainly associated with disgust.", "too_strong"],
  ["label, longer wording", "The logo lit up the insula, which has long been associated with disgust.", "too_strong"],
  ["label, what studies say", "The logo lit up the insula, which previous studies have associated with disgust.", "too_strong"],
  ["label, small region", "The logo lit up the insula, a small region associated with disgust.", "too_strong"],
  ["label after the verb", "The amygdala lit up, a region associated with fear.", "too_strong"],
  ["label between hyphens", "The amygdala - which is associated with fear - lit up.", "too_strong"],
  ["the part of the brain that", "The logo lit up the amygdala, the part of the brain that makes you feel fear.", "too_strong"],
  ["involved in, as an aside", "The amygdala, which is involved in fear, lit up when they saw the logo.", "fair"],
  // "Control" as a noun.
  ["control, before a possessive", "The prefrontal cortex and amygdala control children's fear.", "too_strong"],
  ["control rats", "Blocking the gene in the amygdala of control rats led to anxiety.", "fair"],
  ["motor control", "The putamen is associated with motor control, learning and language.", "fair"],
  ["control, the verb", "The amygdala controls fear.", "too_strong"],
  ["areas that control", "The amygdala and the insula control fear.", "too_strong"],
  // "Part of" as a place.
  ["part of, a place", "The dorsal part of the insular cortex was more activated after cocaine.", "fair"],
  // Chemistry, not a feeling.
  ["oxidative stress", "Heat activated oxidative stress in the hippocampus.", "neither"],
  ["stress, the feeling", "The amygdala lit up, so the shoppers felt stress.", "too_strong"],
];
test.each(cases)("%s: %s", (_, s, want) => { expect(read(s).label).toBe(want); });

// The video shows these answers.
describe("the examples on the site keep their answers", () => {
  const shown: [string, string, string][] = [
    ["But most striking of all was the flurry of activation in the insular cortex of the brain, which is associated with feelings of love and compassion.", "too-strong", "hint"],
    ["The amygdala lit up, so the voters were afraid of the candidate.", "too-strong", "area-so-feeling"],
    ["The brain’s reward center lit up when shoppers saw the sale sign.", "too-strong", "nickname"],
    ["When volunteers looked at fearful faces, their amygdala became more active.", "fair", "feeling-then-area"],
    ["Brain scans show that people love their cars.", "cant-tell", "no-area"],
    ["The nucleus accumbens lit up, proving that they were addicted to discounts.", "too-strong", "area-so-feeling"],
    ["When shoppers felt anxious about the wait, their amygdala became more active.", "fair", "feeling-then-area"],
    ["The insula, which is associated with disgust, flared up at the sight of it.", "too-strong", "hint"],
    ["The hippocampus is a small curved structure deep in the temporal lobe.", "not-this-kind", "structure"],
    ["The sound of a cash register set off the brain’s fear center.", "too-strong", "nickname"],
  ];
  test.each(shown)("%s", (s, verdict, rule) => { const { reading } = headline(check(s))!; expect([reading.verdict, reading.rule]).toEqual([verdict, rule]); });
});
