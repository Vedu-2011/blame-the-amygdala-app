import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { read } from "@/lib/reader/entry";
import shown from "@/data/reader-results.json";

type Answer = { label: string };
const file = (f: string) => JSON.parse(readFileSync(`open-data/real-text/v2/${f}`, "utf8"));
const sentences: { id: string; text: string }[] = file("sentences.json");
const answers: { id: string; old: Answer; new: Answer }[] = file("answers.json").rows;
const labels = new Map<string, string>(file("labels.json").rows.map((r: { id: string; label: string }) => [r.id, r.label]));

test("the reader here gives the answers that were scored on real text", () => {
  const saved = new Map(answers.map((a) => [a.id, a.new]));
  expect(sentences.filter((s) => JSON.stringify(read(s.text)) !== JSON.stringify(saved.get(s.id))).map((s) => s.id)).toEqual([]);
}, 60_000);

test("the numbers on the method page and in the README match the labels", () => {
  const count = (v: "old" | "new") => {
    const flags = answers.filter((a) => a[v].label === "too_strong"), right = flags.filter((a) => labels.get(a.id) === "too_strong").length;
    return { flags: flags.length, wrong: flags.length - right, right };
  };
  expect(shown.real_text).toEqual({ sentences: sentences.length, before: count("old"), now: count("new") });
  const { before, now } = shown.real_text, readme = readFileSync("README.md", "utf8");
  expect(readme).toContain(`${now.wrong} of the ${now.flags} flags were wrong`);
  expect(readme).toContain(`${before.flags} flags and ${before.wrong} wrong`);
});
