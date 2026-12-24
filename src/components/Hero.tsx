"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { bothHalves } from "@/lib/words";
import { counts, halves } from "@/lib/counts";
import { Brain } from "./Brain";
import { Copy } from "./Copy";

const h = halves("insula", "love")!;
const NONE: [number, number, number][] = [];

export function Hero() {
  const [fixed, setFixed] = useState(false);
  const done = useRef<HTMLParagraphElement>(null);
  const button = useRef<HTMLButtonElement & { early?: boolean }>(null);
  const spots = useMemo(() => (fixed ? (h.area.centers as [number, number, number][]) : NONE), [fixed]);
  const { odds, rest } = bothHalves(h);
  const kept = "The scan showed activation in the insular cortex.";

  useEffect(() => { if (button.current?.early) setFixed(true); }, []);
  // Not when someone is already typing in the box below: a remembered tap can land late.
  useEffect(() => { if (fixed && document.activeElement === document.body) done.current?.focus({ preventScroll: true }); }, [fixed]);

  return (
    <section className={fixed ? "hero is-fixed" : "hero"} aria-label="A famous claim, fixed">
      <div className="hero-words">
        <h1>
          <span className="keep">“activation in the insular cortex …</span>{" "}
          <span className="weak">they loved their iPhones.”</span>
          {/* The same words again, see-through, so the pencil line sits on top of the letters. */}
          <span className="over" aria-hidden="true">“activation in the insular cortex … <span className="line-out">they loved their iPhones.”</span></span>
        </h1>
        {!fixed ? (
          <>
            <p className="what">For anyone who reads brain news: look up a claim and see what {counts.studies.toLocaleString("en-US")} brain-scan studies really mention.</p>
            <button ref={button} type="button" className="btn big" onClick={() => setFixed(true)}>Fix this claim</button>
            {/* On a slow line the button shows before the page's code has loaded. A tap in that gap is kept on the button, not lost. */}
            <script dangerouslySetInnerHTML={{ __html: "document.currentScript.previousElementSibling.addEventListener('click',function(){this.early=true})" }} />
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
      <Brain className="hero-brain" spots={spots} label={fixed ? "A brain drawn from real study points, with the insula lit up on both sides" : "A brain drawn from real study points"} />
    </section>
  );
}
