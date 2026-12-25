import { feelings, onlyOne, QUICK, read, search, whyArea, whyTopic } from "../../src/lib/ask";
import { area, topic } from "../../src/lib/counts";
import { fairText, headingFor, lookup, pairFor, type Lookup, type Pair } from "../../src/lib/lookup";
import { cap, compareLine } from "../../src/lib/words";

/** Click the icon, select a sentence, and a note shows what studies of that brain area mention. If the sentence isn't plain, it asks first. It marks nothing by itself. Click again to clear. */
const ID = "blame-the-amygdala";
type W = Window & { __bta?: { clear(): void } };
const w = window as W;

const CSS = `
:host{all:initial}
*{box-sizing:border-box}
.bar{position:fixed;right:16px;bottom:16px;display:flex;gap:10px;align-items:center;max-width:calc(100vw - 32px);background:#2a0713;color:#ffe1db;border-radius:12px;padding:8px 8px 8px 16px;font:600 15px/1.35 system-ui,sans-serif;box-shadow:0 10px 34px rgb(42 7 19/.34)}
button{border:0;border-radius:8px;background:#1530c9;color:#fff;font:700 15px/1.2 system-ui,sans-serif;padding:11px 13px;min-height:40px;cursor:pointer}
button.quiet{background:#ffe1db;color:#2a0713}
button:focus-visible,.note:focus-visible{outline:3px solid #ffd640;outline-offset:2px}
.note{position:absolute;max-height:min(440px,70vh);overflow:auto;background:#ffc4bc;color:#2a0713;border-radius:10px;padding:14px 16px 12px;font:400 16px/1.45 Georgia,serif;box-shadow:0 10px 30px rgb(42 7 19/.24)}
.note h2{margin:6px 0 6px;font:800 22px/1.1 system-ui,sans-serif;letter-spacing:-.02em;color:#1530c9}
.note p{margin:0 0 8px}.note strong{background:linear-gradient(transparent 60%,#ffd640 60%)}
.note .why{font-size:15px;color:#6b2a38}
.note .row{display:flex;gap:8px;flex-wrap:wrap}
.note .end{position:sticky;bottom:-12px;margin:8px 0 -12px;padding:6px 0 12px;background:#ffc4bc}
.note .read{font:500 15px/1.3 system-ui,sans-serif;margin:0}.note .read button{background:none;color:#0f2396;text-decoration:underline;padding:10px 8px}
.note .list{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}.note .list.all{max-height:180px;overflow:auto;padding:4px;margin:0 -4px 10px}
.note .list button{background:#fff5f1;color:#2a0713;font-weight:600;text-align:left}
.note .list button[aria-current]{background:#2a0713;color:#ffe1db}
.note label{display:block;font:600 15px/1.3 system-ui,sans-serif}
.note input{display:block;width:100%;margin:6px 0 10px;border:0;border-radius:8px;background:#fff5f1;color:#2a0713;font:400 16px/1.3 system-ui,sans-serif;padding:10px 12px}
.note input:focus-visible{outline:3px solid #1530c9;outline-offset:1px}`;

const LONGEST = 20000;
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

  // Typing in the note's search box must not set off the page's own shortcuts.
  for (const k of ["keydown", "keypress", "keyup"]) root.addEventListener(k, (e) => e.stopPropagation());
  const bar = el("div", "bar"), say = el("span", "", "Select a sentence about the brain"), stop = el("button", "quiet", "Clear");
  bar.setAttribute("role", "status");
  bar.append(say, stop); root.append(bar);

  let side: "up" | "down" | null = null, note: HTMLElement | null = null, range: Range | null = null, last = "", timer = 0, held = false;

  function block(p: Pair) {
    const text = el("p"), row = el("div", "row"), copy = el("button", "copy", "Copy");
    text.append(`${p.fair.lead} `, el("strong", "", p.fair.rest), ` ${p.fair.end}`);
    copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(fairText(p)); copy.textContent = "Copied"; }
      catch { const s = getSelection(), r = document.createRange(); r.selectNodeContents(text); s?.removeAllRanges(); s?.addRange(r); copy.textContent = "Selected, now copy"; }
    });
    row.append(copy);
    return [el("h2", "", headingFor(p)), text, el("p", "why", p.halves ? compareLine(p.halves) : ""), row];
  }

  /** What was read, then a question for each half that isn't plain, and only then the counts. */
  function fill(body: HTMLElement, l: Lookup) {
    const r = read(l.text);
    // undefined = not settled yet, null = none of them fits.
    const got: { area?: string | null; topic?: string | null } = { area: r.sureArea ? r.area!.id : undefined, topic: r.sureTopic ? r.topic!.id : undefined };
    let change: "area" | "topic" | null = null;
    const show = (moved: boolean) => {
      const ask = change ?? (got.area === undefined ? "area" : got.area && got.topic === undefined ? "topic" : null);
      const line = (kind: "area" | "topic", label: string) => {
        const id = got[kind], p = el("div", "read", `${label}: `);
        p.append(el("b", "", id ? cap(kind === "area" ? area(id)!.label : topic(id)!.label) : id === null ? "None I can count" : "Not sure yet"));
        if (id !== undefined) {
          const b = el("button", "", change === kind ? "Keep it" : "Change");
          if (change !== kind) b.setAttribute("aria-label", `Change the ${kind === "area" ? "part of the brain" : "feeling or ability"}`);
          b.addEventListener("click", () => { change = change === kind ? null : kind; show(true); });
          p.append(b);
        }
        return p;
      };
      note?.querySelector(".end .copy")?.remove();
      body.replaceChildren(line("area", "Part of the brain"), ...(got.area === null || ask === "area" ? [] : [line("topic", "Feeling or ability")]));
      if (ask) body.append(...question(ask, ask === "area" ? r.areas : feelings(r.text, got.area ?? null), change ? "" : ask === "area" ? whyArea(r) : whyTopic(r), ask === "area" ? got.area : got.topic, (id) => { got[ask] = id; change = null; show(true); }));
      else if (got.area) {
        if (got.topic === null) body.append(el("p", "why", "I don’t have counts for that feeling or ability. Here is what studies of this area do mention."));
        body.append(...block(pairFor(got.area, got.topic ?? null)));
      } else body.append(el("h2", "", "Nothing to count here"), el("p", "", (r.place && l.gap) || "You didn’t find it in the list of areas I have counts for."));
      if (note) note.scrollTop = 0;
      place();
      if (moved) { const h = body.querySelector("h2")!; h.tabIndex = -1; h.focus({ preventScroll: true }); }
    };
    show(false);
  }

  function question(kind: "area" | "topic", order: string[], why: string, now: string | null | undefined, pick: (id: string | null) => void) {
    const list = el("div", "list"), row = el("div", "row"), all = el("button", "quiet", `None of these, show all ${order.length}`), none = el("button", "quiet", "It’s not here");
    const fill = (ids: string[]) => list.replaceChildren(...ids.map((id) => {
      const b = el("button", "", cap(kind === "area" ? area(id)!.label : topic(id)!.label));
      if (id === now) b.setAttribute("aria-current", "true");
      b.addEventListener("click", () => pick(id));
      return b;
    }), ...(ids.length ? [] : ["I don’t have counts for that."]));
    fill(order.slice(0, QUICK));
    all.addEventListener("click", () => {
      const label = el("label", "", `Search the ${order.length} I have counts for`), box = el("input") as HTMLInputElement;
      box.type = "search"; box.autocomplete = "off"; box.spellcheck = false; box.setAttribute("writingsuggestions", "false"); label.append(box);
      box.addEventListener("input", () => fill(search(kind, box.value, order)));
      list.classList.add("all"); list.before(label); all.replaceWith(none); fill(order); place(); box.focus({ preventScroll: true });
    });
    none.addEventListener("click", () => pick(null));
    row.append(all);
    return [el("h2", "", kind === "area" ? "Which part of the brain?" : "Which feeling or ability?"), ...(why ? [el("p", "why", why)] : []), list, row];
  }

  /** When the note is too short for its text, the text scrolls under the Hide row. Copy moves into that row, so it is never covered. */
  function keepCopy() {
    const copy = note!.querySelector<HTMLElement>(".row:not(.end) .copy");
    if (!copy || note!.scrollHeight <= note!.clientHeight + 1) return;
    const focused = (note!.getRootNode() as ShadowRoot).activeElement === copy;
    note!.querySelector(".end")?.prepend(copy);
    if (focused) copy.focus({ preventScroll: true }); // moving a button drops the keyboard's place
  }

  /** Beside the paragraph when there is room, so it covers none of it. Else under the selection, or above it when there is no room below. */
  function place() {
    if (!note || !range) return;
    const r = range.getBoundingClientRect(), vw = document.documentElement.clientWidth, width = Math.min(420, vw - 24);
    note.style.width = `${width}px`;
    note.style.maxHeight = "";
    note.style.left = `${scrollX + Math.max(12, Math.min(r.left, vw - width - 12))}px`;
    const tall = note.offsetHeight, from = range.startContainer;
    const box = (from instanceof Element ? from : from.parentElement)?.closest("p,li,blockquote,h1,h2,h3,h4,td,div")?.getBoundingClientRect();
    if (box && box.right >= r.right - 1 && vw - box.right >= width + 28) {
      note.style.left = `${scrollX + box.right + 16}px`;
      note.style.top = `${scrollY + Math.max(12, Math.min(r.top, innerHeight - 76 - tall))}px`;
      keepCopy();
      return;
    }
    // The side with more room, and never taller than that room, so Hide stays on the screen.
    const below = innerHeight - 76 - r.bottom - 8, above = r.top - 20;
    // The side is chosen once, so the note doesn't jump from step to step.
    side ??= below < tall && above > below ? "up" : "down";
    const up = side === "up", high = Math.min(tall, Math.max(180, up ? above : below));
    note.style.maxHeight = `${high}px`;
    keepCopy();
    note.style.top = `${scrollY + (up ? r.top - note.offsetHeight - 8 : r.bottom + 8)}px`;
  }

  function hide() { note?.remove(); note = null; range = null; side = null; }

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
    const all = lookup(text), one = onlyOne(all);
    if (!one) return;
    range = s.getRangeAt(0).cloneRange();
    note = el("section", "note");
    note.setAttribute("aria-label", "What the studies mention");
    note.tabIndex = 0;
    const body = el("div");
    note.append(body);
    fill(body, one);
    if (all.filter((l) => l.pairs.length).length > 1) note.append(el("p", "why", `This is about one sentence: “${one.text.length > 90 ? `${one.text.slice(0, 90).trimEnd()}…` : one.text}” Select another one to look it up.`));
    if (text.length > LONGEST) note.append(el("p", "why", "This selection is very long, so I read only the first part."));
    const close = el("button", "quiet", "Hide");
    // The selection goes too: dragging over text that is still selected would move it, not select it again.
    close.addEventListener("click", () => { hide(); getSelection()?.removeAllRanges(); last = ""; });
    const end = el("div", "row end"); end.append(close); note.append(end);
    root.append(note);
    say.textContent = "Select another sentence";
    side = null; place();
  }

  const soon = () => {
    clearTimeout(timer);
    // A new drag starts by emptying the selection. After Hide, the same sentence can then be looked up again.
    if (!note && getSelection()?.isCollapsed) last = "";
    if (!held) timer = window.setTimeout(look, 300);
  };
  const down = () => { held = true; }, up = () => { held = false; soon(); };
  const on: [EventTarget, string, (e: Event) => void][] = [[document, "selectionchange", soon], [window, "pointerdown", down], [window, "pointerup", up], [window, "pointercancel", up], [window, "resize", place], [window, "pagehide", (e) => { if (e.isTrusted) clear(); }], [window, "click", (e) => { if (e.isTrusted && e.composedPath()[0] === stop) clear(); }]];
  // Clear is heard here, not on its button, because some sites stop clicks on their way down the page.
  // Leaving the page turns it off, so coming back with the Back button needs a new click.
  // Only real events count: a page could fake one to turn it off unseen, and the next click on the icon would turn it on.
  for (const [t, k, f] of on) t.addEventListener(k, f, true);
  const clear = () => {
    clearTimeout(timer); host.remove();
    for (const [t, k, f] of on) t.removeEventListener(k, f, true);
    delete w.__bta;
  };
  w.__bta = { clear };
  // A sentence selected before the click is looked up right away.
  look();
}

// A page can have an element or a frame with this name. Only our own mark counts.
if (Object.hasOwn(w, "__bta") && typeof w.__bta?.clear === "function") w.__bta.clear(); else run();
