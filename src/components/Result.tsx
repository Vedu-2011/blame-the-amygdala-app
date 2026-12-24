import { fairText, headingFor, type Lookup, type Pair } from "@/lib/lookup";
import { cap, compareLine, the } from "@/lib/words";
import type { Halves } from "@/lib/counts";
import type { P3 } from "@/lib/model";
import { Brain } from "./Brain";
import { Copy } from "./Copy";

/** The visitor's own sentence, with the words that were looked up underlined. */
export function Quote({ l }: { l: Lookup }) {
  let at = 0;
  const parts = l.words.flatMap((w, i) => { const p = [l.text.slice(at, w.start), <u key={i}>{l.text.slice(w.start, w.end)}</u>]; at = w.end; return p; });
  return <span className="quote">{parts}{l.text.slice(at)}</span>;
}

/** The counts for one area, with a topic when there is one. */
export function Counts({ p, head }: { p: Pair; head?: React.Ref<HTMLHeadingElement> }) {
  const h = p.halves, spots = p.top[0]?.area.centers as P3[] | undefined;
  return (
    <>
      <div className="answer">
        <h3 ref={head} tabIndex={-1}>{headingFor(p)}</h3>
        <p className="honest-text">{p.fair.lead} <strong>{p.fair.rest}</strong> {p.fair.end}</p>
        <Copy text={fairText(p)} />
        {spots && <Brain className="answer-brain" spots={spots} tag={cap(p.area)} label={`An average brain from the side, with ${the(p.area)} lit up`} />}
      </div>
      <div className="counts">
      <Bars top={p.top} area={p.area} mine={h?.topic.id} />
      {h && (
        <p className="why">
          {compareLine(h)}{" "}
          {h.both.toLocaleString("en-US")} of {h.area.lit.toLocaleString("en-US")} studies, counting a reported point within 8 mm. At 6 to 12 mm the share that never mention it runs from {h.range[0]}% to {h.range[1]}%.
        </p>
      )}
      </div>
    </>
  );
}

function Bars({ top, area, mine }: { top: Halves[]; area: string; mine?: string }) {
  return (
    <>
      <h4>What studies with a result in or near {the(area)} mention most</h4>
      <dl className="bars">
        {top.map((x) => (
          <div key={x.topic.id}>
            <dt>{x.topic.label}</dt>
            <dd><span className={x.topic.id === mine ? "bar hot" : "bar"} aria-hidden><i style={{ transform: `scaleX(${Number(x.mention) / 100})` }} /><s style={{ left: `${x.all}%` }} /></span><b>{x.mention}%</b> <span>all studies {x.all}%</span></dd>
          </div>
        ))}
      </dl>
      <p className="why">The blue mark is the share of all studies. One study can mention several topics.</p>
    </>
  );
}
