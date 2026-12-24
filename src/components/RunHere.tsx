"use client";
import { useRef } from "react";

export function RunHere() {
  const at = useRef(0);
  // Selects a sentence in the sample article, then runs the extension's own script, the way a click on its icon would.
  const run = () => {
    const all = document.querySelectorAll("[data-try]"), one = all[at.current++ % all.length], r = document.createRange();
    r.selectNodeContents(one);
    const s = getSelection();
    s?.removeAllRanges(); s?.addRange(r);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollTo({ top: scrollY + one.getBoundingClientRect().top - innerHeight / 4, behavior: calm ? "auto" : "smooth" });
    if ((window as Window & { __bta?: unknown }).__bta) return;
    const js = document.createElement("script");
    js.src = "/extension-page.js"; js.onload = () => js.remove();
    document.body.append(js);
  };
  return <button type="button" className="btn big" onClick={run}>Try it on this page</button>;
}
