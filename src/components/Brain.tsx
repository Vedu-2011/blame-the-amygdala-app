"use client";
import { useEffect, useRef } from "react";
import { place, VIEW, type ViewName } from "@/lib/view";
import type { P3 } from "@/lib/model";

type Props = {
  /** Millimeter positions to light up. */
  spots?: P3[];
  /** Published points within this distance of a spot are drawn too. 0 draws none. */
  glow?: number;
  /** A short name beside the first spot. */
  tag?: string;
  view?: ViewName;
  /** The first picture on the page loads ahead of the rest. */
  first?: boolean;
  label: string;
  className?: string;
  /** A tap on the picture. Always give the same action a real button too: this one is for pointers only. */
  onTap?: () => void;
};

const NONE: P3[] = [];
let cloud: Promise<Int8Array> | null = null;
const loadCloud = () => (cloud ??= fetch("/brain.bin").then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error("no cloud")))).then((b) => new Int8Array(b)));

/** An average brain, with places lit up on it. It sees through the surface: a deep spot shows where it would be behind the folds. */
export function Brain({ spots = NONE, glow = 11, tag, view = "side", first = false, label, className = "", onTap }: Props) {
  const ref = useRef<HTMLCanvasElement>(null), v = VIEW[view], lit = spots.length > 0;

  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext("2d")!;
    let pts: Int8Array | null = null, dead = false;
    const draw = () => {
      const { width: w, height: h } = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), s = w / v.mm[0];
      cv.width = Math.round(w * d); cv.height = Math.round(h * d);
      if (!w || !spots.length) return;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      const many = spots.length > 6, at = spots.map((q) => place(view, q)).sort((a, b) => a.near - b.near);
      // The far side is fainter and smaller, so near and far don't look like the same place. An area with no near spot (Broca's is only on the left) is lit in full.
      const hidden = (near: number) => view === "side" && near < 0 && at[at.length - 1].near >= 0;
      for (const p of at) {
        const far = hidden(p.near), R = Math.max(many ? 7 : 16, (many ? 6.5 : 19) * s) * (far ? 0.72 : 1), x = p.x * w, y = p.y * h;
        const c = ctx.createRadialGradient(x, y, 0, x, y, R);
        c.addColorStop(0, "rgba(255,226,92,1)"); c.addColorStop(0.3, "rgba(255,150,28,.96)"); c.addColorStop(0.62, "rgba(217,43,10,.62)"); c.addColorStop(1, "rgba(217,43,10,0)");
        ctx.globalAlpha = far ? 0.5 : 1; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (!pts || !glow) return;
      ctx.fillStyle = "#5a0d02";
      const r = Math.max(1.3, 0.55 * s);
      for (let i = 0; i < pts.length; i += 3) {
        const q: P3 = [pts[i], pts[i + 1], pts[i + 2]];
        if (!spots.some((t) => (t[0] - q[0]) ** 2 + (t[1] - q[1]) ** 2 + (t[2] - q[2]) ** 2 < glow * glow)) continue;
        const p = place(view, q);
        if (hidden(p.near)) continue;
        ctx.beginPath(); ctx.arc(p.x * w, p.y * h, r / 2, 0, 7); ctx.fill();
      }
    };
    draw();
    if (glow) loadCloud().then((c) => { if (!dead) { pts = c; draw(); } }).catch(() => {});
    const ro = new ResizeObserver(draw);
    ro.observe(cv);
    return () => { dead = true; ro.disconnect(); };
  }, [spots, glow, view, v]);

  const near = tag && lit ? spots.map((q) => place(view, q)).sort((a, b) => b.near - a.near)[0] : null;
  // The picture shows the right side, so an area found only on the left says so.
  const left = view === "side" && lit && spots.every((q) => q[0] < -20) ? ", left side" : "";
  return (
    <div role="img" aria-label={label + left} className={`brain ${lit ? "is-lit" : ""} ${onTap ? "can-tap" : ""} ${className}`} onClick={onTap}>
      {/* Plain img: the page is a static export, so there is no image server. */}
      <img src={v.src} srcSet={v.small && `${v.small} 637w, ${v.src} 1274w`} sizes="(max-width: 760px) 88vw, 640px" width={v.px[0]} height={v.px[1]} alt="" fetchPriority={first ? "high" : undefined} loading={first ? undefined : "lazy"} draggable={false} />
      <canvas ref={ref} />
      {near && <span className="tag" aria-hidden style={{ left: `${near.x * 100}%`, top: `${near.y * 100}%`, transform: `translate(${-near.x * 100}%, 26px)` }}>{tag}{left}</span>}
    </div>
  );
}
