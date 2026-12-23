import { check, type Checked } from "../../src/lib/check";
import { compareLine, whyLine } from "../../src/lib/rewrite";

/** Reads the page's own text, marks the leaps, and puts the honest sentence beside each one. Click again to clear. */
const ID = "blame-the-amygdala";
const HIGHLIGHT = "bta-leap";
const SKIP = "script,style,noscript,textarea,input,select,code,pre,nav,button,[contenteditable='true'],[hidden],[aria-hidden='true']";
type W = Window & { __bta?: { clear(): void } };
const w = window as W;

type Found = { c: Checked; range: Range; block: HTMLElement; nodes: Text[] };

const BLOCK = "p,li,ul,ol,dl,table,blockquote,h1,h2,h3,h4,h5,h6,figcaption,dt,dd,td,th,div,section,article,main,aside,header,footer,figure,body";

/** Every block that holds its own text, with just that text: a nested list or paragraph belongs to its own block. */
function blocks(): Map<HTMLElement, Text[]> {
  const own = new Map<HTMLElement, Text[]>(), walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode() as Text | null; n && own.size < 6000; n = walk.nextNode() as Text | null) {
    const up = n.parentElement, block = up?.closest<HTMLElement>(BLOCK);
    if (!up || !block || up.closest(SKIP)) continue;
    const list = own.get(block);
    if (list) list.push(n); else if (n.data.trim()) own.set(block, [n]);
  }
  return own;
}

/** Turns character positions in the block's text into a Range over its text nodes. */
function rangeIn(nodes: Text[], start: number, end: number): Range | null {
  const r = document.createRange();
  let at = 0, open = false;
  for (const n of nodes) {
    const len = n.data.length;
    if (!open && start < at + len) { r.setStart(n, start - at); open = true; }
    if (open && end <= at + len) { r.setEnd(n, end - at); return r; }
    at += len;
  }
  return null;
}

const CSS = `
:host{all:initial}
*{box-sizing:border-box}
.bar{position:fixed;right:16px;bottom:16px;display:flex;gap:10px;align-items:center;max-width:calc(100vw - 32px);background:#2a0713;color:#ffe1db;border-radius:12px;padding:8px 8px 8px 16px;font:600 15px/1.35 system-ui,sans-serif;box-shadow:0 10px 34px rgb(42 7 19/.34)}
button{border:0;border-radius:8px;background:#1530c9;color:#fff;font:700 14px/1.2 system-ui,sans-serif;padding:11px 13px;min-height:40px;cursor:pointer}
button.quiet{background:#ffe1db;color:#2a0713}
button:focus-visible{outline:3px solid #ffd640;outline-offset:2px}
.note{position:absolute;background:#ffc4bc;color:#2a0713;border-radius:10px;padding:14px 16px 12px;font:400 15px/1.45 Georgia,serif;box-shadow:0 10px 30px rgb(42 7 19/.24)}
.note[hidden]{display:none}
.note h2{margin:0 0 6px;font:800 19px/1.1 system-ui,sans-serif;letter-spacing:-.02em;color:#1530c9}
.note p{margin:0 0 8px}.note strong{background:linear-gradient(transparent 60%,#ffd640 60%)}
.note .why{font-size:13.5px;color:#6b2a38}
.note .row{display:flex;gap:8px;flex-wrap:wrap}`;

const el = (tag: string, cls = "", text = "") => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

function run() {
  const found: Found[] = [];
  for (const [block, nodes] of blocks()) {
    const text = nodes.map((n) => n.data).join("");
    if (text.trim().length <= 20 || !block.getClientRects().length) continue;
    // Quick look first, so long pages stay fast.
    if (!/amygdal|insula|cortex|cingulate|striatum|accumbens|hippocamp|hypothalam|thalam|cerebell|caudate|putamen|gyrus|junction|precuneus|tegment|nigra|pole|pallid|[\w]+\s+(?:cent(?:er|re)|hub)s?\b|broca|wernicke/i.test(text)) continue;
    for (const c of check(text)) {
      if (c.reading.verdict !== "too-strong" || !c.fix) continue;
      // A hospital's "pain center" is not a brain area, so a nickname alone needs the brain nearby.
      const { rule, area, weak } = c.reading;
      if (rule === "nickname" && area?.start === weak[0]?.start && !/\bbrain|neuro|fMRI|amygdal|insula|hippocamp|accumbens/i.test(text)) continue;
      const range = rangeIn(nodes, c.start, c.start + c.text.length);
      if (range) found.push({ c, range, block, nodes });
    }
  }

  const host = document.createElement("div");
  host.id = ID;
  host.style.cssText = "position:absolute;top:0;left:0;width:0;height:0;z-index:2147483646";
  const root = host.attachShadow({ mode: "open" });
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(CSS);
  root.adoptedStyleSheets = [sheet];
  document.documentElement.append(host);

  // The page's own text is never edited: the marks are drawn with the CSS Custom Highlight API.
  const marks = new CSSStyleSheet();
  marks.replaceSync(`::highlight(${HIGHLIGHT}){background-color:#ffd640;color:#2a0713;text-decoration:line-through 2px #1530c9}`);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, marks];
  const H = (window as any).Highlight, reg = (CSS_ as any)?.highlights;
  const weak = found.map((f) => {
    const s = f.c.reading.weak[0];
    return (s && rangeIn(f.nodes, f.c.start + s.start, f.c.start + s.end)) || f.range;
  });
  if (H && reg && weak.length) reg.set(HIGHLIGHT, new H(...weak));

  const notes = found.map((f, i) => {
    const n = el("section", "note");
    n.setAttribute("aria-label", `Honest sentence ${i + 1} of ${found.length}`);
    n.append(el("h2", "", "Too strong"));
    const p = el("p"); p.append(`${f.c.fix!.kept} ${f.c.fix!.odds} `, el("strong", "", f.c.fix!.rest));
    n.append(p, el("p", "why", [whyLine(f.c.reading), f.c.fix!.note, compareLine(f.c.fix!.halves)].filter(Boolean).join(" ")));
    const row = el("div", "row"), copy = el("button", "", "Copy"), hide = el("button", "quiet", "Hide");
    copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(f.c.fix!.full); copy.textContent = "Copied"; }
      catch { const s = getSelection(), r = document.createRange(); r.selectNodeContents(p); s?.removeAllRanges(); s?.addRange(r); copy.textContent = "Selected, now copy"; }
    });
    hide.addEventListener("click", () => { n.remove(); place(); });
    row.append(copy, hide); n.append(row); root.append(n);
    return { n, f };
  });

  let at = -1;
  /** Beside the text when there is room, under the sentence when there isn't. Notes never sit on top of each other. */
  function place() {
    let floor = 0;
    for (const [i, { n, f }] of notes.entries()) {
      if (!n.isConnected) continue;
      // On a phone, one note at a time, so the article stays readable. Next moves on.
      n.hidden = document.documentElement.clientWidth < 720 && i !== Math.max(at, 0);
      if (n.hidden) continue;
      const b = f.block.getBoundingClientRect(), r = f.range.getBoundingClientRect(), vw = document.documentElement.clientWidth;
      const right = vw - b.right, left = b.left;
      const beside = Math.max(right, left) >= 270;
      const width = beside ? Math.min(330, Math.max(right, left) - 28) : Math.min(420, vw - 24);
      n.style.width = `${width}px`;
      n.style.left = `${scrollX + (beside ? (right >= left ? b.right + 14 : b.left - 14 - width) : Math.max(12, Math.min(b.left, vw - width - 12)))}px`;
      const top = Math.max(scrollY + (beside ? r.top : r.bottom + 8), floor);
      n.style.top = `${top}px`;
      floor = top + n.offsetHeight + 10;
    }
  }

  const bar = el("div", "bar"), say = el("span");
  bar.setAttribute("role", "status");
  say.textContent = found.length ? `${found.length} brain ${found.length === 1 ? "claim goes" : "claims go"} too far here` : "I didn’t find a brain claim here that I can say goes too far";
  const go = el("button", "", "Next"), stop = el("button", "quiet", "Clear");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  go.addEventListener("click", () => { let tries = found.length; do at = (at + 1) % found.length; while (!notes[at].n.isConnected && --tries); place(); const r = found[at].range.getBoundingClientRect(); scrollTo({ top: scrollY + r.top - innerHeight / (innerWidth < 720 ? 8 : 3), behavior: calm ? "auto" : "smooth" }); });
  bar.append(say); if (found.length) bar.append(go); bar.append(stop); root.append(bar);

  place();
  const again = () => place();
  addEventListener("resize", again); addEventListener("load", again);
  const clear = () => {
    host.remove(); reg?.delete(HIGHLIGHT);
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter((s) => s !== marks);
    removeEventListener("resize", again); removeEventListener("load", again);
    delete w.__bta;
  };
  stop.addEventListener("click", clear);
  w.__bta = { clear };
}
const CSS_ = window.CSS;

if (w.__bta) w.__bta.clear(); else run();
