// Copies the finished numbers out of the data repo into the shapes the app reads. Never edit src/data by hand.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const from = process.env.AMYGDALA_DATA ?? "open-data";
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
  tooBroad: c.too_broad, noCount: c.no_count,
}) + "\n");
console.log(`counts: ${c.areas.length} areas, ${c.topics.length} topics, ${c.studies} studies, ${main} mm`);

// The model, the 80 held-out studies and the test results arrive later than the counts.
const has = (f) => existsSync(join(from, f));
const copy = (f, to, turn = (x) => x) => {
  if (!has(f)) return console.log(`${f} is not there yet, left as it was`);
  writeFileSync(to, JSON.stringify(turn(read(f))) + "\n");
  console.log(`copied ${f}`);
};
// The 80 stay the same random draw. Only the order changes: the game opens on a plain fear study, one the model gets wrong.
const FIRST = "22227141";
const firstUp = (list) => {
  if (!list.some((s) => String(s.id) === FIRST)) throw new Error(`Study ${FIRST} is missing`);
  return [...list].sort((a, b) => (String(b.id) === FIRST) - (String(a.id) === FIRST));
};
mkdirSync("public/data", { recursive: true });
copy("data/model.json", "public/data/model.json");
copy("data/guess_studies.json", "public/data/studies.json", (g) => ({
  about: g.about, labels: g.labels, right: g.model_right,
  studies: firstUp(g.studies).map((s) => ({ id: s.id, title: s.title, link: s.link, topic: s.topic, guess: s.model_guess, points: s.points })),
}));
copy("data/model_results.json", "src/data/model-results.json");
// The app asks now. This is its one blind score, beside the lookup that guessed on the same 100 sentences.
copy("real-text/ask-v1/results.json", "src/data/ask-results.json", (r) => ({ ...r, guessed: read("real-text/ask-v1/results-old.json") }));
// The lookup that guessed. Its score is the sum of four sets of 100. Beside it: the three changed lookups that missed their targets, each on its own set.
copy("real-text/lookup-v4/first-lookup-all.json", "src/data/lookup-results.json", (r) => {
  const n = (m) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v.count]));
  const tried = (d, right, wrong) => ({ target: { right, wrong }, ...n(read(`real-text/${d}/results.json`).main), first: n(read(`real-text/${d}/results-old.json`).main) });
  return { ...r, tried: [tried("lookup-v2", 50, 5), tried("lookup-v3", 40, 4), tried("lookup-v4", 40, 4)] };
});
if (has("eval/sentences_open.json")) copy("eval/sentences_open.json", "tests/unit/open40.json");
if (has("raw/NEUROQUERY-LICENSE.txt")) writeFileSync("public/data/NEUROQUERY-LICENSE.txt", readFileSync(join(from, "raw/NEUROQUERY-LICENSE.txt")));

// The one sealed score. It is shown whatever it says.
if (has("eval/final_score.json")) {
  const f = read("eval/final_score.json"), r = JSON.parse(readFileSync("src/data/reader-results.json", "utf8"));
  r.sealed = { right: f.reader.right, total: f.reader.of, baseline: f.baseline.right, low: f.reader.low, high: f.reader.high,
    strong: f.reader.too_strong.caught + f.reader.too_strong.missed, caught: f.reader.too_strong.caught, wrong_flags: f.reader.too_strong.wrong_flags,
    baseline_caught: f.baseline.too_strong.caught, baseline_wrong_flags: f.baseline.too_strong.wrong_flags,
    // The home page quote turned out to be one of the 40. These are the same scores with that one left out.
    without_home_quote: { right: 28, total: 39, baseline: 16 } };
  // Old reader against new on new real sentences, done after the sealed score.
  if (has("real-text/v2/results.json")) {
    const v = read("real-text/v2/results.json"), side = (s) => ({ flags: s.wrong_of_flags.of, wrong: s.wrong_of_flags.count, right: s.right_of_flags.count });
    r.real_text = { sentences: v.sentences, before: side(v.main.old), now: side(v.main.new) };
  }
  writeFileSync("src/data/reader-results.json", JSON.stringify(r, null, 2) + "\n");
} else console.log("eval/final_score.json is not there yet.");
