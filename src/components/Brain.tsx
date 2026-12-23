"use client";
import { useEffect, useRef } from "react";

type P3 = [number, number, number];
type Props = {
  /** Millimeter positions to light up. */
  spots?: P3[];
  /** Cloud dots within this distance of a spot take the hot color too. */
  glow?: number;
  dark?: boolean;
  label: string;
  className?: string;
};

let cloud: Promise<Int8Array> | null = null;
const loadCloud = () => (cloud ??= fetch("/brain.bin").then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error("no cloud")))).then((b) => new Int8Array(b)));

/** The brain is drawn from 24,000 real reported points. Nothing here is modelled by hand. */
export function Brain({ spots = [], glow = 11, dark = false, label, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef({ spots, glow, lit: 0 });
  const poke = useRef<() => void>(() => {});

  useEffect(() => {
    live.current.spots = spots;
    live.current.glow = glow;
    live.current.lit = 0;
    poke.current();
  }, [spots, glow]);

  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext("2d")!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let pts: Int8Array | null = null, raf = 0, on = false, dead = false, w = 0, h = 0, aim = 0, turn = 0, last = 0, clock = 0;
    const shades = dark ? ["#5c2a35", "#8a4550", "#c4747a", "#ffc4bc"] : ["#eda39b", "#c96f6c", "#8a3540", "#4a1220"];

    const size = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      cv.width = Math.round(w * d); cv.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      if (!pts || !w) return;
      const s = Math.min(w / 196, h / 172), yaw = -0.62 + turn, cy = Math.cos(yaw), sy = Math.sin(yaw), tilt = 0.12, ct = Math.cos(tilt), st = Math.sin(tilt);
      const put = (x: number, y: number, z: number) => {
        const a = x, b = y + 17, c = z - 9;
        const u = b * cy - a * sy, v = b * sy + a * cy; // u: across the screen, v: toward the viewer
        return [w / 2 - u * s, h * 0.49 - (c * ct - v * st) * s, v * ct + c * st] as const;
      };
      const { spots: sp, glow: g, lit } = live.current, hot: (readonly [number, number, number])[] = [];
      const step = w < 480 ? 6 : 3; // x, y, z per dot
      for (let i = 0; i < pts.length; i += step) {
        const x = pts[i], y = pts[i + 1], z = pts[i + 2], p = put(x, y, z);
        let near = false;
        for (const q of sp) if ((x - q[0]) ** 2 + (y - q[1]) ** 2 + (z - q[2]) ** 2 < g * g) { near = true; break; }
        if (near) { hot.push(p); continue; }
        const k = Math.max(0, Math.min(3, Math.floor((p[2] + 72) / 36)));
        ctx.fillStyle = shades[k];
        const r = (0.5 + k * 0.3) * (s / 3.4) + 0.3;
        ctx.fillRect(p[0] - r / 2, p[1] - r / 2, r, r);
      }
      if (!lit) return;
      const at = sp.map((q) => put(q[0], q[1], q[2]));
      for (const p of at) {
        const R = Math.max(10, (sp.length > 8 ? 9 : 17) * s) * lit, c = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], R);
        c.addColorStop(0, "rgba(255,214,64,.95)"); c.addColorStop(0.28, "rgba(255,122,24,.8)"); c.addColorStop(0.6, "rgba(217,43,10,.34)"); c.addColorStop(1, "rgba(217,43,10,0)");
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(p[0], p[1], R, 0, 7); ctx.fill();
      }
      ctx.fillStyle = dark ? "#fff3c4" : "#7a1204";
      for (const p of hot) { const r = 0.8 + s * 0.42; ctx.fillRect(p[0] - r / 2, p[1] - r / 2, r, r); }
    };
    const tick = (t: number) => {
      raf = 0;
      if (dead || !on) return;
      const dt = Math.min(50, t - last || 16); last = t; clock += dt;
      if (live.current.spots.length && live.current.lit < 1) live.current.lit = Math.min(1, live.current.lit + dt / 420);
      turn += ((Math.sin(clock / 5200) * 0.36 + aim) - turn) * 0.05;
      draw();
      raf = requestAnimationFrame(tick);
    };
    const go = () => { if (calm) { live.current.lit = live.current.spots.length ? 1 : 0; draw(); } else if (!raf && on) raf = requestAnimationFrame(tick); };
    poke.current = go;
    size();
    loadCloud().then((c) => { if (!dead) { pts = c; go(); } }).catch(() => {});
    const seen = new IntersectionObserver(([e]) => { on = e.isIntersecting; go(); });
    seen.observe(cv);
    const ro = new ResizeObserver(() => { size(); draw(); });
    ro.observe(cv);
    const move = (e: PointerEvent) => { aim = (e.clientX / innerWidth - 0.5) * 0.5; };
    if (!calm && matchMedia("(hover: hover)").matches) addEventListener("pointermove", move, { passive: true });
    return () => { dead = true; cancelAnimationFrame(raf); seen.disconnect(); ro.disconnect(); removeEventListener("pointermove", move); };
  }, [dark]);

  return <canvas ref={ref} role="img" aria-label={label} className={className} />;
}
