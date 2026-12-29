/**
 * "Genie" scroll stage. A native scroll container (touch, scrollbar, trackpad all work) with
 * scroll-snap, plus:
 *  – wheel / keyboard gestures that travel exactly one section along an eased cinematic curve,
 *  – continuous progress `rt.p` that drives the 3D camera flythrough,
 *  – depth-based transforms: sections emerge from depth and are flown through on exit.
 */
import { Children, useEffect, useRef, type ReactNode } from "react";
import { animate } from "motion/react";
import { SECTIONS } from "@/data/sections";
import { clamp } from "@/lib/rng";
import { nav, rt, settings } from "@/state/store";
import { toggleAudioMute, whoosh } from "@/audio/ambient";

export default function Scroller({ children }: { children: ReactNode }) {
  const items = Children.toArray(children);
  const sc = useRef<HTMLDivElement>(null);
  const secs = useRef<(HTMLElement | null)[]>([]);
  const inners = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const el = sc.current!;
    let tops: number[] = [];
    let vh = el.clientHeight;
    const measure = () => {
      vh = el.clientHeight || window.innerHeight;
      tops = secs.current.map((s) => s!.offsetTop);
    };
    measure();

    let animating = false;
    let lockUntil = 0;
    let lastWheel = 0;
    let lastMag = 0;
    let ctl: { stop: () => void } | null = null;
    let raf = 0;

    const update = () => {
      raf = 0;
      // the stage only ever scrolls vertically (focus/scrollIntoView can otherwise shift it sideways)
      if (el.scrollLeft !== 0) el.scrollLeft = 0;
      const s = el.scrollTop;
      let i = 0;
      while (i < tops.length - 1 && s >= tops[i + 1] - 1) i++;
      const span = i < tops.length - 1 ? tops[i + 1] - tops[i] : vh;
      const p = i + clamp((s - tops[i]) / span, 0, 1);
      rt.p = p;
      nav.set({ index: Math.round(p), pq: Math.round(p * 10) / 10 });
      const reduced = settings.get().reducedMotion;
      for (let k = 0; k < tops.length; k++) {
        const inner = inners.current[k]!;
        const d = (tops[k] - s) / vh;
        const a = Math.abs(d);
        if (a >= 1.02) {
          if (inner.style.visibility !== "hidden") inner.style.visibility = "hidden";
          continue;
        }
        inner.style.visibility = "";
        inner.style.pointerEvents = a > 0.45 ? "none" : "";
        if (a < 0.002) {
          inner.style.transform = "";
          inner.style.opacity = "";
        } else if (reduced) {
          inner.style.transform = "";
          inner.style.opacity = String(clamp(1 - a * 1.5, 0, 1));
        } else {
          const sc2 = d > 0 ? 1 - a * 0.1 : 1 + a * 0.18;
          const z = d > 0 ? -a * 240 : a * 150;
          inner.style.opacity = clamp(1 - a * 1.45, 0, 1).toFixed(3);
          inner.style.transform = `perspective(1300px) translate3d(0,0,${z.toFixed(1)}px) scale(${sc2.toFixed(4)})`;
        }
      }
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    const goTo = (target: number) => {
      const i = clamp(Math.round(target), 0, tops.length - 1);
      const from = el.scrollTop;
      const to = tops[i];
      if (Math.abs(from - to) < 2) return;
      if (settings.get().reducedMotion) {
        el.scrollTop = to;
        return;
      }
      ctl?.stop();
      animating = true;
      whoosh();
      el.style.scrollSnapType = "none";
      const dist = Math.abs(to - from) / vh;
      ctl = animate(from, to, {
        duration: clamp(1.05 + dist * 0.28, 1.05, 2.4),
        ease: [0.76, 0, 0.18, 1],
        onUpdate: (v) => (el.scrollTop = v),
        onComplete: () => {
          animating = false;
          lockUntil = performance.now() + 240;
          el.style.scrollSnapType = "y mandatory";
        },
      });
    };
    const cur = () => nav.get().index;
    rt.goTo = goTo;
    rt.next = () => goTo(cur() + 1);
    rt.prev = () => goTo(cur() - 1);

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("[data-scroll-lock]")) return;
      e.preventDefault();
      const now = performance.now();
      const gap = now - lastWheel;
      lastWheel = now;
      const mag = Math.abs(e.deltaY);
      const accel = mag > lastMag + 3;
      lastMag = mag;
      if (animating) {
        lockUntil = now + 220;
        return;
      }
      if (now < lockUntil) {
        if (gap < 110 && !accel) {
          lockUntil = now + 220;
          return;
        }
      }
      if (mag < 4) return;
      goTo(cur() + (e.deltaY > 0 ? 1 : -1));
    };

    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      const st = settings.get();
      if (st.overlay || st.glossaryTerm) return;
      switch (e.key) {
        case "ArrowDown":
        case "ArrowRight":
        case "PageDown":
          e.preventDefault();
          goTo(cur() + 1);
          break;
        case " ":
          if (t && t.tagName === "BUTTON") return;
          e.preventDefault();
          if (st.presentationMode) {
            settings.set({ paused: !st.paused });
          } else {
            goTo(cur() + (e.shiftKey ? -1 : 1));
          }
          break;
        case "ArrowUp":
        case "ArrowLeft":
        case "PageUp":
          e.preventDefault();
          goTo(cur() - 1);
          break;
        case "Home":
          e.preventDefault();
          goTo(0);
          break;
        case "End":
          e.preventDefault();
          goTo(tops.length - 1);
          break;
        case "p":
        case "P":
          if (!e.metaKey && !e.ctrlKey && !e.altKey) {
            e.preventDefault();
            settings.set({ presentationMode: !st.presentationMode });
          }
          break;
        case "f":
        case "F":
          if (!e.metaKey && !e.ctrlKey && !e.altKey) {
            e.preventDefault();
            if (document.fullscreenElement) document.exitFullscreen?.();
            else document.documentElement.requestFullscreen?.().catch(() => {});
          }
          break;
        case "m":
        case "M":
          if (!e.metaKey && !e.ctrlKey && !e.altKey) {
            e.preventDefault();
            toggleAudioMute();
          }
          break;
      }
    };
    // mouse-clicked buttons shouldn't swallow Space / arrow navigation afterwards
    const onClick = (e: MouseEvent) => {
      if (e.detail > 0) {
        const b = (e.target as HTMLElement | null)?.closest("button");
        if (b && !b.closest("[data-keep-focus]")) (b as HTMLElement).blur();
      }
    };

    const ro = new ResizeObserver(() => {
      const prevIdx = cur();
      measure();
      if (!animating) el.scrollTop = tops[prevIdx] ?? 0;
      schedule();
    });
    ro.observe(el);
    secs.current.forEach((s) => s && ro.observe(s));
    el.addEventListener("scroll", schedule, { passive: true });
    el.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("click", onClick);
    document.fonts?.ready.then(() => {
      measure();
      schedule();
    });
    update();
    return () => {
      ctl?.stop();
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("scroll", schedule);
      el.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <div
      ref={sc}
      className="scroller fixed inset-0 z-10 overflow-y-auto overflow-x-hidden"
      style={{ scrollSnapType: "y mandatory", overscrollBehavior: "none" }}
    >
      {items.map((child, i) => (
        <section
          key={SECTIONS[i].id}
          id={SECTIONS[i].id}
          aria-label={SECTIONS[i].title}
          ref={(n) => {
            secs.current[i] = n;
          }}
          className="relative min-h-[100svh] w-full"
          style={{ scrollSnapAlign: "start", scrollSnapStop: "always" }}
        >
          <div
            ref={(n) => {
              inners.current[i] = n;
            }}
            className="relative min-h-[100svh] w-full will-change-transform"
            style={{ visibility: i === 0 ? undefined : "hidden" }}
          >
            {child}
          </div>
        </section>
      ))}
    </div>
  );
}
