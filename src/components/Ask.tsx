"use client";
import { useEffect, useId, useRef, useState } from "react";
import { feelings, QUICK, read, search, whyArea, whyTopic } from "@/lib/ask";
import { area, counts, topic } from "@/lib/counts";
import { headingFor, pairFor, type Lookup } from "@/lib/lookup";
import { cap, the } from "@/lib/words";
import { Counts, Quote } from "./Result";

type Kind = "area" | "topic";
const nameOf = (kind: Kind, id: string) => cap(kind === "area" ? area(id)!.label : topic(id)!.label);
const QUESTION = { area: "Which part of the brain?", topic: "Which feeling or ability?" };

/** One sentence: what was read in it, a question for each half that isn't plain, and only then the counts. */
export function Ask({ l, quote = true }: { l: Lookup; quote?: boolean }) {
  const [r] = useState(() => read(l.text));
  // undefined = not settled yet, null = the visitor said none of them fits.
  const [areaId, setArea] = useState<string | null | undefined>(r.sureArea ? r.area!.id : undefined);
  const [topicId, setTopic] = useState<string | null | undefined>(r.sureTopic ? r.topic!.id : undefined);
  const [change, setChange] = useState<Kind | null>(null);
  const head = useRef<HTMLHeadingElement>(null), moved = useRef(false);
  const ask: Kind | null = change ?? (areaId === undefined ? "area" : areaId && topicId === undefined ? "topic" : null);
  const pair = !ask && areaId ? pairFor(areaId, topicId ?? null) : null;
  const step = `${ask}/${areaId}/${topicId}`;
  // The button that was pressed is gone, so the keyboard goes to what came next.
  useEffect(() => { if (moved.current) { head.current?.focus({ preventScroll: true }); head.current?.scrollIntoView({ block: "nearest" }); } }, [step]);
  // Read aloud a moment after it changes: words that arrive together with their box are often skipped.
  const now = ask ? `${QUESTION[ask]} I’m asking before I show a number.` : pair ? headingFor(pair) : "Nothing to count here", [said, say] = useState("");
  useEffect(() => { const t = setTimeout(() => say(now), 150); return () => clearTimeout(t); }, [now]);
  const pick = (id: string | null) => { moved.current = true; (ask === "area" ? setArea : setTopic)(id); setChange(null); };
  const row = (kind: Kind, label: string, id: string | null | undefined) => (
    <div>
      <dt>{label}</dt>
      <dd>
        <b>{id ? nameOf(kind, id) : id === null ? "None I can count" : ask === kind ? "Not sure yet" : "Next"}</b>
        {id !== undefined && (change === kind
          ? <button type="button" className="change" onClick={() => { moved.current = true; setChange(null); }}>Keep it</button>
          : <button type="button" className="change" onClick={() => { moved.current = true; setChange(kind); }}>Change<span className="sr"> the {kind === "area" ? "part of the brain" : "feeling or ability"}</span></button>)}
      </dd>
    </div>
  );
  return (
    <article className="result">
      {quote && <Quote l={l} />}
      <dl className="read">
        {row("area", "Part of the brain", areaId)}
        {areaId !== null && row("topic", "Feeling or ability", topicId)}
      </dl>
      {ask && <Choose key={ask} kind={ask} order={ask === "area" ? r.areas : feelings(r.text, areaId ?? null)} why={change ? "" : ask === "area" ? whyArea(r) : whyTopic(r)} now={ask === "area" ? areaId : topicId} pick={pick} head={head} />}
      {!ask && areaId === null && (
        <>
          <h3 ref={head} tabIndex={-1}>Nothing to count here</h3>
          <p className="why">{l.gap && r.place ? l.gap : `I have counts for ${counts.areas.length} areas, and you didn’t find it among them. Look for the name of the area in the story, then paste that sentence.`}</p>
        </>
      )}
      {pair && topicId === null && <p className="why">I don’t have counts for that feeling or ability. Here is what studies with a result in or near {the(pair.area)} do mention.</p>}
      {pair && <Counts p={pair} head={head} />}
      <p className="sr" role="status">{said}</p>
    </article>
  );
}

/** The nearest few as buttons, everything there are counts for behind one more tap, and a plain way out. */
function Choose({ kind, order, why, now, pick, head }: { kind: Kind; order: string[]; why: string; now?: string | null; pick: (id: string | null) => void; head: React.Ref<HTMLHeadingElement> }) {
  const [all, setAll] = useState(false), [q, setQ] = useState(""), id = useId(), box = useRef<HTMLInputElement>(null);
  const things = kind === "area" ? "areas" : "feelings and abilities", list = all ? search(kind, q, order) : order.slice(0, QUICK);
  useEffect(() => { if (all) box.current?.focus({ preventScroll: true }); }, [all]);
  const button = (x: string) => {
    const full = kind === "area" && all ? area(x)!.names[0] : "", name = nameOf(kind, x);
    return <li key={x}><button type="button" className="choice" aria-current={x === now || undefined} onClick={() => pick(x)}>{name}{full && full.toLowerCase() !== name.toLowerCase() && <small> {full}</small>}</button></li>;
  };
  return (
    <div className="ask">
      <h3 ref={head} tabIndex={-1} id={`${id}h`}>{QUESTION[kind]}</h3>
      {why && <p className="why">{why}</p>}
      {all && (
        <div className="find">
          <label htmlFor={id}>Search the {order.length} {things} I have counts for</label>
          <input ref={box} id={id} type="search" autoComplete="off" spellCheck={false} {...{ writingsuggestions: "false" }} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      )}
      {list.length ? <ul className={all ? "choices all" : "choices"} aria-labelledby={`${id}h`}>{list.map(button)}</ul> : <p className="why">I don’t have counts for “{q.trim()}”.</p>}
      <div className="row">
        {/* "It's not here" only after the whole list was on show, so it can't be said of something there are counts for. */}
        {all ? <button type="button" className="btn quiet" onClick={() => pick(null)}>It’s not here</button> : <button type="button" className="btn quiet" onClick={() => setAll(true)}>None of these, show all {order.length}</button>}
      </div>
    </div>
  );
}
