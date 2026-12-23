// Copies the finished numbers out of the data repo into the shapes the app reads. Never edit src/data by hand.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const from = process.env.AMYGDALA_DATA ?? join(homedir(), "Hackathons/_data/amygdala");
const read = (f) => JSON.parse(readFileSync(join(from, f), "utf8"));
const c = read("data/counts.json");
const main = String(c.main_distance);
const byTopic = (list) => Object.fromEntries(c.topics.map((t, i) => [t.id, list[i]]));

for (const a of c.areas) for (const d of c.distances)
  if (a.both[d].length !== c.topics.length || a.both[d].some((n, i) => n > a.lit[d] || n > c.topics[i].studies)) throw new Error(`Bad counts for ${a.id} at ${d} mm`);

writeFileSync("src/data/counts.json", JSON.stringify({
  sample: false, about: c.about, source: c.source, mm: c.main_distance, distances: c.distances, studies: c.studies,
  areas: c.areas.map((a) => ({ id: a.id, label: a.label, names: a.names, centers: a.centers, source: a.source, lit: a.lit[main], litBy: a.lit })),
  topics: c.topics.map((t) => ({ id: t.id, label: t.label, words: t.words, mention: t.studies })),
  both: Object.fromEntries(c.areas.map((a) => [a.id, byTopic(a.both[main])])),
  bothBy: Object.fromEntries(c.areas.map((a) => [a.id, a.both])),
  tooBroad: c.too_broad,
}) + "\n");
console.log(`counts: ${c.areas.length} areas, ${c.topics.length} topics, ${c.studies} studies, ${main} mm`);
if (!existsSync(join(from, "docs/CONTRACT.md"))) console.log("CONTRACT.md is not there yet.");

// The model, the 80 held-out studies and the test results arrive later than the counts.
const has = (f) => existsSync(join(from, f));
const copy = (f, to, turn = (x) => x) => {
  if (!has(f)) return console.log(`${f} is not there yet, left as it was`);
  writeFileSync(to, JSON.stringify(turn(read(f))) + "\n");
  console.log(`copied ${f}`);
};
mkdirSync("public/data", { recursive: true });
copy("data/model.json", "public/data/model.json");
copy("data/guess_studies.json", "public/data/studies.json", (g) => ({
  about: g.about, labels: g.labels, right: g.model_right,
  studies: g.studies.map((s) => ({ id: s.id, title: s.title, link: s.link, topic: s.topic, guess: s.model_guess, points: s.points })),
}));
copy("data/model_results.json", "src/data/model-results.json");
if (has("eval/sentences_open.json")) copy("eval/sentences_open.json", "tests/unit/open40.json");
if (has("raw/NEUROQUERY-LICENSE.txt")) writeFileSync("public/data/NEUROQUERY-LICENSE.txt", readFileSync(join(from, "raw/NEUROQUERY-LICENSE.txt")));
