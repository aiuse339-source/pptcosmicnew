/**
 * Holes in Space 3.1 — Reusable 10-Archetype Slide Design System.
 *
 * Designed primarily for 16:9 widescreen (1920×1080) and responsive down to laptops.
 * Provides visual consistency without forcing slides into a single repetitive template.
 *
 * Archetypes:
 *  A — FullBleedSlide        (cinematic full-bleed 3D/visual hero)
 *  B — EditorialSplitSlide   (asymmetric 40/60 editorial split)
 *  C — GiantStatBlock        (monumental numerical typographic statement)
 *  D — InfographicBand       (full-width custom scientific diagram stage)
 *  E — ComparisonStage       (side-by-side dramatic visual comparison)
 *  F — ExhibitFrame          (immersive 3D exhibit with floating metadata overlay)
 *  G — DataStoryStage        (large chart-driven editorial data story)
 *  H — TimelineRail          (connected horizontal sequence progression)
 *  I — MinimalExplainLayout  (restrained concept-heavy composition)
 *  J — FinalFrameStage       (documentary closing full-screen frame)
 */
import type { ReactNode } from "react";
import { motion } from "motion/react";
import { cn } from "@/utils/cn";
import { CountUp, Eyebrow, Reveal } from "@/components/ui";

/* ---------------------------------------------------------------- Layout A · Cinematic Full-Bleed */
export function FullBleedSlide({
  background,
  scrim = "left",
  children,
  className,
}: {
  background: ReactNode;
  scrim?: "left" | "top-left" | "bottom" | "radial" | "none";
  children: ReactNode;
  className?: string;
}) {
  const scrimStyle =
    scrim === "left"
      ? "linear-gradient(90deg, rgba(2,3,7,0.88) 0%, rgba(2,3,7,0.6) 32%, rgba(2,3,7,0.08) 62%, transparent 100%), linear-gradient(180deg, rgba(2,3,7,0.48) 0%, transparent 18%, transparent 78%, rgba(2,3,7,0.72) 100%)"
      : scrim === "top-left"
        ? "radial-gradient(ellipse 68% 58% at 14% 18%, rgba(2,3,7,0.86) 0%, rgba(2,3,7,0.45) 45%, transparent 78%), linear-gradient(180deg, rgba(2,3,7,0.46) 0%, transparent 22%, transparent 76%, rgba(2,3,7,0.76) 100%)"
        : scrim === "bottom"
          ? "linear-gradient(180deg, rgba(2,3,7,0.64) 0%, rgba(2,3,7,0.12) 32%, rgba(2,3,7,0.22) 60%, rgba(2,3,7,0.9) 100%)"
          : scrim === "radial"
            ? "radial-gradient(ellipse at center, rgba(2,3,7,0.18) 0%, rgba(2,3,7,0.68) 72%, rgba(2,3,7,0.92) 100%)"
            : "none";

  return (
    <div className={cn("relative min-h-[100svh] w-full overflow-hidden bg-[#020307]", className)}>
      <div className="absolute inset-0">{background}</div>
      {scrim !== "none" && <div className="pointer-events-none absolute inset-0" style={{ background: scrimStyle }} />}
      <div className="relative z-10 flex min-h-[100svh] w-full flex-col justify-between px-[5vw] pb-[88px] pt-[82px] md:pl-[max(7.2vw,72px)] lg:pr-[5vw]">
        {children}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Layout B · Editorial Split (40/60) */
export function EditorialSplitSlide({
  visual,
  editorial,
  flip = false,
  className,
}: {
  visual: ReactNode;
  editorial: ReactNode;
  flip?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("grid w-full items-center gap-8 lg:gap-12", flip ? "lg:grid-cols-[1.45fr_minmax(310px,0.92fr)]" : "lg:grid-cols-[minmax(310px,0.92fr)_1.45fr]", className)}>
      <div className={cn(flip && "lg:order-2")}>{editorial}</div>
      <div className={cn(flip && "lg:order-1")}>{visual}</div>
    </div>
  );
}

/* ---------------------------------------------------------------- Layout C · Giant Typographic Statement */
export function GiantStatBlock({
  active,
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  unitLabel,
  definition,
  accent = "var(--act-accent)",
  delay = 0.25,
  size = "xl",
  className,
}: {
  active: boolean;
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  unitLabel: string;
  definition?: string;
  accent?: string;
  delay?: number;
  size?: "xl" | "lg";
  className?: string;
}) {
  return (
    <Reveal active={active} delay={delay} y={18} className={cn("min-w-0", className)}>
      <div
        className={cn(
          "display tabular-nums leading-[0.88] tracking-[-0.04em]",
          size === "xl" ? "text-[clamp(48px,7.2vw,116px)]" : "text-[clamp(34px,4.6vw,74px)]"
        )}
        style={{ color: accent }}
      >
        <CountUp value={value} active={active} decimals={decimals} prefix={prefix} suffix={suffix} duration={2.0} />
      </div>
      <div className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.2em] text-ink/82">{unitLabel}</div>
      {definition && <div className="mt-1 max-w-[34ch] text-[12px] leading-snug text-ink/48">{definition}</div>}
    </Reveal>
  );
}

/* ---------------------------------------------------------------- Layout D · Scientific Infographic Band */
export function InfographicBand({
  label,
  rightMeta,
  children,
  className,
}: {
  label: string;
  rightMeta?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("w-full border-y hairline bg-[#03050c]/65 py-5", className)}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Eyebrow>{label}</Eyebrow>
        {rightMeta && <div className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink/48">{rightMeta}</div>}
      </div>
      {children}
    </div>
  );
}

/* ---------------------------------------------------------------- Layout E · Cinematic Comparison */
export function ComparisonStage({
  header,
  left,
  right,
  footer,
  className,
}: {
  header: ReactNode;
  left: ReactNode;
  right: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("w-full space-y-6", className)}>
      {header}
      <div className="grid gap-px bg-white/10 lg:grid-cols-2">{left}{right}</div>
      {footer}
    </div>
  );
}

/* ---------------------------------------------------------------- Layout F · Immersive 3D Exhibit Annotation */
export function ExhibitCornerNote({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("pointer-events-auto border-l border-[var(--act-accent)]/60 bg-[#020307]/78 px-4 py-3 backdrop-blur-none", className)}>
      <div className="mono-label !text-[9px]">{label}</div>
      <div className="mt-1.5 text-[12px] leading-relaxed text-ink/76">{children}</div>
    </div>
  );
}

/* ---------------------------------------------------------------- Layout G · Data Story Header */
export function DataStoryHeader({
  eyebrow,
  headline,
  summary,
  right,
  className,
}: {
  eyebrow: ReactNode;
  headline: ReactNode;
  summary?: ReactNode;
  right?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-6 border-b hairline pb-5", className)}>
      <div className="max-w-[780px] space-y-2.5">
        <Eyebrow>{eyebrow}</Eyebrow>
        <div className="display text-[clamp(28px,3.8vw,58px)] leading-[0.98] text-ink">{headline}</div>
        {summary && <div className="max-w-[66ch] text-[13.5px] leading-relaxed text-ink/66">{summary}</div>}
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  );
}

/* ---------------------------------------------------------------- Layout H · Cinematic Timeline Rail */
export function TimelineRail<T extends { label: string; sub?: string }>({
  items,
  activeIndex,
  onSelect,
  accent = "var(--act-accent)",
  leftControl,
  className,
}: {
  items: T[];
  activeIndex: number;
  onSelect: (index: number) => void;
  accent?: string;
  leftControl?: ReactNode;
  className?: string;
}) {
  const pct = items.length > 1 ? (activeIndex / (items.length - 1)) * 100 : 0;
  return (
    <div className={cn("flex items-center gap-4 border-t hairline pt-4", className)} data-keep-focus>
      {leftControl}
      <div className="relative flex flex-1 items-start justify-between pt-3">
        <div className="absolute left-0 right-0 top-[17px] h-px bg-white/15" />
        <motion.div
          className="absolute left-0 top-[17px] h-[1.5px]"
          style={{ background: accent }}
          animate={{ width: `${pct}%` }}
          transition={{ type: "spring", stiffness: 90, damping: 20 }}
        />
        {items.map((it, i) => {
          const isCurrent = i === activeIndex;
          const isPast = i < activeIndex;
          return (
            <button
              key={it.label}
              type="button"
              onClick={() => onSelect(i)}
              aria-current={isCurrent ? "step" : undefined}
              className="group relative z-10 flex flex-1 flex-col items-start pr-2 text-left first:items-start last:items-end last:pr-0 last:text-right sm:items-center sm:text-center"
            >
              <span
                className={cn(
                  "h-2.5 w-2.5 rounded-full border transition-all duration-300",
                  isCurrent ? "scale-125" : "bg-[#020307] group-hover:scale-110"
                )}
                style={{
                  borderColor: isCurrent || isPast ? accent : "rgba(242,244,248,0.28)",
                  backgroundColor: isCurrent ? accent : isPast ? accent : "#020307",
                }}
              />
              <span
                className={cn(
                  "mt-2 font-mono text-[9px] uppercase tracking-[0.14em] transition-colors",
                  isCurrent ? "text-ink" : "text-ink/42 group-hover:text-ink/75"
                )}
              >
                <span className="tabular-nums opacity-60 mr-1">0{i + 1}</span>
                <span className="hidden md:inline">{it.label}</span>
              </span>
              {it.sub && <span className="mt-0.5 hidden text-[10px] text-ink/36 xl:inline">{it.sub}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Layout I · Minimalist Explanation */
export function MinimalExplainLayout({
  top,
  centerpiece,
  pillars,
  takeaway,
  className,
}: {
  top: ReactNode;
  centerpiece: ReactNode;
  pillars: { label: string; text: ReactNode; accent?: string }[];
  takeaway?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("w-full space-y-6", className)}>
      {top}
      {centerpiece}
      <div className="grid gap-6 border-t hairline pt-5 md:grid-cols-3">
        {pillars.map((p) => (
          <div key={p.label} className="space-y-1.5">
            <div className="font-mono text-[9.5px] uppercase tracking-[0.18em]" style={{ color: p.accent ?? "var(--act-accent)" }}>
              {p.label}
            </div>
            <div className="text-[12.5px] leading-relaxed text-ink/72">{p.text}</div>
          </div>
        ))}
      </div>
      {takeaway}
    </div>
  );
}

/* ---------------------------------------------------------------- Layout J · Final Cinematic Frame */
export function FinalFrameStage({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative min-h-[100svh] w-full overflow-hidden bg-[#020307]", className)}>
      {children}
    </div>
  );
}

/* ---------------------------------------------------------------- Layout 11 · Magazine-Style Editorial Spread */
export function MagazineSpread({
  masthead,
  lead,
  columns,
  footer,
  className,
}: {
  masthead: ReactNode;
  lead: ReactNode;
  columns: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("w-full space-y-7", className)}>
      <div className="border-b hairline pb-5">{masthead}</div>
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <div>{lead}</div>
        <div>{columns}</div>
      </div>
      {footer && <div className="border-t hairline pt-4">{footer}</div>}
    </div>
  );
}

/* ---------------------------------------------------------------- Layout 12 · Spatial Floating Annotation Layer */
export function SpatialAnnotationBadge({
  label,
  value,
  accent = "var(--act-accent)",
  align = "left",
  className,
}: {
  label: string;
  value: ReactNode;
  accent?: string;
  align?: "left" | "right";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "pointer-events-auto border-white/10 bg-[#020307]/76 px-3.5 py-2.5",
        align === "left" ? "border-l-2 text-left" : "border-r-2 text-right",
        className
      )}
      style={{ borderColor: accent }}
    >
      <div className="font-mono text-[9px] uppercase tracking-[0.2em]" style={{ color: accent }}>
        {label}
      </div>
      <div className="mt-1 font-mono text-[12px] text-ink/88">{value}</div>
    </div>
  );
}

/* ---------------------------------------------------------------- Layout 13 · Full-Width Scientific Diagram Composition */
export function DiagramStage({
  header,
  diagram,
  caption,
  className,
}: {
  header: ReactNode;
  diagram: ReactNode;
  caption?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("w-full space-y-5", className)}>
      {header}
      <div className="border-y hairline bg-[#050711]/55 px-4 py-6 sm:px-6">{diagram}</div>
      {caption && <div className="flex flex-wrap items-start justify-between gap-4">{caption}</div>}
    </div>
  );
}

/* ---------------------------------------------------------------- Layout 14 · Visual Showcase Dock */
export function VisualShowcaseDock({
  items,
  activeKey,
  onSelect,
  className,
}: {
  items: { key: string; index: string; label: string; sub?: string }[];
  activeKey: string;
  onSelect: (key: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5", className)}>
      {items.map((it) => {
        const sel = it.key === activeKey;
        return (
          <button
            key={it.key}
            type="button"
            onClick={() => onSelect(it.key)}
            aria-pressed={sel}
            className={cn(
              "group border-t pt-2.5 text-left transition-all duration-250",
              sel ? "border-[var(--act-accent)] text-ink" : "border-white/14 text-ink/46 hover:border-white/38 hover:text-ink/84"
            )}
          >
            <div className="font-mono text-[9px] uppercase tracking-[0.14em] tabular-nums opacity-65">
              {it.index}
              {it.sub && <span className="ml-1.5 opacity-80">· {it.sub}</span>}
            </div>
            <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.13em]">{it.label}</div>
          </button>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------- Layout 15 · Dramatic Numerical Row */
export function DramaticNumberRow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("grid gap-8 border-t hairline pt-6 md:grid-cols-3 md:items-end", className)}>
      {children}
    </div>
  );
}

/* ---------------------------------------------------------------- Layout 16 · Layered Backdrop Frame */
export function LayeredBackdropFrame({
  backdrop,
  grid,
  children,
  className,
}: {
  backdrop?: ReactNode;
  grid?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative w-full overflow-hidden", className)}>
      {backdrop}
      {grid}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
