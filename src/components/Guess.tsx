"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { counts } from "@/lib/counts";
import { guessTopic, TOPIC, type Model, type P3 } from "@/lib/model";
import { Brain } from "./Brain";

type Study = { id: string | number; title: string; link: string; topic: string; points: P3[] };
type Pack = { labels: string[]; right: number; studies: Study[] };

/** Named areas with a reported point within 8 mm, most specific ones only. */
const JOINED = new Set(["insula", "acc", "striatum"]);
const near = (points: P3[]) => counts.areas.filter((a) => !JOINED.has(a.id)
  && a.centers.some(([x, y, z]) => points.some(([p, q, r]) => (p - x) ** 2 + (q - y) ** 2 + (r - z) ** 2 <= 64))).map((a) => a.label);

export function Guess() {
  const [data, setData] = useState<{ model: Model; pack: Pack } | null>(null);
  const [broken, setBroken] = useState(false);
  const [n, setN] = useState(0);
  const [mine, setMine] = useState<string | null>(null);
  const [tally, setTally] = useState({ you: 0, model: 0, seen: 0 });
  const answer = useRef<HTMLHeadingElement>(null), ask = useRef<HTMLHeadingElement>(null);

  // The front page plays the first study, so its link starts at the second.
  useEffect(() => { if (location.hash === "#next") setN(1); }, []);
  useEffect(() => {
    const get = (f: string) => fetch(f).then((r) => (r.ok ? r.json() : Promise.reject(new Error(f))));
    Promise.all([get("/data/model.json"), get("/data/studies.json")]).then(([model, pack]) => setData({ model, pack })).catch(() => setBroken(true));
  }, []);

  const study = data?.pack.studies[n % data.pack.studies.length];
  const model = useMemo(() => (data && study ? guessTopic(data.model, study.points) : null), [data, study]);
  const areas = useMemo(() => (study ? near(study.points) : []), [study]);

  const pick = (t: string) => {
    if (!study || !model || mine) return;
    setMine(t);
    setTally((s) => ({ you: s.you + +(t === study.topic), model: s.model + +(model.topic === study.topic), seen: s.seen + 1 }));
    requestAnimationFrame(() => answer.current?.focus());
  };
  const next = () => { setMine(null); setN((v) => v + 1); requestAnimationFrame(() => ask.current?.focus()); };

  return (
    <section className="game" aria-label="Guess the study">
      <Brain first view="top" className="game-brain" spots={study?.points} glow={0} label={study ? `An average brain seen from above, with ${study.points.length === 1 ? "the 1 point" : `the ${study.points.length} points`} one real study reported` : "An average brain seen from above"} />
      <div className="game-words">
        {!mine || !study || !model ? (
          <>
            <h1 ref={ask} tabIndex={-1}>What was this study about?</h1>
            {broken ? <p>The studies didn’t load. Refresh the page to try again.</p> : (
              <>
                <p>{study ? `One real study reported ${study.points.length === 1 ? "this 1 point" : `these ${study.points.length} points`}.` : "Loading a study."}</p>
                <div className="picks" role="group" aria-label="Pick a topic">
                  {(data?.pack.labels ?? Object.keys(TOPIC)).map((t) => <button key={t} type="button" disabled={!study} onClick={() => pick(t)}>{TOPIC[t] ?? t}</button>)}
                </div>
              </>
            )}
          </>
        ) : (
          <>
            <h1 ref={answer} tabIndex={-1}>{TOPIC[study.topic]}</h1>
            <p className="verdicts">
              You said {TOPIC[mine].toLowerCase()}. {mine === model.topic ? `So did the model. ${mine === study.topic ? "Both right." : "Both wrong."}`
                : `The model said ${TOPIC[model.topic].toLowerCase()}. ${mine === study.topic ? "You were right." : model.topic === study.topic ? "The model was right." : "Both wrong."}`}
            </p>
            <p className="paper"><a href={study.link}>{study.title}</a></p>
            <p className="small">Each topic has a word list. {TOPIC[study.topic]} is the only one of the eight with words on its list in this title or abstract. Names of brain places don’t count.</p>
            <ol className="chances" aria-label="How sure the model was">
              {model.ranked.filter((r, i) => i < 3 || r.topic === study.topic).slice(0, 4).map((r) => (
                <li key={r.topic} className={r.topic === study.topic ? "is-true" : ""}>
                  <span>{TOPIC[r.topic]}</span><i aria-hidden><b style={{ transform: `scaleX(${r.chance})` }} /></i><span>{Math.round(r.chance * 100)}%</span>
                </li>
              ))}
            </ol>
            {areas.length > 0 && <p className="small">Named areas nearby: {areas.slice(0, 6).join(", ")}{areas.length > 6 ? `, and ${areas.length - 6} more` : ""}.</p>}
            <div className="row">
              <button type="button" className="btn" onClick={next}>Next study</button>
              <p className="small">You {tally.you}, model {tally.model}, out of {tally.seen}. Nothing is saved.</p>
            </div>
            <p className="small">The model has never seen these studies. It gets {data!.pack.right} of the {data!.pack.studies.length} here right. <Link href="/method/#model">See how it does</Link>.</p>
          </>
        )}
      </div>
    </section>
  );
}
