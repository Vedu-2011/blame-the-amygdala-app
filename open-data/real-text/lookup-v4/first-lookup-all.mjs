// The lookup in app commit 7072e9c on all four sets of 100. Adds up the saved scores, and checks that this build still gives the saved answers.
// This sum was not in any plan. It was added after the fourth test, and says so in RESULTS.md.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const here = dirname(fileURLToPath(import.meta.url)), read = (f) => JSON.parse(readFileSync(join(here, "..", f), "utf8"));
const { lookup } = await import(pathToFileURL(resolve(process.argv[2])));
const id = Object.fromEntries(JSON.parse(readFileSync(join(here, "../../config/areas.json"), "utf8")).areas.map((a) => [a.label, a.id]));
const range = (k, n) => { const z = 1.96, p = k / n, d = 1 + z * z / n, m = (p + z * z / (2 * n)) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d; return { count: k, of: n, share: p, low: Math.max(0, m - h), high: m + h }; };
const SETS = [["lookup", "answers.json"], ["lookup-v2", "answers-old.json"], ["lookup-v3", "answers-old.json"], ["lookup-v4", "answers-old.json"]];
const tests = [], sum = { right: 0, wrong: 0, none: 0 }, why = {}, seen = new Set(); let changed = 0, second = 0;
for (const [d, f] of SETS) {
  const text = new Map(read(`${d}/sentences.json`).map((s) => [s.id, s.text])), [A, B] = ["labels_a.json", "labels_b.json"].map((x) => read(`${d}/${x}`)), t = { set: d, right: 0, wrong: 0, none: 0 };
  for (const a of read(`${d}/${f}`)) {
    if (!text.has(a.id) || seen.has(text.get(a.id))) throw new Error(`Bad or repeated sentence ${a.id}`);
    seen.add(text.get(a.id));
    const p = lookup(text.get(a.id)).flatMap((l) => l.pairs)[0], now = p && { area: id[p.area], topic: p.halves?.topic.id ?? null };
    if ((now?.area ?? null) !== (a.first?.area ?? null) || (now?.topic ?? null) !== (a.first?.topic ?? null)) { changed++; console.log(d, a.id, a.first, now); }
    t[a.main]++; sum[a.main]++; if (a.main === "right" && (a.first.topic !== A[a.id].main || a.first.topic !== B[a.id].main)) second++; if (a.none) why[a.none] = (why[a.none] ?? 0) + 1;
  }
  tests.push(t);
}
const of = seen.size, out = { lookup: "7072e9c", sentences: of, answers_that_changed: changed, tests, main: Object.fromEntries(Object.entries(sum).map(([k, n]) => [k, range(n, of)])), right_of_answers: range(sum.right, sum.right + sum.wrong), right_on_a_second_topic: second, none_split: why };
writeFileSync(join(here, "first-lookup-all.json"), JSON.stringify(out, null, 1) + "\n"); console.log(JSON.stringify(out));
