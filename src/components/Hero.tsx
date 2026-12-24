"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { bothHalves } from "@/lib/words";
import { halves } from "@/lib/counts";
import { Brain } from "./Brain";
import { Copy } from "./Copy";

const h = halves("insula", "love")!;
const NONE: [number, number, number][] = [];

export function Hero() {
  const [looked, setLooked] = useState(false);
  const done = useRef<HTMLParagraphElement>(null);
  const button = useRef<HTMLButtonElement & { early?: boolean }>(null);
  const spots = useMemo(() => (looked ? (h.area.centers as [number, number, number][]) : NONE), [looked]);
  const { odds, rest } = bothHalves(h);
  const kept = "The scan showed activation in the insular cortex.";

  useEffect(() => { if (button.current?.early) setLooked(true); }, []);
  // Not when someone is already typing in the box below: a remembered tap can land late.
  useEffect(() => { if (looked && document.activeElement === document.body) done.current?.focus({ preventScroll: true }); }, [looked]);

  return (
    <section className={looked ? "hero is-looked" : "hero"} aria-label="A famous claim, looked up">
      <div className="w">
        <h1>
          <span className="keep">“activation in the insular cortex …</span>{" "}
          <span className="weak">they loved their iPhones.”</span>
          {/* The same words again, see-through, so the pencil line sits on top of the letters. */}
          <span className="over" aria-hidden="true">“activation in the insular cortex … <span className="line-out">they loved their iPhones.”</span></span>
        </h1>
      <div className="hero-words">
        {!looked ? (
          <>
            <p className="what">For anyone who reads brain news: look up a claim about a brain area, and see how often scan studies with a result there mention that feeling.</p>
            <button ref={button} type="button" className="btn big" onClick={() => setLooked(true)}>Look up this claim</button>
            {/* On a slow line the button shows before the page's code has loaded. A tap in that gap, on it or on the brain, is kept on the button, not lost. */}
            <script dangerouslySetInnerHTML={{ __html: "(function(b){b.closest('.hero').addEventListener('click',function(e){if(e.target.closest('.hero-brain')||b.contains(e.target))b.early=true})})(document.currentScript.previousElementSibling)" }} />
          <p className="small source">The claim: Martin Lindstrom, The New York Times, 2011. Shortened; the full passage is below.</p>
          </>
        ) : (
          <div className="honest">
            <p ref={done} tabIndex={-1} className="honest-text">
              <span className="line">{kept} </span>
              <span className="line">{odds} </span>
              <span className="line"><strong>{rest}</strong></span>
            </p>
            <p className="small">The claim: Martin Lindstrom, The New York Times, 2011. Shortened; the full passage is below.</p>
            <div className="row">
              <Copy text={`${kept} ${odds} ${rest}`} />
              <a className="btn quiet" href="#yours">Look up your own</a>
            </div>
          </div>
        )}
      </div>
      <Brain first className="hero-brain" onTap={looked ? undefined : () => setLooked(true)} spots={spots} tag="Insula" label={looked ? "An average brain from the side, with the insula lit up on both sides" : "An average brain from the side"} />
      </div>
    </section>
  );
}
