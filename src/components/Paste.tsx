"use client";
import { useEffect, useRef, useState } from "react";
import { lookup, type Lookup } from "@/lib/lookup";
import { Result } from "./Result";

const TRY = [
  ["A feeling", "The amygdala lit up, so the voters were afraid of the candidate."],
  ["A nickname", "The brain’s reward center lit up when shoppers saw the sale sign."],
  ["Two areas", "The insula and the amygdala lit up, so the diners were disgusted."],
  ["No area named", "Brain scans show that people love their cars."],
];

const SHOW = 8;
type Early = HTMLElement & { ready?: boolean; early?: string };
/** On a slow line the box and buttons show before the page's code has loaded. A press in that gap is kept here, not lost. */
const KEEP = `(function(s){s.addEventListener("submit",function(e){if(!s.ready){e.preventDefault();s.early=s.querySelector("textarea").value}});s.addEventListener("click",function(e){var b=!s.ready&&e.target.closest(".try");if(b)s.querySelector("textarea").value=s.early=b.querySelector("span").textContent})})(document.currentScript.parentElement)`;

export function Paste() {
  const [text, setText] = useState("");
  const [list, setList] = useState<Lookup[] | null>(null);
  const [note, setNote] = useState("");
  const answer = useRef<HTMLDivElement>(null), all = useRef<Early>(null), box = useRef<HTMLTextAreaElement>(null);
  const run = (t: string, stay = false) => {
    if (!t.trim()) { setList(null); setNote("Paste a sentence first."); return; }
    const read = lookup(t), about = read.filter((l) => l.pairs.length);
    setNote(read.length > 1 ? `I read ${read.length} sentences. ${about.length ? `${about.length} ${about.length === 1 ? "names" : "name"} a brain area I can count.${about.length > SHOW ? ` These are the first ${SHOW}.` : ""}` : "None of them names a brain area I can count."}` : "");
    setList(about.length ? about.slice(0, SHOW) : read.slice(0, 1));
    if (stay) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() => answer.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" }));
  };
  useEffect(() => {
    const s = all.current!, typed = box.current!.value;
    s.ready = true;
    if (typed) setText(typed);
    // Still typing after the press: answer what was pressed, but keep the newer words and don't move the page.
    if (s.early !== undefined) run(s.early, typed !== s.early);
  }, []);
  return (
    <section ref={all} id="yours" className="yours" aria-labelledby="yours-h">
      <h2 id="yours-h">Now look up one you’ve read</h2>
      <form onSubmit={(e) => { e.preventDefault(); run(text); }}>
        <label htmlFor="claim">Paste a sentence, or a whole paragraph, about the brain</label>
        <textarea ref={box} id="claim" rows={4} maxLength={20000} value={text} onChange={(e) => setText(e.target.value)} placeholder="The amygdala lit up, so…" aria-describedby="private" />
        <div className="row">
          <button className="btn" type="submit">Look it up</button>
          <p id="private" className="small">It looks for the area and the feeling, then counts studies. It doesn’t judge your sentence. What you paste never leaves your browser.</p>
        </div>
      </form>
      <div className="tries" role="group" aria-label="Try one of these">
        {TRY.map(([k, t]) => <button key={k} type="button" className="try" onClick={() => { setText(t); run(t); }}><b>{k}</b> <span>{t}</span></button>)}
      </div>
      <div ref={answer} className="results" aria-live="polite">
        {note && <p className="small">{note}</p>}
        {list?.map((l, i) => <Result key={`${i}-${l.text}`} l={l} />)}
      </div>
      <script dangerouslySetInnerHTML={{ __html: KEEP }} />
    </section>
  );
}
