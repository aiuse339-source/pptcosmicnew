import { useEffect, useRef, type ReactNode } from "react";
import { CHAPTERS, SECTIONS } from "@/data/sections";
import { Eyebrow, Reveal, SplitHeading } from "@/components/ui";
import { cn } from "@/utils/cn";

export interface SectionProps {
  index: number;
}

/**
 * Standard page frame. Includes an adaptive "fit" system: if the content is taller than the
 * viewport (common on 1366×768 laptops) it steps through density levels 1–3 (smaller type,
 * tighter spacing, then hides `.opt` / `.opt3` secondary items) until everything fits.
 */
export function Page({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current!;
    const inner = root.firstElementChild as HTMLElement;
    let raf = 0;
    const fit = () => {
      raf = 0;
      if (window.innerWidth < 1024) {
        // stacked (mobile / tablet) layouts scroll naturally — no density reduction
        root.dataset.fit = "0";
        return;
      }
      const avail = window.innerHeight;
      let lvl = 0;
      for (; lvl <= 3; lvl++) {
        root.dataset.fit = String(lvl);
        const cs = getComputedStyle(root);
        const need = inner.offsetHeight + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
        if (need <= avail + 1) break;
      }
      if (lvl > 3) root.dataset.fit = "3";
    };
    const sched = () => {
      if (!raf) raf = requestAnimationFrame(fit);
    };
    const ro = new ResizeObserver(sched);
    ro.observe(inner);
    window.addEventListener("resize", sched);
    document.fonts?.ready.then(sched);
    sched();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", sched);
    };
  }, []);
  return (
    <div ref={ref} data-fit="0" className={cn("page-root relative mx-auto flex min-h-[100svh] w-full max-w-[1680px] items-center px-[5vw] pb-24 pt-20 md:pl-[max(7.5vw,72px)] lg:pr-[4.5vw]", className)}>
      <div className="w-full">{children}</div>
    </div>
  );
}

export function Head({ index, active, title, size = "lg", className }: { index: number; active: boolean; title: string; size?: "lg" | "md"; className?: string }) {
  const m = SECTIONS[index];
  return (
    <div className={className}>
      <Reveal active={active}>
        <Eyebrow>
          {m.no} / {SECTIONS.length} · {CHAPTERS[m.chapter].name}
        </Eyebrow>
      </Reveal>
      <SplitHeading
        text={title}
        active={active}
        delay={0.1}
        className={cn("display display-h mt-4 text-ink", size === "lg" ? "text-[clamp(30px,4.3vw,68px)]" : "text-[clamp(26px,3.4vw,52px)]")}
      />
    </div>
  );
}

export function P({ active, delay = 0, children, className }: { active: boolean; delay?: number; children: ReactNode; className?: string }) {
  return (
    <Reveal active={active} delay={delay} className={cn("body-copy", className)}>
      {children}
    </Reveal>
  );
}

export function Callout({ children, tone = "cyan", title }: { children: ReactNode; tone?: "cyan" | "amber" | "violet"; title?: string }) {
  const border = tone === "amber" ? "border-amber/60" : tone === "violet" ? "border-nebula/70" : "border-[var(--act-accent)]/60";
  const label = tone === "amber" ? "text-amber" : tone === "violet" ? "text-[#c1b6ea]" : "text-[var(--act-accent)]";
  return (
    <div className={cn("opt border-l-2 pl-4 py-1", border)}>
      {title && <div className={cn("mono-label mb-1 !text-[9.5px]", label)} style={{ color: "inherit" }}><span className={label}>{title}</span></div>}
      <div className="text-[12.5px] leading-relaxed text-ink/72">{children}</div>
    </div>
  );
}

export function Bullets({ items, active, delay = 0 }: { items: { h: string; t: ReactNode }[]; active: boolean; delay?: number }) {
  return (
    <ul className="space-y-3.5">
      {items.map((it, i) => (
        <Reveal key={it.h} active={active} delay={delay + i * 0.12} className={cn("flex gap-3.5", items.length >= 3 && i === items.length - 1 && "opt3")}>
          <span className="mt-[10px] h-px w-4 shrink-0 bg-[var(--act-accent)] opacity-60" />
          <div className="body-copy">
            <strong>{it.h}</strong> {it.t}
          </div>
        </Reveal>
      ))}
    </ul>
  );
}
