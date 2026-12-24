"use client";
import { useEffect, useRef } from "react";

/** Plays its children's entrance once, the first time they are on screen. Without code, or with reduced motion, the end state is simply there. */
export function Reveal({ className = "", children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || el.getBoundingClientRect().top < innerHeight) return;
    el.dataset.wait = "";
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { delete el.dataset.wait; io.disconnect(); } }, { threshold: 0.35 });
    io.observe(el);
    return () => { io.disconnect(); delete el.dataset.wait; };
  }, []);
  return <div ref={ref} className={className}>{children}</div>;
}
