import { useEffect, useRef, useState } from "react";
import { settings, tierParams } from "@/state/store";

export function useEscape(active: boolean, fn: () => void) {
  useEffect(() => {
    if (!active) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") fn();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [active, fn]);
}

export function useRaf(cb: (dt: number, t: number) => void, active = true) {
  const ref = useRef(cb);
  ref.current = cb;
  useEffect(() => {
    if (!active) return;
    let id = 0;
    let last = performance.now();
    const loop = (now: number) => {
      id = requestAnimationFrame(loop);
      ref.current(Math.min((now - last) / 1000, 0.05), now / 1000);
      last = now;
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [active]);
}

export interface CanvasCtx {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  dt: number;
  t: number;
}

/** DPR-aware 2D canvas loop with FPS cap; only runs while `active`. */
export function useCanvasLoop(draw: (c: CanvasCtx) => void, active: boolean) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;
  const size = useRef({ w: 1, h: 1 });
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, r.width);
      const h = Math.max(1, r.height);
      const bw = Math.round(w * dpr);
      const bh = Math.round(h * dpr);
      // setting canvas.width/height clears the bitmap — only do it when the size really changed…
      if (canvas.width === bw && canvas.height === bh && size.current.w === w && size.current.h === h) return;
      size.current = { w, h };
      canvas.width = bw;
      canvas.height = bh;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // …and repaint immediately, otherwise a mid-animation resize leaves a cleared frame visible
      // (the rAF loop runs before ResizeObserver callbacks, so it would be wiped again).
      drawRef.current({ ctx, ...size.current, dt: 0, t: performance.now() / 1000 });
    };
    resize();
    // observe the element AND its parent: a canvas sized by a percentage parent can report an
    // unchanged box to ResizeObserver while its real pixel box changes.
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    let id = 0;
    let last = performance.now();
    const minDt = 1000 / tierParams(settings.get().tier).fps - 1;
    const loop = (now: number) => {
      id = requestAnimationFrame(loop);
      if (now - last < minDt) return;
      const dt = Math.min((now - last) / 1000, 0.06);
      last = now;
      drawRef.current({ ctx, ...size.current, dt, t: now / 1000 });
    };
    if (active) id = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(id);
      ro.disconnect();
    };
  }, [active]); // eslint-disable-line react-hooks/exhaustive-deps
  return ref;
}

export function useElementSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}
