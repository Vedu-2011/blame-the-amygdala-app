import { expect, test } from "vitest";
import { readFileSync } from "node:fs";
import { guessTopic, TOPIC, type Model } from "../../src/lib/model";
const model = JSON.parse(readFileSync("public/data/model.json", "utf8")) as Model;
const pack = JSON.parse(readFileSync("public/data/studies.json", "utf8"));
test("the browser's guess is the trained model's guess on every study in the game", () => {
  expect(pack.studies.length).toBeGreaterThan(10);
  for (const s of pack.studies) expect(guessTopic(model, s.points)?.topic, s.title).toBe(s.guess);
});
test("every topic has a plain name", () => { for (const l of model.labels) expect(TOPIC[l]).toBeTruthy(); });
test("no points, no guess", () => { expect(guessTopic(model, [])).toBeNull(); });
