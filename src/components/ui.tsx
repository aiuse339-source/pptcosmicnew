/**
 * UI primitives. Patterns adapted (re-implemented, not copied) from the component ecosystems
 * named in the brief: ReactBits (SplitText, ShinyText, CountUp, Magnet, SpotlightCard, StarBorder),
 * 21st.dev (Flip Card, Border Beam, Magic Card) and Kokonut UI (Shimmer Text, glass surfaces).
 */
import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";
import { animate, motion, useMotionValue, useSpring } from "motion/react";
import { cn } from "@/utils/cn";
import { blip } from "@/audio/ambient";
import { REF_BY_ID } from "@/data/references";
import { GLOSSARY } from "@/data/glossary";
import { settings } from "@/state/store";

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("mono-label flex items-center gap-3", className)}>
      <span className="h-px w-8 bg-cyan/60" />
      <span>{children}</span>
    </div>
  );
}

/** Masked word/character reveal (ReactBits SplitText style). */
export function SplitHeading({
  text,
  active,
  className,
  delay = 0,
  by = "word",
  as: Tag = "h2",
}: {
  text: string;
  active: boolean;
  className?: string;
  delay?: number;
  by?: "word" | "char";
  as?: ElementType;
}) {
  const parts = by === "word" ? text.split(" ") : Array.from(text);
  return (
    <Tag className={className} aria-label={text}>
      {parts.map((p, i) => (
        <span
          key={i}
          aria-hidden
          className="inline-block overflow-hidden align-bottom"
          style={{ paddingBottom: "0.16em", marginBottom: "-0.16em" }}
        >
          <motion.span
            className="inline-block"
            initial={false}
            animate={{ y: active ? "0%" : "118%", opacity: active ? 1 : 0 }}
            transition={{
              duration: 0.95,
              delay: active ? delay + i * (by === "word" ? 0.075 : 0.03) : 0,
              ease: [0.2, 0.8, 0.2, 1],
            }}
          >
            {p === " " ? "\u00A0" : p}
          </motion.span>
          {by === "word" && i < parts.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </Tag>
  );
}

export function Reveal({
  active,
  delay = 0,
  y = 26,
  className,
  children,
}: {
  active: boolean;
  delay?: number;
  y?: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <motion.div
      className={className}
      initial={false}
      animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{ duration: 0.9, delay: active ? delay : 0, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Animated numerical counter (ReactBits CountUp style). */
export function CountUp({
  value,
  active,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 2.2,
  className,
}: {
  value: number;
  active: boolean;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fmt = (v: number) =>
      prefix + v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
    if (!active) {
      el.textContent = fmt(0);
      return;
    }
    const c = animate(0, value, { duration, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => (el.textContent = fmt(v)) });
    return () => c.stop();
  }, [active, value, decimals, prefix, suffix, duration]);
  return <span ref={ref} className={className} />;
}

export function Stat({
  value,
  label,
  active,
  decimals = 0,
  prefix,
  suffix,
  note,
}: {
  value: number;
  label: string;
  active: boolean;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  note?: string;
}) {
  return (
    <div className="min-w-0">
      <div className="display whitespace-nowrap text-[clamp(23px,2.5vw,38px)] text-ink tabular-nums">
        <CountUp value={value} active={active} decimals={decimals} prefix={prefix} suffix={suffix} />
      </div>
      <div className="mono-label mt-1.5 !text-[9.5px] !text-ink/55 leading-snug">{label}</div>
      {note && <div className="mt-0.5 text-[10.5px] text-ink/40 leading-snug">{note}</div>}
    </div>
  );
}

/** Magnetic hover wrapper (ReactBits Magnet). */
export function Magnetic({ children, strength = 0.32, className }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 240, damping: 15, mass: 0.35 });
  const sy = useSpring(y, { stiffness: 240, damping: 15, mass: 0.35 });
  return (
    <motion.div
      ref={ref}
      data-liquid="strong"
      className={cn("inline-block", className)}
      style={{ x: sx, y: sy }}
      onPointerMove={(e) => {
        const r = ref.current!.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

export function MagButton({
  children,
  onClick,
  variant = "ghost",
  className,
  title,
  pressed,
  disabled,
  ariaLabel,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "solid" | "ghost" | "icon";
  className?: string;
  title?: string;
  pressed?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
}) {
  return (
    <Magnetic strength={variant === "icon" ? 0.45 : 0.28}>
      <button
        type="button"
        title={title}
        aria-label={ariaLabel ?? title}
        aria-pressed={pressed}
        disabled={disabled}
        onClick={() => {
          blip(660);
          onClick?.();
        }}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors duration-300 disabled:opacity-30",
          variant === "solid" && "rounded-full bg-ink px-5 py-2.5 text-void hover:bg-cyan",
          variant === "ghost" &&
            "rounded-full border border-cyan/25 bg-white/[0.03] px-4 py-2 text-ink/80 hover:border-cyan/60 hover:text-cyan",
          variant === "icon" &&
            "h-9 w-9 rounded-full border border-cyan/20 bg-void/50 text-ink/75 hover:border-cyan/60 hover:text-cyan",
          pressed && "!border-cyan/70 !text-cyan",
          className
        )}
      >
        {children}
      </button>
    </Magnetic>
  );
}

/** Rotating conic "border beam" CTA (21st.dev Border Beam / ReactBits StarBorder). */
export function BeamButton({ children, onClick, className }: { children: ReactNode; onClick?: () => void; className?: string }) {
  return (
    <Magnetic>
      <button
        type="button"
        onClick={onClick}
        className={cn("group relative overflow-hidden rounded-full p-[1.5px]", className)}
      >
        <span
          className="absolute inset-[-160%] animate-[beam_3.6s_linear_infinite]"
          style={{ background: "conic-gradient(from 0deg, transparent 0 70%, #83e8ff 88%, #b79bff 96%, transparent)" }}
        />
        <span className="relative flex items-center gap-3 rounded-full bg-void px-7 py-3.5 font-mono text-[11.5px] uppercase tracking-[0.2em] text-ink transition-colors group-hover:bg-navy">
          {children}
        </span>
      </button>
    </Magnetic>
  );
}

/** Glass panel with pointer-tracking spotlight (ReactBits SpotlightCard / Magic Card). */
export function Panel({ children, className, strong }: { children: ReactNode; className?: string; strong?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      data-liquid={strong ? "strong" : undefined}
      onPointerMove={(e) => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
      className={cn("glass group relative overflow-hidden", className)}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: "radial-gradient(300px circle at var(--mx,50%) var(--my,50%), rgba(131,232,255,0.10), transparent 65%)" }}
      />
      <div className="relative h-full">{children}</div>
    </div>
  );
}

const TAGS = {
  observed: "border-cyan/40 text-cyan bg-cyan/[0.07]",
  inferred: "border-[#8AA2FF]/45 text-[#aebcff] bg-[#8AA2FF]/[0.07]",
  model: "border-nebula/60 text-[#c3a9ff] bg-nebula/[0.12]",
  debated: "border-amber/50 text-amber bg-amber/[0.07]",
  illustrative: "border-white/20 text-ink/65 bg-white/[0.04]",
} as const;
export type TagKind = keyof typeof TAGS;
export function Tag({ kind, children }: { kind: TagKind; children?: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-[3px] font-mono text-[9.5px] uppercase tracking-[0.14em]",
        TAGS[kind]
      )}
    >
      <span className="h-1 w-1 rounded-full bg-current" />
      {children ?? kind}
    </span>
  );
}

export function Slider({
  value,
  min,
  max,
  step = 0.01,
  onChange,
  label,
  display,
  color,
  onPointerDown,
}: {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  label: string;
  display?: string;
  color?: string;
  onPointerDown?: () => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <label className="block">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <span className="mono-label !text-ink/60">{label}</span>
        <span className="font-mono text-[11px] text-ink/85 tabular-nums">{display ?? value.toFixed(2)}</span>
      </div>
      <input
        type="range"
        className="cosmic"
        min={min}
        max={max}
        step={step}
        value={value}
        onPointerDown={onPointerDown}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{ ["--v" as string]: `${pct}%`, ["--c" as string]: color ?? "#83e8ff" } as React.CSSProperties}
      />
    </label>
  );
}

export function Toggle({ on, onChange, label, hint }: { on: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => {
        blip(on ? 440 : 740);
        onChange(!on);
      }}
      className="flex w-full items-center justify-between gap-4 text-left"
    >
      <span>
        <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-ink/80">{label}</span>
        {hint && <span className="block text-[11px] text-ink/45">{hint}</span>}
      </span>
      <span className={cn("relative h-[20px] w-[38px] shrink-0 rounded-full border transition-colors", on ? "border-cyan/70 bg-cyan/25" : "border-white/20 bg-white/5")}>
        <span className={cn("absolute top-[2px] h-[14px] w-[14px] rounded-full transition-all", on ? "left-[20px] bg-cyan shadow-[0_0_10px_#83e8ff]" : "left-[2px] bg-ink/60")} />
      </span>
    </button>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
}) {
  return (
    <div className={cn("inline-flex rounded-full border border-cyan/20 bg-void/50 p-[3px]", className)} role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={value === o.value}
          onClick={() => {
            blip(520);
            onChange(o.value);
          }}
          className={cn(
            "rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-all duration-300",
            value === o.value ? "bg-cyan text-void shadow-[0_0_18px_rgba(131,232,255,0.45)]" : "text-ink/60 hover:text-ink"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function SourceNote({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("font-mono text-[9.5px] leading-relaxed tracking-wide text-ink/42", className)}>{children}</p>;
}

/** Small, clickable inline source citation linking directly to the verified paper or institution. */
export function Cite({ id, label }: { id: string; label?: string }) {
  const ref = REF_BY_ID[id];
  if (!ref) return null;
  return (
    <a
      href={ref.url}
      target="_blank"
      rel="noreferrer noopener"
      title={`${ref.title} — ${ref.by}`}
      className="ml-1 inline-flex items-center whitespace-nowrap font-mono text-[9.5px] tracking-wide text-cyan/75 underline decoration-cyan/30 underline-offset-2 transition-colors hover:text-cyan hover:decoration-cyan"
    >
      [{label ?? ref.label}]
    </a>
  );
}

/** Interactive scientific term trigger opening the GlossaryModal explanation popup. */
export function Term({ id, children }: { id: string; children: ReactNode }) {
  const entry = GLOSSARY[id];
  if (!entry) return <>{children}</>;
  return (
    <button
      type="button"
      onClick={() => settings.set({ glossaryTerm: id })}
      title={`Learn more: ${entry.term}`}
      className="inline cursor-pointer border-b border-dotted border-cyan/55 text-ink transition-colors hover:border-cyan hover:text-cyan"
    >
      {children}
    </button>
  );
}

/** 3D flip card with pointer tilt + spring flip (21st.dev Flip Card / Kokonut Flick Card). */
export function FlipCard({
  front,
  back,
  className,
  onFlip,
  label,
}: {
  front: ReactNode;
  back: ReactNode;
  className?: string;
  onFlip?: (flipped: boolean) => void;
  label: string;
}) {
  const [flipped, setFlipped] = useState(false);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 140, damping: 16 });
  const sry = useSpring(ry, { stiffness: 140, damping: 16 });
  const toggle = () => {
    blip(flipped ? 480 : 700);
    setFlipped((f) => {
      onFlip?.(!f);
      return !f;
    });
  };
  return (
    <div className={cn("flip-scene", className)}>
      <motion.div
        role="button"
        tabIndex={0}
        aria-label={label}
        aria-pressed={flipped}
        data-liquid="strong"
        className="preserve-3d h-full w-full cursor-pointer"
        style={{ rotateX: srx, rotateY: sry }}
        onKeyDown={(e) => {
          if (e.key === "Enter") toggle();
        }}
        onClick={toggle}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          ry.set(((e.clientX - r.left) / r.width - 0.5) * 12);
          rx.set(-((e.clientY - r.top) / r.height - 0.5) * 12);
        }}
        onPointerLeave={() => {
          rx.set(0);
          ry.set(0);
        }}
      >
        <motion.div
          className="preserve-3d relative h-full w-full"
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 70, damping: 13, mass: 0.9 }}
        >
          <div className="backface-hidden absolute inset-0">{front}</div>
          <div className="backface-hidden absolute inset-0" style={{ transform: "rotateY(180deg)" }}>
            {back}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

const ICONS: Record<string, string> = {
  up: "M6 15l6-6 6 6",
  down: "M6 9l6 6 6-6",
  sound: "M4 9v6h4l5 4V5L8 9H4zm12.5 3a4 4 0 00-2-3.4v6.8a4 4 0 002-3.4zM15 4.3v2.1a7 7 0 010 11.2v2.1a9 9 0 000-15.4z",
  mute: "M4 9v6h4l5 4V5L8 9H4zm12 .6L17.4 11 19.8 8.6 21.2 10 18.8 12.4 21.2 14.8 19.8 16.2 17.4 13.8 15 16.2 13.6 14.8 16 12.4 13.6 10z",
  full: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
  exit: "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5",
  menu: "M4 7h16M4 12h16M4 17h10",
  gear: "M12 15.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7zm7.4-2.5l1.6 1.2-1.6 2.8-1.9-.7a7 7 0 01-1.6.9L15.5 19h-3.2l-.4-1.8a7 7 0 01-1.6-.9l-1.9.7-1.6-2.8L8.4 13a7 7 0 010-2L6.8 9.8l1.6-2.8 1.9.7a7 7 0 011.6-.9l.4-1.8h3.2l.4 1.8a7 7 0 011.6.9l1.9-.7 1.6 2.8L19.4 11a7 7 0 010 2z",
  close: "M6 6l12 12M18 6L6 18",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  reset: "M4 12a8 8 0 108-8M4 4v5h5",
  play: "M8 5v14l11-7z",
  pause: "M7 5h3v14H7zM14 5h3v14h-3z",
  flip: "M4 8h13l-3-3M20 16H7l3 3",
  left: "M15 6l-6 6 6 6",
  right: "M9 6l6 6-6 6",
  present: "M3 5h18v12H3zM8 21h8M12 17v4",
  quiz: "M9 9a3 3 0 115.1 2.1c-.8.7-1.6 1.2-1.6 2.4V14M12 18h.01M12 22a10 10 0 100-20 10 10 0 000 20z",
  info: "M12 16v-4M12 8h.01M12 22a10 10 0 100-20 10 10 0 000 20z",
};
export function Icon({ name, size = 16, className }: { name: keyof typeof ICONS | string; size?: number; className?: string }) {
  const filled = name === "sound" || name === "mute" || name === "play" || name === "pause" || name === "gear";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke={filled ? "none" : "currentColor"}
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d={ICONS[name]} />
    </svg>
  );
}
