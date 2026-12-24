import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import * as ask from "@/lib/ask";
import shown from "@/data/ask-results.json";
// @ts-expect-error a plain script from the data folder
import { follow } from "../../open-data/real-text/ask-v1/follow.mjs";

const file = (f: string) => JSON.parse(readFileSync(`open-data/real-text/ask-v1/${f}`, "utf8"));
type Row = { id: string; taps: number | null; end: string };

test("the app still gives the answers that were scored", () => {
  const a = file("labels_a.json"), b = file("labels_b.json"), saved: Row[] = file("answers.json");
  const now: Row[] = file("sentences.json").map((s: { id: string; text: string }) => ({ id: s.id, ...follow(ask, s.text, a[s.id], b[s.id]) }));
  expect(now.map((r) => [r.id, r.taps, r.end])).toEqual(saved.map((r) => [r.id, r.taps, r.end]));
}, 60_000);

test("the site and the README show the scored numbers", () => {
  const { main } = file("results.json"), readme = readFileSync("README.md", "utf8");
  expect(shown.main).toEqual(main);
  expect(shown.guessed).toEqual(file("results-old.json"));
  expect(readme).toContain(`${main.right_in_2_taps.count} right in 2 taps or fewer, ${main.wrong_without_asking.count} wrong without asking`);
});
