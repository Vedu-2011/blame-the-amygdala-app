"use client";
import { useEffect, useRef, useState } from "react";
import { lookup, type Lookup } from "@/lib/lookup";
import { LIMIT, ready } from "@/lib/article";
import { ARTICLE } from "@/lib/sample";
import { Ask } from "./Ask";
import { Found } from "./Found";

/** What the button says, the sentence, and what gets pasted when that is more than the sentence shown. */
const TRY: [string, string, string?][] = [
  ["A feeling", "The amygdala lit up, so the voters were afraid of the candidate."],
  ["A nickname", "The brain’s reward center lit up when shoppers saw the sale sign."],
  ["Two areas", "The insula and the amygdala lit up, so the diners were disgusted."],
  ["No area named", "Brain scans show that people love their cars."],
  ["An article", "A made-up news story, a few paragraphs long.", ARTICLE],
];

/** The words a lookup would pick up, marked in the samples. */
const KEY = /(amygdala|insula|afraid|disgusted|reward center|love)/;
type Early = HTMLElement & { ready?: boolean; early?: string };
/** On a slow line the box and buttons show before the page's code has loaded. A press in that gap is kept here, not lost. */
const KEEP = `(function(s){s.addEventListener("submit",function(e){if(!s.ready){e.preventDefault();s.early=s.querySelector("textarea").value}});s.addEventListener("click",function(e){var b=!s.ready&&e.target.closest(".try");if(b)s.querySelector("textarea").value=s.early=b.dataset.text||b.querySelector("span").textContent})})(document.currentScript.parentElement)`;

export function Paste() {
  const [text, setText] = useState("");
  const [list, setList] = useState<Lookup[] | null>(null);
  const [note, setNote] = useState("");
  const [empty, setEmpty] = useState(false);
  const [turn, setTurn] = useState(0);
  const answer = useRef<HTMLDivElement>(null), all = useRef<Early>(null), box = useRef<HTMLTextAreaElement>(null);
  const run = (t: string, stay = false) => {
    if (!t.trim()) { setList(null); setNote(""); setEmpty(true); return; }
    setEmpty(false);
    const { text: whole, cut: long } = ready(t), read = lookup(whole), about = read.filter((l) => l.pairs.length);
    const cut = long ? ` I read the first ${LIMIT.toLocaleString("en-US")} characters.` : "";
    setTurn((n) => n + 1);
    setNote(read.length < 2 ? cut.trim() : about.length > 1 ? `I can look up ${about.length} of ${read.length} sentences.${cut}`
      : `I read ${read.length} sentences. ${about.length ? "One names a brain area I can count." : "None of them names a brain area I can count."}${cut}`);
    setList(about.length ? about : read.slice(0, 1));
    if (stay) return;
    requestAnimationFrame(() => answer.current?.scrollIntoView({ block: "start" }));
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
      <div className="w">
      <div className="yours-words">
        <h2 id="yours-h">Now look up one you’ve read</h2>
        <p id="private">It looks for the area and the feeling, asks if it isn’t sure, then counts studies. It doesn’t judge your sentence. What you paste never leaves your browser.</p>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); run(text); }}>
        <label htmlFor="claim">Paste a sentence, or a whole article, about the brain</label>
        {/* Off, so the browser keeps no copy for a reload and sends nothing to an online spell checker. */}
        <textarea ref={box} id="claim" rows={4} autoComplete="off" spellCheck={false} {...{ writingsuggestions: "false" }} value={text} onChange={(e) => setText(e.target.value)} placeholder="The amygdala lit up, so…" aria-describedby="private" />
        <div className="row"><button className="btn big" type="submit">Look it up</button><p aria-live="polite">{empty && "Paste a sentence first."}</p></div>
      </form>
      <div className="tries" role="group" aria-labelledby="tries-h">
        <h3 id="tries-h">Or tap one of these</h3>
        {TRY.map(([k, t, all = t]) => <button key={k} type="button" className="try" data-text={all === t ? undefined : all} onClick={() => { setText(all); run(all); }}><b>{k}</b> <span>{t.split(KEY).map((w, i) => (i % 2 ? <mark key={i}>{w}</mark> : w))}</span></button>)}
      </div>
      <div ref={answer} className={list || note ? "results card" : "results"}>
        {/* Only the short line is read aloud for an article, not every sentence in the list. */}
        <div className="answers">
          <div aria-live="polite">{note && (many ? <h3 className="found-h">{note}</h3> : <p className="small">{note}</p>)}</div>
          {!many && list?.map((l) => <Ask key={`${turn}-${l.start}`} l={l} />)}
        </div>
        {many && <Found key={turn} list={list!} />}
      </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: KEEP }} />
    </section>
  );
}
