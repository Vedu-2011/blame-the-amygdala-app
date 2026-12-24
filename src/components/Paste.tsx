"use client";
import { useEffect, useRef, useState } from "react";
import { lookup, type Lookup } from "@/lib/lookup";
import { ARTICLE } from "@/lib/sample";
import { Found } from "./Found";
import { Result } from "./Result";

/** What the button says, the sentence, and what gets pasted when that is more than the sentence shown. */
const TRY: [string, string, string?][] = [
  ["A feeling", "The amygdala lit up, so the voters were afraid of the candidate."],
  ["A nickname", "The brain’s reward center lit up when shoppers saw the sale sign."],
  ["Two areas", "The insula and the amygdala lit up, so the diners were disgusted."],
  ["No area named", "Brain scans show that people love their cars."],
  ["An article", "A made-up news story, a few paragraphs long.", ARTICLE],
];

const LIMIT = 20000;
/** Text copied from a PDF breaks lines in the middle of a sentence. */
const unwrap = (t: string) => t.replace(/([^\s.!?:])[ \t]*\r?\n(?=[ \t]*[a-z])/g, "$1 ");
type Early = HTMLElement & { ready?: boolean; early?: string };
/** On a slow line the box and buttons show before the page's code has loaded. A press in that gap is kept here, not lost. */
const KEEP = `(function(s){s.addEventListener("submit",function(e){if(!s.ready){e.preventDefault();s.early=s.querySelector("textarea").value}});s.addEventListener("click",function(e){var b=!s.ready&&e.target.closest(".try");if(b)s.querySelector("textarea").value=s.early=b.dataset.text||b.querySelector("span").textContent})})(document.currentScript.parentElement)`;

export function Paste() {
  const [text, setText] = useState("");
  const [list, setList] = useState<Lookup[] | null>(null);
  const [note, setNote] = useState("");
  const [turn, setTurn] = useState(0);
  const answer = useRef<HTMLDivElement>(null), all = useRef<Early>(null), box = useRef<HTMLTextAreaElement>(null);
  const run = (t: string, stay = false) => {
    if (!t.trim()) { setList(null); setNote("Paste a sentence first."); return; }
    const read = lookup(unwrap(t).slice(0, LIMIT)), about = read.filter((l) => l.pairs.length);
    const cut = t.length > LIMIT ? ` I read the first ${LIMIT.toLocaleString("en-US")} characters.` : "";
    setTurn((n) => n + 1);
    setNote(read.length < 2 ? cut.trim() : about.length > 1 ? `I can look up ${about.length} of ${read.length} sentences.${cut}`
      : `I read ${read.length} sentences. ${about.length ? "One names a brain area I can count." : "None of them names a brain area I can count."}${cut}`);
    setList(about.length ? about : read.slice(0, 1));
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
  const many = (list?.length ?? 0) > 1;
  return (
    <section ref={all} id="yours" className="yours" aria-labelledby="yours-h">
      <h2 id="yours-h">Now look up one you’ve read</h2>
      <form onSubmit={(e) => { e.preventDefault(); run(text); }}>
        <label htmlFor="claim">Paste a sentence, or a whole article, about the brain</label>
        <textarea ref={box} id="claim" rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="The amygdala lit up, so…" aria-describedby="private" />
        <div className="row">
          <button className="btn" type="submit">Look it up</button>
          <p id="private" className="small">It looks for the area and the feeling, then counts studies. It doesn’t judge your sentence. What you paste never leaves your browser.</p>
        </div>
      </form>
      <div className="tries" role="group" aria-label="Try one of these">
        {TRY.map(([k, t, all = t]) => <button key={k} type="button" className="try" data-text={all === t ? undefined : all} onClick={() => { setText(all); run(all); }}><b>{k}</b> <span>{t}</span></button>)}
      </div>
      <div ref={answer} className="results">
        {/* Only the short line is read aloud for an article, not every sentence in the list. */}
        <div className="answers" aria-live="polite">
          {note && (many ? <h3 className="found-h">{note}</h3> : <p className="small">{note}</p>)}
          {!many && list?.map((l) => <Result key={`${turn}-${l.start}`} l={l} />)}
        </div>
        {many && <Found key={turn} list={list!} />}
      </div>
      <script dangerouslySetInnerHTML={{ __html: KEEP }} />
    </section>
  );
}
