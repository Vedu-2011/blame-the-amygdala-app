import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { expect, test } from "vitest";
import { area, counts } from "../../src/lib/counts";
import { EXAMPLE } from "../../src/lib/example";

const rows = (f: string) => gunzipSync(readFileSync(`open-data/raw/data-neuroquery_version-1_${f}.tsv.gz`)).toString().split("\n").map((l) => l.split("\t"));

test("the study on the front page is real, has a point that counts for the amygdala, and says fear", () => {
  expect(rows("metadata").find((r) => r[0] === EXAMPLE.id)?.[1]).toBe(EXAMPLE.title);
  const [head, ...all] = rows("coordinates"), at = ["id", "x", "y", "z"].map((k) => head.indexOf(k));
  const mine = all.filter((r) => r[at[0]] === EXAMPLE.id).map((r) => at.slice(1).map((i) => Number(r[i])));
  expect(mine).toContainEqual(EXAMPLE.point);
  const far = Math.hypot(...area("amygdala")!.centers[1]!.map((c, i) => c - EXAMPLE.point[i]));
  expect(Math.round(far)).toBe(EXAMPLE.mm);
  expect(far).toBeLessThanOrEqual(counts.mm);
  expect(EXAMPLE.title).toContain(EXAMPLE.word);
});
