"use client";
import { useRef } from "react";

export function RunHere() {
  const at = useRef(0), loading = useRef(false);
  // Selects a sentence in the sample article, then runs the extension's own script, the way a click on its icon would.
  const run = () => {
    const all = document.querySelectorAll("[data-try]"), one = all[at.current++ % all.length], r = document.createRange();
    r.selectNodeContents(one);
    const s = getSelection();
    s?.removeAllRanges(); s?.addRange(r);
    // No smooth scroll: the note is placed from where the sentence is on screen, so the page must be still.
    scrollTo({ top: scrollY + one.getBoundingClientRect().top - innerHeight / 4, behavior: "instant" });
    // A second copy of the script would turn the first one off.
    if (loading.current || (window as Window & { __bta?: unknown }).__bta) return;
    loading.current = true;
    const js = document.createElement("script");
    js.src = "/extension-page.js"; js.onload = js.onerror = () => { loading.current = false; js.remove(); };
    document.body.append(js);
  };
  return <button type="button" className="btn big" onClick={run}>Try it on this page</button>;
}
