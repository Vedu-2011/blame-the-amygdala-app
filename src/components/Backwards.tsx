"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { TOPIC } from "@/lib/model";

/** The game's first study, played right here. The game itself then starts from the second one. */
export function Backwards({ points, topic, title, link, picks }: { points: number; topic: string; title: string; link: string; picks: string[] }) {
  const [mine, setMine] = useState<string | null>(null), done = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (mine) done.current?.focus({ preventScroll: true }); }, [mine]);
  return (
    <div className="last-words">
      <h2>Now read a scan backwards yourself</h2>
      <p>That’s what the iPhone claim did: it went from bright spots to a feeling. One real study reported these {points} points. What was it about?</p>
      {!mine ? (
        <div className="picks" role="group" aria-label="Pick a topic">{picks.map((t) => <button key={t} type="button" onClick={() => setMine(t)}>{TOPIC[t]}</button>)}</div>
      ) : (
        <div className="reveal-answer">
          <p ref={done} tabIndex={-1} className="verdicts">{mine === topic ? `Yes, ${TOPIC[topic].toLowerCase()}.` : `You said ${TOPIC[mine].toLowerCase()}. It was ${TOPIC[topic].toLowerCase()}.`}</p>
          <p><a href={link}>{title}</a></p>
          <Link className="btn big" href="/guess/#next">Guess more, against the trained model</Link>
        </div>
      )}
    </div>
  );
}
