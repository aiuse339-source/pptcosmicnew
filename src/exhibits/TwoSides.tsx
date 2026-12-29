/**
 * THE TWO SIDES OF COSMIC DARKNESS — the signature interaction.
 * A full-screen split environment. Left: a cosmic void (an under-dense region with a glowing
 * cyan boundary, sparse galaxies and filaments wrapped around it). Right: a black hole (a real
 * point-mass lens applied to a procedural starfield, plus a Doppler-beamed accretion disk).
 *
 * Each side owns its own panel (sized to its share of the split) and its own canvas, so both
 * visualisations are always centred inside their visible area — never clipped by the divider.
 *
 * The lens uses β = θ(1 − θE²/|θ|²) per star — the standard thin-lens mapping — so the Einstein
 * ring and the brightening of images are physical, not decorative.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { animate as anime } from "animejs";
import { Reveal, Tag } from "@/components/ui";
import { useCanvasLoop } from "@/lib/hooks";
import { clamp, lerp, mulberry32, smooth } from "@/lib/rng";
import { settings } from "@/state/store";

type Side = "void" | "abyss" | "split";
type PanelSide = "void" | "abyss";

const VOID_FACTS = [
  ["Scale", "tens to hundreds of millions of light-years"],
  ["Density", "≲ 20% of the cosmic mean; can be 80% emptier"],
  ["What's there", "sparse dwarf galaxies, diffuse gas, dark matter, radiation"],
  ["Formation", "gravity drained the region over billions of years"],
  ["Spacetime", "completely ordinary — no horizon, nothing to fall into"],
];
const ABYSS_FACTS = [
  ["Scale", "stellar: ~10–100 km · supermassive: billions of km"],
  ["Density", "most of the mass inside a region smaller than a city"],
  ["What's there", "curved spacetime; light inside cannot get out"],
  ["Formation", "collapsing massive stars, or mergers/growth in galactic centres"],
  ["Spacetime", "bounded by an event horizon: a one-way causal boundary"],
];

export default function TwoSides({ active }: { active: boolean }) {
  const reduced = settings.use((s) => s.reducedMotion);
  const [side, setSide] = useState<Side>("split");
  const [panel, setPanel] = useState<PanelSide>("void");
  const [split, setSplit] = useState(0.5); // state so the divider actually moves on drag/animation
  const anim = useRef<{ pause: () => void } | null>(null);
  const focus = useRef({ void: 0.35, abyss: 0.4 });
  const dragging = useRef(false);

  // transition between environments: interpolate the divider and each side's focus
  useEffect(() => {
    anim.current?.pause();
    const obj = { v: split, a: focus.current.void, b: focus.current.abyss };
    const goals = { v: side === "void" ? 0.84 : side === "abyss" ? 0.16 : 0.5, a: side === "void" ? 1 : side === "abyss" ? 0.15 : 0.35, b: side === "abyss" ? 1 : side === "void" ? 0.15 : 0.4 };
    anim.current = anime(obj, {
      ...goals,
      duration: reduced ? 400 : 1400,
      ease: "inOutCubic",
      onUpdate: () => {
        setSplit(obj.v);
        focus.current.void = obj.a;
        focus.current.abyss = obj.b;
      },
    });
    return () => anim.current?.pause();
    // NOTE: deliberately NOT depending on `split` — otherwise every setSplit() would pause and
    // restart this animation at t≈0, which stalls the divider (inOutCubic barely moves at t=0).
  }, [side, reduced]); // eslint-disable-line react-hooks/exhaustive-deps

  const stars = useMemo(() => {
    const r = mulberry32(21);
    return Array.from({ length: 900 }, () => ({ x: r(), y: r(), b: 0.3 + Math.pow(r(), 1.6) * 0.7, s: 0.6 + r() * 1.6 }));
  }, []);
  const bgStars = useMemo(() => {
    const r = mulberry32(88);
    return Array.from({ length: 420 }, () => ({ x: r(), y: r(), z: 0.2 + r() * 0.8, b: 0.18 + r() * 0.5, s: 0.6 + r() * 1.3 }));
  }, []);
  const galaxies = useMemo(() => {
    const r = mulberry32(44);
    return Array.from({ length: 260 }, () => ({ x: r(), y: r(), z: 0.25 + r() * 0.75, warm: r() < 0.35, sz: 0.7 + r() * 1.7 }));
  }, []);
  const filaments = useMemo(() => {
    const r = mulberry32(7);
    // smooth, physically plausible threads: each filament gets one base height, amplitude,
    // frequency and phase — the points are sampled from that curve (not random per point).
    return Array.from({ length: 7 }, () => {
      const base = r() < 0.5 ? 0.12 + r() * 0.26 : 0.62 + r() * 0.26; // hug the top / bottom bands
      const amp = 0.02 + r() * 0.06;
      const freq = 1.4 + r() * 2.6;
      const phase = r() * Math.PI * 2;
      return {
        pts: Array.from({ length: 40 }, (_, i) => {
          const u = i / 39;
          return [u, base + Math.sin(u * freq * Math.PI * 2 + phase) * amp + Math.sin(u * 11 + phase) * amp * 0.35] as [number, number];
        }),
        depth: 0.3 + r() * 0.6,
      };
    });
  }, []);

  /* -------------------------------------------------- LEFT: the void */
  const voidDraw = ({ ctx, w, h, t }: { ctx: CanvasRenderingContext2D; w: number; h: number; t: number }) => {
    if (w < 4 || h < 4) return;
    const f = focus.current.void;
    ctx.clearRect(0, 0, w, h);

    // deep background (opaque so the section reads as its own region of the Universe)
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#04060f");
    g.addColorStop(0.55, "#05081a");
    g.addColorStop(1, "#070b1c");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.52;
    const cy = h * 0.5;
    const R = Math.min(w, h) * lerp(0.34, 0.44, f); // radius of the under-dense region
    const drift = reduced ? 0 : t;

    // background stars (parallax by depth)
    ctx.globalCompositeOperation = "lighter";
    for (const s of bgStars) {
      const x = ((s.x * w - drift * s.z * 7) % (w + 40) + w + 40) % (w + 40) - 20;
      const y = s.y * h;
      ctx.fillStyle = `rgba(200,220,255,${s.b * (0.5 + 0.5 * s.z)})`;
      ctx.fillRect(x, y, s.s, s.s);
    }

    // 1 · the void interior: emptier and darker than its surroundings
    const inner = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.16);
    inner.addColorStop(0, "rgba(2,4,12,0.92)");
    inner.addColorStop(0.7, "rgba(4,7,20,0.6)");
    inner.addColorStop(1, "rgba(37,75,130,0)");
    ctx.fillStyle = inner;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.16, 0, 7);
    ctx.fill();

    // 2 · glowing cyan boundary where matter has piled up on the void's wall
    ctx.shadowColor = "rgba(131,232,255,0.9)";
    ctx.shadowBlur = 16 + 14 * f;
    ctx.strokeStyle = `rgba(131,232,255,${0.34 + 0.4 * f})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, 7);
    ctx.stroke();
    // outer blue-violet wall (depth)
    ctx.shadowBlur = 8;
    ctx.strokeStyle = `rgba(112,80,184,${0.24 + 0.3 * f})`;
    ctx.lineWidth = 1;
    ctx.setLineDash([7, 11]);
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.14, 0, 7);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.shadowBlur = 0;

    // 3 · filaments wrapped around the void (already generated in the top/bottom bands)
    filaments.forEach((fl) => {
      const alpha = 0.12 + 0.42 * f * fl.depth;
      ctx.strokeStyle = `rgba(120,150,255,${alpha})`;
      ctx.lineWidth = 1 + fl.depth * 2.4;
      ctx.beginPath();
      fl.pts.forEach(([px, py], k) => {
        const x = ((px * w - drift * (7 + fl.depth * 12)) % (w + 200)) - 100;
        const y = py * h;
        k === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.stroke();
      // a brighter core thread so they read as cosmic filaments, not lines
      ctx.strokeStyle = `rgba(131,232,255,${alpha * 0.5})`;
      ctx.lineWidth = 0.7;
      ctx.stroke();
    });

    // 4 · sparse galaxies: plenty on the walls, almost none inside the void
    const count = Math.round(galaxies.length * lerp(1, 0.5, f));
    for (let i = 0; i < count; i++) {
      const gl = galaxies[i];
      const depth = gl.z;
      const x = ((gl.x * w - drift * depth * 10) % (w + 120) + w + 120) % (w + 120) - 60;
      const y = ((gl.y * h + Math.sin(t * 0.35 + i) * 4) % (h + 60) + h + 60) % (h + 60) - 30;
      const d = Math.hypot(x - cx, y - cy) / R;
      const inside = d < 1;
      if (inside && i % 3 === 0) continue; // most void galaxies simply aren't there
      const a = (0.25 + 0.6 * depth) * (inside ? 0.16 : 1) * (1 - 0.25 * f);
      if (a < 0.03) continue;
      const c = gl.warm ? `rgba(255,225,180,${a})` : `rgba(175,205,255,${a})`;
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(x, y, gl.sz * depth * 1.6, 0, 7);
      ctx.fill();
      ctx.fillStyle = gl.warm ? `rgba(255,215,160,${a * 0.16})` : `rgba(150,190,255,${a * 0.16})`;
      ctx.beginPath();
      ctx.arc(x, y, gl.sz * depth * 7, 0, 7);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";

    // 5 · scale bar (the void's enormous size, in millions of light-years)
    const barW = Math.min(w * 0.3, 150);
    const bx = 18;
    const by = h - 26;
    if (w > 430) {
      // caption lives top-right so it never collides with the chapter HUD at top-left
      ctx.fillStyle = "rgba(245,247,255,0.34)";
      ctx.textAlign = "right";
      ctx.fillText("SIMULATED VOID · NOT SURVEY DATA", w - 18, 22);
      ctx.textAlign = "left";
    }
    ctx.strokeStyle = "rgba(131,232,255,0.65)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + barW, by);
    ctx.moveTo(bx, by - 4);
    ctx.lineTo(bx, by + 4);
    ctx.moveTo(bx + barW, by - 4);
    ctx.lineTo(bx + barW, by + 4);
    ctx.stroke();
    ctx.fillStyle = "rgba(131,232,255,0.8)";
    ctx.font = "9.5px 'IBM Plex Mono', monospace";
    ctx.textAlign = "left";
    ctx.fillText(`${Math.round((barW / R) * 60)} MLY ACROSS THE VOID`, bx, by - 9);
  };

  /* -------------------------------------------------- RIGHT: the abyss */
  const abyssDraw = ({ ctx, w, h, t }: { ctx: CanvasRenderingContext2D; w: number; h: number; t: number }) => {
    if (w < 4 || h < 4) return;
    const f = focus.current.abyss;
    ctx.fillStyle = "#000005";
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.46;
    // sized so the whole disk fits inside the panel (disk outer radius = R * 3.1)
    const R = Math.min(w, h) * lerp(0.095, 0.125, f);
    const thetaE = R / 0.62; // Einstein radius (thin-lens relation kept from the shadow)
    const rDisk = R * 3.1;

    // atmospheric illumination around the hole
    ctx.globalCompositeOperation = "lighter";
    const glow = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 6.5);
    glow.addColorStop(0, `rgba(255,150,60,${0.22 * f + 0.06})`);
    glow.addColorStop(0.35, `rgba(190,90,40,${0.1 * f})`);
    glow.addColorStop(1, "rgba(60,30,80,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // background stars through the point-mass lens (β = θ(1 − θE²/|θ|²))
    for (const s of stars) {
      const bx = s.x * w;
      const by = s.y * h;
      const dx = bx - cx;
      const dy = by - cy;
      const r2 = dx * dx + dy * dy;
      const k = 1 - (thetaE * thetaE) / Math.max(r2, 1);
      const ix = cx + dx * k;
      const iy = cy + dy * k;
      const rr = Math.sqrt(r2);
      const magn = 1 + 2.2 * Math.exp(-Math.pow((rr - thetaE) / (thetaE * 0.5), 2));
      const a = clamp(s.b * magn * 0.95, 0, 1);
      if (a < 0.03) continue;
      ctx.fillStyle = `rgba(235,242,255,${a})`;
      ctx.fillRect(ix, iy, s.s, s.s);
    }

    // Accretion disk — true annulus SECTORS (fill, not stroke).
    // Stroking an arc with lineWidth ≈ radius draws radial pie-wedges, not a ring; filling the
    // region between two arcs gives a continuous glowing disk with Doppler-beamed brightness.
    const a01 = (a: number) => Math.max(0, Math.min(1, a));
    const seg = 120;
    const rot = reduced ? 0 : t * 0.3;
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * Math.PI * 2 + rot;
      const a1 = a0 + (Math.PI * 2) / seg + 0.004;
      const beam = a01(0.45 + 0.55 * (1 + 1.15 * Math.sin(a0)) * 0.5); // approaching side brighter
      const wob = 0.88 + 0.18 * Math.sin(a0 * 5 + t * 1.7);
      const r0 = rDisk * 0.42;
      const r1 = rDisk * wob;
      const gr = ctx.createRadialGradient(cx, cy, r0, cx, cy, r1);
      const hot = i / seg;
      gr.addColorStop(0, `rgba(255,255,255,${(0.72 * beam * f).toFixed(3)})`);
      gr.addColorStop(0.35, `rgba(255,${Math.round(178 - 58 * hot)},95,${(0.5 * beam * f).toFixed(3)})`);
      gr.addColorStop(1, "rgba(255,96,24,0)");
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(cx, cy, r1, a0, a1);
      ctx.arc(cx, cy, r0, a1, a0, true);
      ctx.closePath();
      ctx.fill();
    }
    // white-hot inner edge (thin — safe to stroke)
    ctx.strokeStyle = `rgba(255,250,242,${(0.85 * f).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.4, R * 0.07);
    ctx.beginPath();
    ctx.arc(cx, cy, rDisk * 0.44, 0, Math.PI * 2);
    ctx.stroke();

    // orbiting sparks — subtle particle motion in the disk plane
    for (let i = 0; i < 26; i++) {
      const rr = rDisk * (0.45 + ((i * 37) % 100) / 160);
      const a0 = (i / 26) * Math.PI * 2 + (reduced ? 0 : t * (0.5 + (i % 5) * 0.12));
      const beam = 1 + 1.1 * Math.sin(a0);
      const x = cx + Math.cos(a0) * rr;
      const y = cy + Math.sin(a0) * rr * 0.34; // seen at a shallow angle
      ctx.fillStyle = `rgba(255,240,220,${0.5 * beam * f})`;
      ctx.fillRect(x, y, 1.6, 1.6);
    }

    // lensed image of the disk's far side, bent over the top of the hole
    ctx.strokeStyle = `rgba(255,214,165,${0.6 * f})`;
    ctx.lineWidth = Math.max(1.6, R * 0.16);
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.18, Math.PI * 1.07, Math.PI * 1.93);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255,190,140,${0.35 * f})`;
    ctx.lineWidth = Math.max(1, R * 0.09);
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.42, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();

    ctx.globalCompositeOperation = "source-over";
    // the silhouette: event-horizon shadow + photon ring
    ctx.fillStyle = "#000005";
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, 7);
    ctx.fill();
    ctx.shadowColor = "rgba(255,230,200,0.9)";
    ctx.shadowBlur = 12;
    ctx.strokeStyle = `rgba(255,236,214,${0.9 * f})`;
    ctx.lineWidth = Math.max(1.4, R * 0.07);
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.03, 0, 7);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // labels (only when the panel is wide enough for them to stay inside the viewport)
    if (w > 460) {
      ctx.font = "9.5px 'IBM Plex Mono', monospace";
      ctx.textAlign = "left";
      ctx.fillStyle = "rgba(255,193,107,0.9)";
      ctx.fillText("EVENT HORIZON", cx + R * 1.5, cy + R * 1.9);
      ctx.fillStyle = "rgba(131,232,255,0.75)";
      ctx.textAlign = "right";
      ctx.fillText("ACCRETION DISK", cx - rDisk * 0.75, cy + rDisk * 0.9);
      ctx.textAlign = "right";
      ctx.fillStyle = "rgba(245,247,255,0.34)";
      ctx.fillText("POINT-MASS LENS · SCHEMATIC", w - 18, h - 16);
      ctx.textAlign = "left";
    }
  };

  // the two hooks return refs — they MUST be the refs attached to the canvases
  const leftRef = useCanvasLoop(voidDraw, active);
  const rightRef = useCanvasLoop(abyssDraw, active);

  const setFrom = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    anim.current?.pause();
    setSplit(clamp((e.clientX - r.left) / r.width, 0.1, 0.9));
  };

  const facts = panel === "void" ? VOID_FACTS : ABYSS_FACTS;
  const voidTextOn = smooth(0.26, 0.42, split);
  const abyssTextOn = smooth(0.26, 0.42, 1 - split);

  return (
    <div className="absolute inset-0 overflow-hidden" data-liquid="strong">
      {/* LEFT panel — occupies [0, split] of the viewport, so its content is never clipped */}
      <div className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${split * 100}%` }}>
        <canvas ref={leftRef} className="block h-full w-full" aria-label="Cosmic void environment" />
      </div>
      {/* RIGHT panel — occupies [split, 1] */}
      <div className="absolute inset-y-0 right-0 overflow-hidden" style={{ width: `${(1 - split) * 100}%` }}>
        <canvas ref={rightRef} className="block h-full w-full" aria-label="Black hole environment" />
      </div>

      {/* descriptions sit above the panels and fade with their side's width — never clipped */}
      <div className="pointer-events-none absolute left-[4vw] top-[34vh] w-[min(30vw,340px)] min-w-[170px] transition-opacity duration-300 sm:top-[15vh]" style={{ opacity: voidTextOn }}>
        <Reveal active={active} delay={0.4}>
          <Tag kind="observed">The void</Tag>
          <div className="display mt-2 text-[clamp(22px,2.7vw,42px)] text-ink drop-shadow-[0_2px_18px_rgba(3,4,10,0.95)]">Where matter is scarce</div>
          <p className="mt-2 max-w-[34ch] text-[12.5px] leading-relaxed text-ink/75 drop-shadow-[0_1px_10px_rgba(3,4,10,0.95)]">Enormous under-dense regions of the cosmic web. Ordinary spacetime — no horizon, nothing to fall into.</p>
        </Reveal>
      </div>
      <div className="pointer-events-none absolute right-[4vw] top-[34vh] w-[min(30vw,340px)] min-w-[170px] text-right transition-opacity duration-300 sm:top-[15vh]" style={{ opacity: abyssTextOn }}>
        <Reveal active={active} delay={0.55}>
          <Tag kind="debated">The abyss</Tag>
          <div className="display mt-2 text-[clamp(22px,2.7vw,42px)] text-ink drop-shadow-[0_2px_18px_rgba(3,4,10,0.95)]">Where gravity wins</div>
          <p className="ml-auto mt-2 max-w-[34ch] text-[12.5px] leading-relaxed text-ink/75 drop-shadow-[0_1px_10px_rgba(3,4,10,0.95)]">A region of spacetime bounded by an event horizon. Light that crosses it cannot come back.</p>
        </Reveal>
      </div>

      {/* divider — sits on the seam between the two panels */}
      <div className="absolute inset-y-0 w-px bg-gradient-to-b from-transparent via-cyan/70 to-transparent" style={{ left: `${split * 100}%` }} onPointerDown={(e) => { dragging.current = true; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }} onPointerMove={(e) => dragging.current && setFrom(e)} onPointerUp={() => (dragging.current = false)} />
      <div className="absolute top-1/2 h-14 w-14 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize rounded-full border border-[var(--act-accent)]/55 bg-void/92" style={{ left: `${split * 100}%` }} onPointerDown={(e) => { dragging.current = true; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }} onPointerMove={(e) => dragging.current && setFrom(e)} onPointerUp={() => (dragging.current = false)} role="separator" aria-label="Drag to resize the two environments" aria-valuenow={Math.round(split * 100)} aria-valuemin={10} aria-valuemax={90}>
        <div className="grid h-full place-items-center font-mono text-[9px] tracking-widest text-cyan">↔</div>
      </div>

      {/* controls */}
      <div className="absolute inset-x-0 bottom-[118px] flex flex-col items-center gap-3 px-6">
        <div className="flex flex-wrap justify-center gap-2">
          {(["void", "split", "abyss"] as const).map((s) => (
            <button key={s} onClick={() => { setSide(s); setPanel(s === "split" ? "void" : s); }} aria-pressed={side === s} className={`rounded-full border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] transition-all ${side === s ? "border-cyan bg-cyan text-void shadow-[0_0_24px_rgba(131,232,255,0.45)]" : "border-white/20 bg-void/70 text-ink/70 hover:border-white/50"}`}>
              {s === "void" ? "Enter the void" : s === "abyss" ? "Enter the abyss" : "Both"}
            </button>
          ))}
        </div>
        <div className="glass flex w-[min(760px,92vw)] items-start gap-4 !rounded-2xl px-5 py-3.5">
          <div className="min-w-0 flex-1">
            <div className="mono-label !text-[9.5px]">{panel === "void" ? "Cosmic void · under-dense region" : "Black hole · event horizon"}</div>
            <ul className="mt-1.5 grid gap-x-4 gap-y-1 sm:grid-cols-2">
              {facts.map(([k, v]) => (
                <li key={k} className="flex gap-2 text-[11.5px] leading-snug text-ink/75"><span className="shrink-0 text-cyan">{k}</span><span className="text-ink/55">{v}</span></li>
              ))}
            </ul>
          </div>
          <div className="hidden w-px self-stretch bg-white/10 sm:block" />
          <div className="hidden max-w-[235px] shrink-0 text-[11.5px] leading-snug text-ink/70 sm:block">
            <span className="text-amber">Not opposites.</span> Both obey general relativity, yet in vastly different regimes: weak-field expanding space versus extreme strong-field curvature — see section 17.
          </div>
        </div>
      </div>
      <div className="pointer-events-none absolute bottom-[96px] left-1/2 -translate-x-1/2 font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink/40">drag the divider · choose a side</div>
    </div>
  );
}
