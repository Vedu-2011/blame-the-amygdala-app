"use client";
import { useRef, useState } from "react";
import { check, type Checked } from "@/lib/check";
import { Result } from "./Result";

const TRY = [
  ["A leap", "The amygdala lit up, so the voters were afraid of the candidate."],
  ["A nickname", "The brain’s reward center lit up when shoppers saw the sale sign."],
  ["A fair one", "When volunteers looked at fearful faces, their amygdala became more active."],
  ["No area named", "Brain scans show that people love their cars."],
];

export function Paste() {
  const [text, setText] = useState("");
  const [list, setList] = useState<Checked[] | null>(null);
  const [note, setNote] = useState("");
  const answer = useRef<HTMLDivElement>(null);
  const run = (t: string) => {
    if (!t.trim()) { setList(null); setNote("Paste a sentence first."); return; }
    const all = check(t), about = all.filter((c) => c.reading.verdict !== "not-this-kind");
    setNote(all.length > 1 ? `I read ${all.length} sentences. ${about.length ? `${about.length} ${about.length === 1 ? "is" : "are"} about a brain area.` : "None of them is this kind of claim."}` : "");
    setList(about.length ? about : all.slice(0, 1));
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() => answer.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" }));
  };
  return (
    <section id="yours" className="yours" aria-labelledby="yours-h">
      <h2 id="yours-h">Now fix one you’ve read</h2>
      <form onSubmit={(e) => { e.preventDefault(); run(text); }}>
        <label htmlFor="claim">Paste a sentence, or a whole paragraph, about the brain</label>
        <textarea id="claim" rows={4} maxLength={20000} value={text} onChange={(e) => setText(e.target.value)} placeholder="The amygdala lit up, so…" aria-describedby="private" />
        <div className="row">
          <button className="btn" type="submit">Check it</button>
          <p id="private" className="small">It’s read by plain rules on this device. What you paste never leaves your browser.</p>
        </div>
      </form>
      <div className="tries" role="group" aria-label="Try one of these">
        {TRY.map(([k, t]) => <button key={k} type="button" className="try" onClick={() => { setText(t); run(t); }}><b>{k}</b> <span>{t}</span></button>)}
      </div>
      <div ref={answer} className="results" aria-live="polite">
        {note && <p className="small">{note}</p>}
        {list?.map((c, i) => <Result key={`${i}-${c.text}`} c={c} />)}
      </div>
    </section>
  );
}
