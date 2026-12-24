"use client";
import { useState } from "react";
import { cap } from "@/lib/words";
import type { Lookup } from "@/lib/lookup";
import { Quote, Result } from "./Result";

/** An article's sentences that name a counted area, in order. A tap opens the same result a single sentence gets. */
export function Found({ list }: { list: Lookup[] }) {
  return (
    <>
      <p className="why found-why">They’re in the order you pasted them. Tap one to see its counts. This list is what I can look up. It doesn’t say which sentences are wrong.</p>
      <ol className="found">{list.map((l) => <Item key={l.start} l={l} />)}</ol>
    </>
  );
}

function Item({ l }: { l: Lookup }) {
  const [open, setOpen] = useState(false), id = `s${l.start}`;
  return (
    <li>
      <button type="button" className="pick" aria-expanded={open} aria-controls={open ? id : undefined} onClick={() => setOpen(!open)}>
        <b>{cap(l.pairs[0].areaWord.replace(/^brain[’']s\s+/i, ""))}</b> <Quote l={l} />
      </button>
      {open && <div id={id} className="results"><Result l={l} quote={false} /></div>}
    </li>
  );
}
