/**
 * Holes in Space 4.0 — 21st.dev-Inspired Cosmic UI Primitives.
 *
 * Adapted for React 19, Vite, Tailwind CSS v4, and `motion/react` (zero extra dependencies,
 * zero heavy backdrop-filter blur over WebGL canvases — tuned for integrated GPUs).
 *
 * Design references inspected on 21st.dev:
 *  - Spotlight (@ibelick/spotlight): spring cursor-following radial illumination
 *  - Fluid Aura Stats (@abushaidislam7): 3-column editorial stats with superscript units & hover aura
 *  - Animated Beam (Magic UI / @abushaidislam7): SVG linearGradient pulse connectors for diagrams
 *  - Editorial Column Showcase (@abushaidislam7): asymmetric magazine columns with fine rules
 *  - Text Scroll Reveal (@abushaidislam7): calm staggered documentary narrative reveal
 *  - Image Showcase (@ravikatiyar162): interactive layered visual switcher
 */
import { useId, useRef, useState, type ReactNode } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { cn } from "@/utils/cn";
import { CountUp } from "@/components/ui";

/* ---------------------------------------------------------------- A. CosmicSpotlight (ibelick/spotlight pattern) */
export function CosmicSpotlight({
  children,
  className,
  color = "rgba(127,212,230,0.12)",
  size = 340,
  borderGlow = true,
}: {
  children: ReactNode;
  className?: string;
  color?: string;
  size?: number;
  borderGlow?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(-size);
  const my = useMotionValue(-size);
  const sx = useSpring(mx, { damping: 30, stiffness: 200 });
  const sy = useSpring(my, { damping: 30, stiffness: 200 });
  const [hovered, setHovered] = useState(false);

  return (
    <div
      ref={ref}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onPointerMove={(e) => {
        const r = ref.current?.getBoundingClientRect();
        if (!r) return;
        mx.set(e.clientX - r.left);
        my.set(e.clientY - r.top);
      }}
      className={cn(
        "relative overflow-hidden transition-colors duration-300",
        borderGlow && "border border-white/[0.09] hover:border-white/[0.2]",
        className
      )}
    >
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-500"
        style={{
          width: size,
          height: size,
          x: sx,
          y: sy,
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

/* ---------------------------------------------------------------- B. CosmicGridMask (subtle coordinate reticle backdrop) */
export function CosmicGridMask({
  className,
  step = 48,
  opacity = 0.08,
}: {
  className?: string;
  step?: number;
  opacity?: number;
}) {
  const id = useId();
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      style={{
        maskImage: "radial-gradient(ellipse 72% 64% at 50% 48%, black 18%, transparent 82%)",
        WebkitMaskImage: "radial-gradient(ellipse 72% 64% at 50% 48%, black 18%, transparent 82%)",
      }}
    >
      <svg className="h-full w-full" style={{ opacity }}>
        <defs>
          <pattern id={id} width={step} height={step} patternUnits="userSpaceOnUse">
            <path d={`M ${step} 0 L 0 0 0 ${step}`} fill="none" stroke="rgba(242,244,248,0.55)" strokeWidth="0.6" />
            <circle cx="0" cy="0" r="1" fill="rgba(242,244,248,0.65)" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id})`} />
      </svg>
    </div>
  );
}

/* ---------------------------------------------------------------- C. FluidAuraStatGrid (Fluid Aura Stats pattern) */
export interface AuraStatItem {
  value?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  display?: string;
  unit?: string;
  label: string;
  detail: string;
  accent?: string;
  aura?: string;
}

export function FluidAuraStatGrid({
  items,
  active,
  className,
}: {
  items: AuraStatItem[];
  active: boolean;
  className?: string;
}) {
  return (
    <div className={cn("grid divide-y divide-white/10 border-y hairline md:grid-cols-3 md:divide-x md:divide-y-0", className)}>
      {items.map((it, i) => {
        const accent = it.accent ?? "var(--act-accent)";
        const aura = it.aura ?? "rgba(127,212,230,0.14)";
        return (
          <CosmicSpotlight
            key={it.label}
            color={aura}
            size={280}
            borderGlow={false}
            className="px-5 py-6 first:pl-0 md:px-7 md:first:pl-2 md:last:pr-2"
          >
            <motion.div
              initial={false}
              animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={{ duration: 0.7, delay: active ? 0.12 + i * 0.1 : 0, ease: [0.2, 0.8, 0.2, 1] }}
              className="space-y-2"
            >
              <div className="flex items-start gap-1.5">
                <span
                  className="display text-[clamp(36px,4.8vw,78px)] leading-[0.88] tracking-[-0.04em] tabular-nums"
                  style={{ color: accent }}
                >
                  {it.display !== undefined ? (
                    it.display
                  ) : (
                    <CountUp
                      value={it.value ?? 0}
                      active={active}
                      decimals={it.decimals ?? 0}
                      prefix={it.prefix ?? ""}
                      suffix={it.suffix ?? ""}
                      duration={1.9}
                    />
                  )}
                </span>
                {it.unit && (
                  <sup className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/55">
                    {it.unit}
                  </sup>
                )}
              </div>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink/82">{it.label}</div>
              <p className="max-w-[34ch] text-[12px] leading-relaxed text-ink/48">{it.detail}</p>
            </motion.div>
          </CosmicSpotlight>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------- D. AnimatedBeamFlow (explanatory schematic connector) */
export interface BeamNode {
  id: string;
  eyebrow: string;
  title: string;
  sub: string;
  accent?: string;
}

export function AnimatedBeamFlow({
  nodes,
  active,
  beamColor = "#7fd4e6",
  caption,
  className,
}: {
  nodes: BeamNode[];
  active: boolean;
  beamColor?: string;
  caption?: string;
  className?: string;
}) {
  const gradId = useId();
  return (
    <div className={cn("relative w-full py-2", className)}>
      <div className="relative grid gap-6 md:grid-cols-4">
        {/* Continuous horizontal beam track on desktop */}
        <svg
          aria-hidden
          className="pointer-events-none absolute left-0 right-0 top-[22px] hidden h-[2px] w-full overflow-visible md:block"
          preserveAspectRatio="none"
          viewBox="0 0 1000 2"
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={beamColor} stopOpacity="0" />
              <stop offset="50%" stopColor={beamColor} stopOpacity="0.95" />
              <stop offset="100%" stopColor={beamColor} stopOpacity="0" />
              <animate attributeName="x1" values="-40%;100%" dur="4.2s" repeatCount="indefinite" />
              <animate attributeName="x2" values="0%;140%" dur="4.2s" repeatCount="indefinite" />
            </linearGradient>
          </defs>
          <line x1="0" y1="1" x2="1000" y2="1" stroke="rgba(242,244,248,0.14)" strokeWidth="1" />
          {active && <line x1="0" y1="1" x2="1000" y2="1" stroke={`url(#${gradId})`} strokeWidth="2" />}
        </svg>

        {nodes.map((n, i) => {
          const c = n.accent ?? beamColor;
          return (
            <motion.div
              key={n.id}
              initial={false}
              animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.6, delay: active ? 0.1 + i * 0.1 : 0 }}
              className="relative z-10 flex flex-col gap-2"
            >
              <div className="flex items-center gap-3">
                <span
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full border bg-[#020307] font-mono text-[10px] tabular-nums"
                  style={{ borderColor: `${c}66`, color: c }}
                >
                  0{i + 1}
                </span>
                <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-ink/46">{n.eyebrow}</span>
              </div>
              <div className="display mt-1 text-[17px] text-ink">{n.title}</div>
              <p className="text-[12px] leading-relaxed text-ink/58">{n.sub}</p>
            </motion.div>
          );
        })}
      </div>
      {caption && (
        <div className="mt-4 font-mono text-[9px] uppercase tracking-[0.16em] text-ink/38">{caption}</div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- E. TextNarrativeReveal (calm documentary line reveal) */
export function TextNarrativeReveal({
  active,
  lines,
  delay = 0.15,
  className,
}: {
  active: boolean;
  lines: ReactNode[];
  delay?: number;
  className?: string;
}) {
  return (
    <div className={cn("space-y-3", className)}>
      {lines.map((line, i) => (
        <div key={i} className="overflow-hidden">
          <motion.div
            initial={false}
            animate={active ? { y: "0%", opacity: 1 } : { y: "100%", opacity: 0 }}
            transition={{ duration: 0.72, delay: active ? delay + i * 0.12 : 0, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {line}
          </motion.div>
        </div>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- F. EditorialColumnShowcase (magazine column pattern) */
export interface EditorialCol {
  index: string;
  title: string;
  body: ReactNode;
  accent?: string;
  meta?: string;
}

export function EditorialColumnShowcase({
  items,
  active,
  className,
}: {
  items: EditorialCol[];
  active: boolean;
  className?: string;
}) {
  return (
    <div className={cn("grid gap-6 md:grid-cols-3 md:gap-8", className)}>
      {items.map((col, i) => {
        const c = col.accent ?? "var(--act-accent)";
        return (
          <CosmicSpotlight
            key={col.index}
            color="rgba(242,244,248,0.06)"
            size={260}
            borderGlow={false}
            className="border-t pt-4"
          >
            <motion.div
              initial={false}
              animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{ duration: 0.65, delay: active ? 0.18 + i * 0.09 : 0 }}
              className="space-y-2"
            >
              <div className="flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.2em]">
                <span style={{ color: c }}>{col.index}</span>
                {col.meta && <span className="text-ink/38">{col.meta}</span>}
              </div>
              <div className="display text-[19px] text-ink">{col.title}</div>
              <div className="text-[12.5px] leading-relaxed text-ink/66">{col.body}</div>
            </motion.div>
          </CosmicSpotlight>
        );
      })}
    </div>
  );
}
