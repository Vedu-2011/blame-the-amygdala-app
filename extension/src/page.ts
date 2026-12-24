import { fairText, foundLine, headingFor, lookup, type Pair } from "../../src/lib/lookup";
import { compareLine } from "../../src/lib/words";

/** Click the icon, select a sentence, and a note shows what studies of that brain area mention. It marks nothing by itself. Click again to clear. */
const ID = "blame-the-amygdala";
type W = Window & { __bta?: { clear(): void } };
const w = window as W;

const CSS = `
:host{all:initial}
*{box-sizing:border-box}
.bar{position:fixed;right:16px;bottom:16px;display:flex;gap:10px;align-items:center;max-width:calc(100vw - 32px);background:#2a0713;color:#ffe1db;border-radius:12px;padding:8px 8px 8px 16px;font:600 15px/1.35 system-ui,sans-serif;box-shadow:0 10px 34px rgb(42 7 19/.34)}
button{border:0;border-radius:8px;background:#1530c9;color:#fff;font:700 14px/1.2 system-ui,sans-serif;padding:11px 13px;min-height:40px;cursor:pointer}
button.quiet{background:#ffe1db;color:#2a0713}
button:focus-visible,.note:focus-visible{outline:3px solid #ffd640;outline-offset:2px}
.note{position:absolute;max-height:min(440px,70vh);overflow:auto;background:#ffc4bc;color:#2a0713;border-radius:10px;padding:14px 16px 12px;font:400 15px/1.45 Georgia,serif;box-shadow:0 10px 30px rgb(42 7 19/.24)}
.note h2{margin:0 0 6px;font:800 19px/1.1 system-ui,sans-serif;letter-spacing:-.02em;color:#1530c9}
.note p{margin:0 0 8px}.note strong{background:linear-gradient(transparent 60%,#ffd640 60%)}
.note .why{font-size:13.5px;color:#6b2a38}
.note .row{display:flex;gap:8px;flex-wrap:wrap}
.note .row+h2{margin-top:18px}`;

const MOST = 4, LONGEST = 20000;
const el = (tag: string, cls = "", text = "") => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

function run() {
  const host = document.createElement("div");
  host.id = ID;
  host.style.cssText = "position:absolute;top:0;left:0;width:0;height:0;z-index:2147483646";
  const root = host.attachShadow({ mode: "open" });
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(CSS);
  root.adoptedStyleSheets = [sheet];
  document.documentElement.append(host);

  const bar = el("div", "bar"), say = el("span", "", "Select a sentence about the brain"), stop = el("button", "quiet", "Clear");
  bar.setAttribute("role", "status");
  bar.append(say, stop); root.append(bar);

  let note: HTMLElement | null = null, range: Range | null = null, last = "", timer = 0, held = false;

  function block(p: Pair) {
    const text = el("p"), row = el("div", "row"), copy = el("button", "", "Copy");
    text.append(`${p.fair.lead} `, el("strong", "", p.fair.rest), ` ${p.fair.end}`);
    copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(fairText(p)); copy.textContent = "Copied"; }
      catch { const s = getSelection(), r = document.createRange(); r.selectNodeContents(text); s?.removeAllRanges(); s?.addRange(r); copy.textContent = "Selected, now copy"; }
    });
    row.append(copy);
    return [el("h2", "", headingFor(p)), text, el("p", "why", [foundLine(p), p.halves && compareLine(p.halves)].filter(Boolean).join(" ")), row];
  }

  /** Beside the paragraph when there is room, so it covers none of it. Else under the selection, or above it when there is no room below. */
  function place() {
    if (!note || !range) return;
    const r = range.getBoundingClientRect(), vw = document.documentElement.clientWidth, width = Math.min(420, vw - 24);
    note.style.width = `${width}px`;
    note.style.left = `${scrollX + Math.max(12, Math.min(r.left, vw - width - 12))}px`;
    const tall = note.offsetHeight, from = range.startContainer;
    const box = (from instanceof Element ? from : from.parentElement)?.closest("p,li,blockquote,h1,h2,h3,h4,td,div")?.getBoundingClientRect();
    if (box && box.right >= r.right - 1 && vw - box.right >= width + 28) {
      note.style.left = `${scrollX + box.right + 16}px`;
      note.style.top = `${scrollY + Math.max(12, Math.min(r.top, innerHeight - 76 - tall))}px`;
      return;
    }
    const below = innerHeight - 76 - r.bottom;
    note.style.top = `${scrollY + (below < tall && r.top > tall + 16 ? r.top - tall - 8 : r.bottom + 8)}px`;
  }

  function hide() { note?.remove(); note = null; range = null; }

  function look() {
    const s = getSelection();
    // Text selected inside the note itself is not looked up.
    const inside = (root as ShadowRoot & { getSelection?(): Selection | null }).getSelection?.();
    if (inside && !inside.isCollapsed && root.contains(inside.anchorNode)) return;
    // An empty selection leaves the note open, so a click on Copy doesn't close it.
    if (!s || s.isCollapsed || !s.rangeCount) { if (!note) last = ""; return; }
    // Line breaks stay, so a heading is not read as part of the sentence under it.
    const text = s.toString().replace(/[^\S\n]+/g, " ").trim();
    if (!text || text === last) return;
    last = text; hide();
    const all = lookup(text), pairs = all.flatMap((l) => l.pairs);
    range = s.getRangeAt(0).cloneRange();
    note = el("section", "note");
    note.setAttribute("aria-label", "What the studies mention");
    note.tabIndex = 0;
    if (pairs.length) for (const p of pairs.slice(0, MOST)) {
      // Said once, above the first of the answers it is about.
      const unsure = all.find((l) => l.pairs[0] === p)?.unsure;
      if (unsure) note.append(el("p", "", unsure));
      note.append(...block(p));
    }
    else note.append(el("h2", "", "Nothing to count here"), el("p", "", all.length > 1 ? "None of these sentences names a brain area I can count." : all[0]?.gap ?? ""), el("div", "row"));
    if (pairs.length > MOST || all.some((l) => l.more)) note.append(el("p", "why", "There is more in this selection. Select a shorter piece to see it."));
    if (text.length > LONGEST) note.append(el("p", "why", "This selection is very long, so I read only the first part."));
    const close = el("button", "quiet", "Hide");
    // The selection goes too: dragging over text that is still selected would move it, not select it again.
    close.addEventListener("click", () => { hide(); getSelection()?.removeAllRanges(); });
    [...note.querySelectorAll(".row")].pop()!.append(close);
    root.append(note);
    say.textContent = "Select another sentence";
    place();
  }

  const soon = () => {
    clearTimeout(timer);
    // A new drag starts by emptying the selection. After Hide, the same sentence can then be looked up again.
    if (!note && getSelection()?.isCollapsed) last = "";
    if (!held) timer = window.setTimeout(look, 300);
  };
  const down = () => { held = true; }, up = () => { held = false; soon(); };
  const on: [EventTarget, string, () => void][] = [[document, "selectionchange", soon], [window, "pointerdown", down], [window, "pointerup", up], [window, "pointercancel", up], [window, "resize", place]];
  for (const [t, k, f] of on) t.addEventListener(k, f, true);
  const clear = () => {
    clearTimeout(timer); host.remove();
    for (const [t, k, f] of on) t.removeEventListener(k, f, true);
    delete w.__bta;
  };
  stop.addEventListener("click", clear);
  w.__bta = { clear };
  // A sentence selected before the click is looked up right away.
  look();
}

if (w.__bta) w.__bta.clear(); else run();
