import { expect, test } from "vitest";
import { LIMIT, ready } from "@/lib/article";
import { lookup } from "@/lib/lookup";

const areas = (t: string) => lookup(ready(t).text).map((l) => l.pairs.map((p) => `${p.areaWord}/${p.topicWord}`));

test("a list in small letters stays a list", () => {
  expect(areas("Key regions\namygdala: fear\nhippocampus: memory\ninsula: disgust").flat()).toEqual(["amygdala/fear", "hippocampus/memory", "insula/disgust"]);
});

test("a sentence broken across lines is read as one", () => {
  expect(areas("The amygdala lit up in the scanner while the shoppers\nwere waiting and felt a lot of fear about the line.")).toEqual([["amygdala/fear"]]);
});

test("a long article stops at the end of a sentence, and says it was cut", () => {
  const line = "When shoppers felt anxious about the wait, their amygdala became more active. ";
  const r = ready(line.repeat(400));
  expect(r.cut).toBe(true);
  expect(r.text.length).toBeLessThanOrEqual(LIMIT);
  expect(r.text.endsWith("more active.")).toBe(true);
  expect(ready("a".repeat(LIMIT + 5)).text).toHaveLength(LIMIT);
  expect(ready(line).cut).toBe(false);
});

test("odd pastes don't freeze it", () => {
  for (const t of [".".repeat(20000), "a\n".repeat(200000), " ".repeat(200000) + "\nx", "amygdala ".repeat(3000)]) {
    const from = performance.now();
    lookup(ready(t).text);
    expect(performance.now() - from).toBeLessThan(3000);
  }
});
