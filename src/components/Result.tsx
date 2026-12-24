import { fairText, foundLine, headingFor, type Lookup, type Pair } from "@/lib/lookup";
import { compareLine, the } from "@/lib/words";
import type { Halves } from "@/lib/counts";
import { Copy } from "./Copy";

/** The visitor's own sentence, with the words that were looked up underlined. */
function Quote({ l }: { l: Lookup }) {
  let at = 0;
  const parts = l.words.flatMap((w, i) => { const p = [l.text.slice(at, w.start), <u key={i}>{l.text.slice(w.start, w.end)}</u>]; at = w.end; return p; });
  return <p className="quote">{parts}{l.text.slice(at)}</p>;
}

export function Result({ l }: { l: Lookup }) {
  if (l.gap) return (
    <article className="result">
      <h3>{l.near ? "No count for that exact place" : "Nothing to count here"}</h3>
      <Quote l={l} />
      <p className="why">{l.gap}</p>
    </article>
  );
  return (
    <>
      {l.pairs.map((p, i) => <One key={`${p.area}-${p.topicWord}`} l={l} p={p} first={i === 0} list={l.pairs.findIndex((x) => x.area === p.area) === i} />)}
      {l.more > 0 && <p className="why">This sentence names {l.more} more {l.more === 1 ? "pair" : "pairs"} of area and topic. Paste a shorter piece to look {l.more === 1 ? "it" : "them"} up.</p>}
    </>
  );
}

function One({ l, p, first, list }: { l: Lookup; p: Pair; first: boolean; list: boolean }) {
  const h = p.halves;
  return (
    <article className="result">
      <h3>{headingFor(p)}</h3>
      {first && <Quote l={l} />}
      {first && l.unsure && <p className="why"><strong>{l.unsure}</strong></p>}
      <p className="why">{foundLine(p)}</p>
      <p className="honest-text">{p.fair.lead} <strong>{p.fair.rest}</strong> {p.fair.end}</p>
      <Copy text={fairText(p)} />
      {list && <Bars top={p.top} area={p.area} mine={h?.topic.id} />}
      {h && (
        <p className="why">
          {compareLine(h)}{" "}
          {h.both.toLocaleString("en-US")} of {h.area.lit.toLocaleString("en-US")} studies, counting a reported point within 8 mm. At 6 to 12 mm the share that never mention it runs from {h.range[0]}% to {h.range[1]}%.
        </p>
      )}
    </article>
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
            <dd><span className={x.topic.id === mine ? "bar hot" : "bar"} aria-hidden><i style={{ transform: `scaleX(${Number(x.mention) / 100})` }} /></span><b>{x.mention}%</b> <span>all studies {x.all}%</span></dd>
          </div>
        ))}
      </dl>
      <p className="why">One study can mention several.</p>
    </>
  );
}
