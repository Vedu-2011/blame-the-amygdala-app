import type { Checked } from "@/lib/check";
import { bothHalves } from "@/lib/rewrite";
import { halves } from "@/lib/counts";
import { Copy } from "./Copy";

export const VERDICT = { "too-strong": "Too strong", fair: "Fair as written", "not-this-kind": "Not this kind of claim", "cant-tell": "Can’t tell" } as const;

const TIP: Partial<Record<string, string>> = {
  "no-area": "Look for the name of the area in the story, then paste that sentence.",
  "unknown-area": "I have counts for 45 areas. The method page lists them.",
  "unknown-feeling": "It may still be the same leap. I won’t put a number on it without counts.",
  "too-broad": "A sentence that names a smaller part, like the amygdala, can be checked.",
  "no-counts": "It may still be the same leap. I won’t put a number on it without counts.",
};

function Struck({ c }: { c: Checked }) {
  const w = c.reading.weak[0];
  if (!w) return <>{c.text}</>;
  return <>{c.text.slice(0, w.start)}<del>{c.text.slice(w.start, w.end)}</del>{c.text.slice(w.end)}</>;
}

export function Result({ c }: { c: Checked }) {
  const { reading: r, fix } = c;
  const h = !fix && r.verdict === "fair" && r.area && r.topic ? halves(r.area.id, r.topic.id) : null;
  return (
    <article className={`result ${r.verdict}`}>
      <h3>{VERDICT[r.verdict]}</h3>
      <p className="quote"><Struck c={c} /></p>
      {fix && (
        <p className="honest-text">{fix.kept} {fix.odds} <strong>{fix.rest}</strong></p>
      )}
      <p className="why">{r.why}{TIP[r.rule] ? ` ${TIP[r.rule]}` : ""}{fix?.swapped ? ` I have no counts for the feeling it names, so this shows the topic that stands out most in studies of the ${fix.halves.area.label}.` : ""}</p>
      {h && <p className="why">For scale: {lower(bothHalves(h).odds)} {bothHalves(h).rest}</p>}
      {fix && (
        <>
          <Bars mention={fix.halves.mention} all={fix.halves.all} topic={fix.halves.topic.label} area={fix.halves.area.label} />
          <p className="why">
            {fix.halves.compare === "more" ? `So the area is a real clue: the topic comes up ${fix.halves.times} times as often. It is still a weak one.`
              : fix.halves.compare === "less" ? "So activity there points slightly away from the topic, not toward it."
              : fix.halves.compare === "few" ? "There are too few studies of that pair to compare the two shares."
              : "So activity there tells you almost nothing about the topic."}{" "}
            {fix.halves.both.toLocaleString("en-US")} of {fix.halves.area.lit.toLocaleString("en-US")} studies, counting a reported point within 8 mm. At 6 to 12 mm the share that never mention it runs from {fix.halves.range[0]}% to {fix.halves.range[1]}%.
          </p>
          <Copy text={fix.full} />
        </>
      )}
    </article>
  );
}
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

function Bars({ mention, all, topic, area }: { mention: string; all: string; topic: string; area: string }) {
  return (
    <dl className="bars">
      {[[`Studies reporting the ${area}`.replace("the Broca", "Broca").replace("the Wernicke", "Wernicke"), mention, "hot"], ["All studies", all, ""]].map(([k, v, c]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd><span className={`bar ${c}`} aria-hidden><i style={{ transform: `scaleX(${Number(v) / 100})` }} /></span><b>{v}%</b> mention {topic}</dd>
        </div>
      ))}
    </dl>
  );
}
