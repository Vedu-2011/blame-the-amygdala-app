import { describe, expect, it } from "vitest";
import { check, headline } from "@/lib/check";
import { counts, halves } from "@/lib/counts";
import { whyLine } from "@/lib/rewrite";
import { compareLine } from "@/lib/words";
import open40 from "./open40.json";
import first20 from "./first20.json";

const one = (t: string) => headline(check(t))!;
// Found by a fresh reviewer on Dec 23: in each of these the rewrite used to keep the leap or read badly.
const CASES: [string, string][] = [
  ["We know the shoppers were happy because the nucleus accumbens lit up.", "The nucleus accumbens was reported to be active."],
  ["You can tell they were in love because the insula lit up.", "The insula was reported to be active."],
  ["The amygdala, the brain's fear center, lit up, so voters were terrified.", "The amygdala was reported to be active."],
  ["The brain's fear center lit up, which proves voters were scared of the candidate.", "If “fear center” means the amygdala, that area was reported to be active."],
  ["The brain's reward center lit up, meaning gamers are addicted to loot boxes.", "If “reward center” means the nucleus accumbens, that area was reported to be active."],
  ["The reward center of the brain lit up, so they wanted the soda.", "If “reward center” means the nucleus accumbens, that area was reported to be active."],
  ["When your amygdala lights up, you are feeling afraid.", "The amygdala turns up in studies of many different things."],
  ["The brain's reward center lit up when shoppers saw the sale sign.", "The nucleus accumbens (if that’s what “reward center” means) lit up when shoppers saw the sale sign."],
];
describe("the honest sentence never keeps the leap", () => {
  for (const [said, kept] of CASES) it(said, () => expect(one(said).fix!.kept).toBe(kept));
  it("on every test sentence, it holds no conclusion and no feeling from the source", () => {
    for (const t of [...open40.map((s) => s.text), ...first20.items.map((s) => s.text), ...CASES.map((c) => c[0])]) {
      const f = one(t).fix;
      if (!f) continue;
      const kept = f.kept.replace(/^If “[^”]*” means [^,]+, t/, "T").replace(/ \(if that’s what “[^”]*” means\)/, "");
      expect(kept, t).not.toMatch(/\b(?:because|so|prov\w+|mean\w*|which|afraid|scared|terrified|addict\w*|loved?|happy|in love)\b/i);
      expect(kept, t).toMatch(/^[A-Z].*\.$/);
      expect(kept, t).not.toMatch(/^(?:If|Whenever)\b/);
    }
  });
  it("says a guess is a guess, and a swapped topic is swapped, even when copied", () => {
    expect(whyLine(one("The brain's fear center lit up at the sound.").reading)).toContain("my best guess");
    const f = one("The insula lit up, so they were jealous.").fix!;
    if (f.note) expect(f.full).toContain(f.note);
  });
  it("never claims there is no difference", () => {
    const same = counts.areas.flatMap((a) => counts.topics.map((t) => halves(a.id, t.id)!)).filter((h) => h.compare === "same");
    expect(same.length).toBeGreaterThan(100);
    expect(compareLine(same[0])).toBe("These counts can’t show a clear difference between the two.");
  });
});
