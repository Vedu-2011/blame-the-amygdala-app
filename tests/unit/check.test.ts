import { describe, expect, it } from "vitest";
import data from "./first20.json";
import { check, headline } from "@/lib/check";
import { counts, halves } from "@/lib/counts";

const one = (t: string) => headline(check(t))!;

describe("with the real word lists", () => {
  for (const s of data.items) it(`${s.id} ${s.label}`, () => { const r = one(s.text); expect(r.reading.verdict, r.reading.rule).toBe(s.label); });
});

const OPED = "But most striking of all was the flurry of activation in the insular cortex of the brain, which is associated with feelings of love and compassion. The subjects’ brains responded to the sound of their phones as they would respond to the presence or proximity of a girlfriend, boyfriend or family member. In short, the subjects didn’t demonstrate the classic brain-based signs of addiction. Instead, they loved their iPhones.";
describe("rewrites", () => {
  it("finds the leap in the 2011 op-ed", () => {
    const r = one(OPED);
    expect(r.reading.verdict).toBe("too-strong");
    expect([r.reading.area!.id, r.reading.topic!.id]).toEqual(["insula", "love"]);
  });
  it("keeps the finding and drops the leap", () => {
    expect(one("The amygdala lit up, so the voters were afraid of the candidate.").fix!.kept).toBe("The amygdala lit up.");
    expect(one("The brain's fear center lit up when people saw their inbox.").fix!.kept).toBe("The amygdala (if that’s what “fear center” means) lit up when people saw their inbox.");
    expect(one("When fans heard the song, the nucleus accumbens, the brain's reward center, fired up.").fix!.kept).toBe("When fans heard the song, the nucleus accumbens fired up.");
    expect(one("The insula, which is associated with love, lit up when they heard the phone.").fix!.kept).toBe("The insula lit up when they heard the phone.");
    expect(one("They loved the ad because the insula lit up.").fix!.kept).toBe("The insula lit up.");
  });
  it("always says both halves, and they add up to 100", () => {
    for (const s of data.items.filter((x) => x.label === "too-strong")) {
      const f = one(s.text).fix!;
      expect(f.full).toContain(`${f.halves.mention}% mention`);
      expect(f.full).toContain(`against ${f.halves.all}% of all`);
      expect(f.full).toContain(`other ${f.halves.never}% never mention`);
    }
    for (const a of counts.areas) for (const t of counts.topics) {
      const h = halves(a.id, t.id)!;
      expect(Number(h.mention) + Number(h.never)).toBeCloseTo(100, 6);
    }
  });
  it("joins a leap that is split over two sentences", () => {
    const l = check("The amygdala lit up. That means the shoppers were scared.");
    expect(l).toHaveLength(1);
    expect(l[0].reading.verdict).toBe("too-strong");
  });
  it("leaves fair claims alone", () => expect(one("Fear activates the amygdala.").fix).toBeNull());
  it("survives odd input", () => {
    for (const t of ["", "   ", "🧠🧠🧠", "a".repeat(30000), "(((.*+?", "<script>alert(1)</script> amygdala lit up so afraid"]) expect(() => check(t)).not.toThrow();
  });
});
