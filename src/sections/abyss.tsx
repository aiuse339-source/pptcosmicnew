import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { settings, useActive, useSectionState } from "@/state/store";
import { Head, Page, P, type SectionProps } from "./shell";
import { Cite, Icon, MagButton, Reveal, Segmented, Slider, SourceNote, Stat, Tag, Term } from "@/components/ui";
import { DataStoryHeader, FullBleedSlide, TimelineRail } from "@/components/SlideLayouts";
import { SceneBox } from "@/scenes/SceneBox";
import { OrbitRig, useOrbit } from "@/scenes/orbit";
import { useCanvasLoop } from "@/lib/hooks";
import { clamp, lerp, mulberry32, smooth } from "@/lib/rng";
import { MassChart, HawkingChart } from "@/charts/charts";
import { BlackHole, PhotonPaths, makeStarTexture, rsKm, useScreenAnchor, BHLabel } from "@/scenes/blackhole";
import { cn } from "@/utils/cn";

const SpacetimeWell = lazy(() => import("@/scenes/SpacetimeWell"));

/* ================================================================== shared 3D hole */
function BHGroup({ rs = 1, jet = false, diskBoost = 1, showPaths = false, labels = false }: { rs?: number; jet?: boolean; diskBoost?: number; showPaths?: boolean; labels?: boolean }) {
  const tex = useMemo(() => makeStarTexture(1024, 3), []);
  const { anchor, einstein } = useScreenAnchor({ x: 0, y: 0, z: 0 }, rs);
  return (
    <>
      <BlackHole rs={rs} jet={jet} diskBoost={diskBoost} lensTex={tex} lensCenter={anchor} lensEinstein={einstein} lensOpacity={1} />
      <PhotonPaths rs={rs} show={showPaths} />
      {labels && (
        <>
          <BHLabel position={[-6.4 * rs, 1.6 * rs, 0]}>Event horizon · r = Rₛ</BHLabel>
          <BHLabel position={[6.2 * rs, 3.4 * rs, 0]} tone="cyan">Photon region · 1.5 Rₛ</BHLabel>
          <BHLabel position={[0, -4.8 * rs, 0]}>Shadow · ≈2.6 Rₛ</BHLabel>
          <BHLabel position={[9.6 * rs, -2.6 * rs, 0]} tone="amber">Accretion disk</BHLabel>
          {jet && <BHLabel position={[0, 11 * rs, 0]} tone="violet">Relativistic jets</BHLabel>}
        </>
      )}
    </>
  );
}

/** 2D fallback when WebGL is unavailable or disabled. */
function BH2D({ caption }: { caption?: string }) {
  const ref = useCanvasLoop(({ ctx, w, h, t }) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#020307";
    ctx.fillRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h * 0.48;
    const R = Math.min(w, h) * 0.13;
    const r = mulberry32(5);
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 420; i++) {
      const bx = r() * w;
      const by = r() * h;
      const dx = bx - cx;
      const dy = by - cy;
      const r2 = dx * dx + dy * dy;
      const k = 1 - (R * R * 6) / Math.max(r2, 1);
      const a = 0.5 * (0.3 + r() * 0.7) * (1 + 1.6 * Math.exp(-Math.pow((Math.sqrt(r2) - R * 2.45) / (R * 0.6), 2)));
      ctx.fillStyle = `rgba(235,242,255,${clamp(a, 0, 1)})`;
      ctx.fillRect(cx + dx * k, cy + dy * k, 1.4, 1.4);
    }
    const seg = 80;
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * Math.PI * 2 + t * 0.3;
      const beam = 1 + 1.1 * Math.sin(a0);
      ctx.strokeStyle = `rgba(255,${170 - 40 * (i / seg)},90,${0.16 * beam})`;
      ctx.lineWidth = R * 0.5;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 2.4, a0, a0 + 0.08);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#020307";
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, 7);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,230,200,0.8)";
    ctx.lineWidth = Math.max(1, R * 0.06);
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.05, 0, 7);
    ctx.stroke();
    ctx.fillStyle = "rgba(245,247,255,0.5)";
    ctx.font = "10px 'IBM Plex Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText("2D SCHEMATIC — ENABLE 3D FOR THE LENSED VIEW", w / 2, h - 16);
    if (caption) {
      ctx.fillStyle = "rgba(245,247,255,0.35)";
      ctx.textAlign = "left";
      ctx.fillText(caption, 12, 20);
    }
  }, true);
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}

function OrbitRigInline({ state }: { state: ReturnType<typeof useOrbit>["state"] }) {
  return <OrbitRig state={state} />;
}

/* ================================================================== 10 · What Is a Black Hole? (Layout A: Full-Bleed Cinematic Hero) */
export function S10({ index }: SectionProps) {
  const active = useActive(index);
  const { state: orbit, ref } = useOrbit({ dist: 72, goalDist: 72, minDist: 14, maxDist: 90, auto: 0.045, pitch: 0.16, yaw: 0.85 });
  useEffect(() => {
    if (!active) {
      orbit.dist = 72;
      orbit.goalDist = 72;
      return;
    }
    const id = setTimeout(() => {
      orbit.goalDist = 28;
    }, 850);
    return () => clearTimeout(id);
  }, [active, orbit]);

  return (
    <FullBleedSlide
      scrim="left"
      background={
        <div ref={ref} data-liquid="strong" className="relative h-full w-full bg-[#020307]">
          <SceneBox
            index={index}
            className="absolute inset-0"
            camera={{ fov: 44, position: [0, 0, 72] }}
            fallback={<BH2D caption="Black hole · Schwarzschild" />}
          >
            <OrbitRigInline state={orbit} />
            <BHGroup rs={1} diskBoost={1.12} />
          </SceneBox>
        </div>
      }
    >
      <div className="pointer-events-auto max-w-[490px] space-y-5">
        <Head index={index} active={active} title="What Is a Black Hole?" />
        <P active={active} delay={0.35}>
          A region of spacetime where gravity is so strong that <strong>nothing inside the event horizon can escape</strong> — not light, not signals, not matter. At distance, it pulls identically to a star of the same mass under <Term id="general-relativity">general relativity</Term>.
        </P>
        <Reveal active={active} delay={0.55} className="border-l-2 border-amber/65 pl-4">
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-amber">Schwarzschild Radius</div>
          <div className="display mt-1 text-[clamp(24px,2.8vw,38px)] text-ink">Rₛ = 2GM / c²</div>
          <div className="mt-1 text-[12px] text-ink/55">
            One-way causal boundary, not a physical tear in space <Cite id="schwarzschild1916" />.
          </div>
        </Reveal>
        <Reveal active={active} delay={0.75}>
          <Tag kind="illustrative">Interactive 3D · Drag to orbit · Ctrl+scroll to zoom</Tag>
        </Reveal>
      </div>

      <Reveal active={active} delay={0.65} className="pointer-events-auto flex flex-wrap items-end justify-between gap-6 border-t hairline pt-4">
        <div className="grid grid-cols-3 gap-6 sm:gap-12">
          <Stat active={active} value={2.95} decimals={2} suffix=" km" label="Rₛ of 1 M☉" />
          <Stat active={active} value={8.9} decimals={1} suffix=" mm" label="Rₛ of Earth" />
          <Stat active={active} value={21.2} decimals={1} suffix=" M☉" label="Cygnus X-1" note="Miller-Jones+ 2021" />
        </div>
        <div className="hidden max-w-[300px] text-right font-mono text-[9.5px] leading-relaxed text-ink/48 lg:block">
          Lensed starfield &amp; Doppler-beamed disk schematic <Cite id="cygx1" />
        </div>
      </Reveal>
    </FullBleedSlide>
  );
}

/* ================================================================== 11 · How Are Black Holes Born? (Layout H: Cinematic Scientific Timeline) */
const BIRTH = [
  { short: "Massive star", time: "millions of yr", title: "Massive star", metric: "mass & history", body: "Fuses hydrogen into heavier onion-like shells. No universal threshold (such as 20–25 M☉) applies: fate depends on mass, metallicity, wind loss, core structure, and binary history." },
  { short: "Iron core", time: "minutes to days", title: "Fusion ends", metric: "iron core", body: "Iron-group fusion yields no net energy. Electron degeneracy pressure can no longer support the core against self-gravity." },
  { short: "Implosion", time: "< 1 second", title: "Three possible outcomes", metric: "SN / fallback / direct", body: "Core implosion produces a successful supernova, fallback black-hole formation, or direct (failed) collapse with little bright explosion." },
  { short: "Horizon", time: "seconds later", title: "Event horizon forms", metric: "remnant ≳ 2–3 M☉", body: "When the collapsing core exceeds the maximum neutron-star mass (~2–3 M☉, exact limit uncertain), gravity wins completely." },
  { short: "Growth", time: "millions of yr", title: "Accretion & mergers", metric: "binary & GW", body: "Remnants grow by accreting from companion stars (Cygnus X-1) or merging with compact objects detected by LIGO/Virgo/KAGRA." },
  { short: "Giants", time: "billions of yr", title: "Supermassive seeds?", metric: "10⁵–10¹⁰ M☉", body: "How galactic-centre giants grew so fast in the early universe (direct-collapse vs Pop III seeds + rapid accretion) remains actively studied." },
];

function StarLifecycle({ stage }: { stage: number }) {
  const ref = useCanvasLoop(({ ctx, w, h, t }) => {
    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.62;
    const cy = h * 0.44;
    const base = Math.min(w, h) * 0.22;
    ctx.globalCompositeOperation = "lighter";
    const drawStar = (r: number, c1: string, c2: string, a = 1) => {
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, c1);
      g.addColorStop(0.45, c2);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = a;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, 7);
      ctx.fill();
      ctx.globalAlpha = 1;
    };
    if (stage <= 1) {
      const puls = 1 + Math.sin(t * 2) * 0.025;
      drawStar(base * puls, "rgba(255,250,238,1)", stage === 1 ? "rgba(155,190,255,0.65)" : "rgba(232,176,109,0.72)");
      if (stage === 1) {
        for (let i = 1; i <= 5; i++) {
          ctx.strokeStyle = `rgba(255,${120 + i * 26},90,${0.42 / i})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx, cy, (base * i) / 5.5, 0, 7);
          ctx.stroke();
        }
      }
    } else if (stage === 2) {
      drawStar(base * 0.88, "rgba(255,190,110,1)", "rgba(230,95,40,0.55)");
      ctx.strokeStyle = "rgba(255,175,90,0.45)";
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2 + t * 0.6;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * base * 0.65, cy + Math.sin(a) * base * 0.65);
        ctx.lineTo(cx + Math.cos(a) * base * 1.25, cy + Math.sin(a) * base * 1.25);
        ctx.stroke();
      }
    } else if (stage === 3) {
      const flash = 1 - Math.min(1, (t % 4) / 1.4);
      drawStar(base * (1.2 + flash * 1.5), "rgba(255,255,255,0.95)", `rgba(180,210,255,${0.2 + flash * 0.55})`, 0.35 + flash * 0.65);
      ctx.strokeStyle = `rgba(220,232,255,${flash * 0.45})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, base * (1.4 + (1 - flash) * 3.1), 0, 7);
      ctx.stroke();
    } else {
      const R = base * 0.42;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#020307";
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, 7);
      ctx.fill();
      ctx.globalCompositeOperation = "lighter";
      const seg = 64;
      for (let i = 0; i < seg; i++) {
        const a0 = (i / seg) * Math.PI * 2 + t * 0.55;
        const beam = 1 + 1.05 * Math.sin(a0);
        ctx.strokeStyle = `rgba(255,${175 - 32 * (i / seg)},95,${0.16 * beam})`;
        ctx.lineWidth = R * 0.58;
        ctx.beginPath();
        ctx.arc(cx, cy, R * 2.15, a0, a0 + 0.09);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(255,236,210,0.9)";
      ctx.lineWidth = Math.max(1.2, R * 0.08);
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.05, 0, 7);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";
  }, true);
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}

export function S11({ index }: SectionProps) {
  const active = useActive(index);
  const globalPaused = settings.use((s) => s.paused);
  const [stage, setStage] = useState(0);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!active) {
      setStage(0);
      setAuto(true);
      return;
    }
    if (!auto || globalPaused) return;
    const id = setInterval(() => setStage((s) => Math.min(BIRTH.length - 1, s + 1)), 5200);
    return () => clearInterval(id);
  }, [active, auto, globalPaused]);

  const s = BIRTH[stage];

  return (
    <FullBleedSlide
      scrim="left"
      background={
        <div className="relative h-full w-full bg-gradient-to-br from-[#08050a] via-[#020307] to-[#020307]">
          <StarLifecycle stage={stage} />
        </div>
      }
    >
      <div className="pointer-events-auto flex flex-wrap items-start justify-between gap-4">
        <Head index={index} active={active} title="How Are Black Holes Born?" size="md" />
        <Tag kind="illustrative">Stellar evolution schematic · not to scale</Tag>
      </div>

      <div className="pointer-events-auto space-y-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={stage}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.38 }}
            className="max-w-[540px] space-y-2.5"
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-amber">
                Stage 0{stage + 1} / 06 · {s.time}
              </span>
              <Tag kind={stage >= 4 ? "model" : "observed"}>{s.metric}</Tag>
            </div>
            <div className="display text-[clamp(28px,3.6vw,52px)] text-ink">{s.title}</div>
            <p className="text-[13.5px] leading-relaxed text-ink/76">{s.body}</p>
          </motion.div>
        </AnimatePresence>

        <div className="space-y-2">
          <TimelineRail
            items={BIRTH.map((b) => ({ label: b.short, sub: b.time }))}
            activeIndex={stage}
            onSelect={(i) => {
              setAuto(false);
              setStage(i);
            }}
            accent="#e8b06d"
            leftControl={
              <MagButton variant="icon" title={auto ? "Pause timeline" : "Play timeline"} onClick={() => setAuto((a) => !a)} className="!h-9 !w-9 shrink-0">
                <Icon name={auto ? "pause" : "play"} size={13} />
              </MagButton>
            }
          />
          <SourceNote>
            Explodability varies non-monotonically with initial mass, metallicity, wind loss, core structure &amp; binary history <Cite id="sukhbold2016" />.
          </SourceNote>
        </div>
      </div>
    </FullBleedSlide>
  );
}

/* ================================================================== 12 · Anatomy / Event Horizon (Layout D/F: Immersive Exhibition Diagram) */
const PART_LIST = [
  { k: "horizon", label: "Event horizon", radius: "r = Rₛ", desc: "One-way causal boundary at Rₛ = 2GM/c² (≈2.95 km/M☉). Not a physical surface: every future path inside points inward." },
  { k: "disk", label: "Accretion disk", radius: "r ≳ 3 Rₛ (ISCO)", desc: "Gas heated to 10⁵–10⁷ K spiralling inward. The approaching side brightens via relativistic Doppler beaming. Quiet holes lack a disk." },
  { k: "photon", label: "Photon region", radius: "r = 1.5 Rₛ", desc: "Unstable circular light orbits. Photons looping here once or twice form the sharp bright ring just outside the shadow." },
  { k: "shadow", label: "Black-hole shadow", radius: "≈ 2.6 Rₛ", desc: "Dark silhouette of light capture (√27 GM/c² non-spinning). Imaged by the Event Horizon Telescope in M87* (2019) and Sgr A* (2022)." },
  { k: "jets", label: "Relativistic jets", radius: "polar axis", desc: "Collimated magnetic outflows launched near spinning black holes (e.g. M87). Most black holes show no jets." },
];

export function S12({ index }: SectionProps) {
  const active = useActive(index);
  const [part, setPart] = useState<string>("horizon");
  const { state: orbit, ref } = useOrbit({ dist: 33, goalDist: 33, minDist: 16, maxDist: 70, auto: 0.08, pitch: 0.14, yaw: 0.4 });
  const current = PART_LIST.find((p) => p.k === part) ?? PART_LIST[0];

  return (
    <FullBleedSlide
      scrim="bottom"
      background={
        <div ref={ref} data-liquid="strong" className="relative h-full w-full bg-[#020307]">
          <SceneBox index={index} className="absolute inset-0" camera={{ fov: 45, position: [0, 0, 33] }} fallback={<BH2D caption="Anatomy · 2D schematic" />}>
            <OrbitRigInline state={orbit} />
            <BHGroup rs={1} jet={part === "jets"} diskBoost={part === "disk" ? 1.5 : 1} showPaths={part === "photon"} labels />
          </SceneBox>
        </div>
      }
    >
      <div className="pointer-events-none flex flex-wrap items-start justify-between gap-4">
        <div className="pointer-events-auto max-w-[460px]">
          <Head index={index} active={active} title="Anatomy of a Black Hole" size="md" />
          <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink/48">
            Not every black hole has a glowing disk or jets
          </div>
        </div>
        <Tag kind="model">Schwarzschild geometry · drag to orbit</Tag>
      </div>

      {/* Horizontal Museum Selector Bar across bottom edge */}
      <div className="pointer-events-auto space-y-3 border-t hairline bg-[#020307]/82 px-4 pt-3.5 pb-3">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.k}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22 }}
              className="flex flex-wrap items-baseline gap-x-4 gap-y-1 max-w-[820px]"
            >
              <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-amber">{current.label}</span>
              <span className="font-mono text-[10px] text-ink/42">{current.radius}</span>
              <span className="text-[12.5px] leading-relaxed text-ink/78">{current.desc}</span>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {PART_LIST.map((p, i) => {
            const sel = p.k === part;
            return (
              <button
                key={p.k}
                type="button"
                onClick={() => setPart(p.k)}
                aria-pressed={sel}
                className={cn(
                  "border-t pt-2 text-left transition-colors",
                  sel ? "border-amber text-ink" : "border-white/15 text-ink/48 hover:border-white/40 hover:text-ink/82"
                )}
              >
                <div className="font-mono text-[9px] tabular-nums opacity-60">0{i + 1} · {p.radius}</div>
                <div className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em]">{p.label}</div>
              </button>
            );
          })}
        </div>
      </div>
    </FullBleedSlide>
  );
}

/* ================================================================== 13 · Gravitational Lensing (Layout A/F: Full-Screen Visual Demonstration) */
export function S13({ index }: SectionProps) {
  const active = useActive(index);
  const [paths, setPaths] = useState(true);
  const [mass, setMass] = useState(1);
  const { state: orbit, ref } = useOrbit({ dist: 38, goalDist: 38, minDist: 16, maxDist: 90, auto: 0.06, pitch: 0.06, yaw: 1.4 });

  useEffect(() => {
    orbit.goalDist = 38 / mass;
  }, [mass, orbit]);

  return (
    <FullBleedSlide
      scrim="top-left"
      background={
        <div ref={ref} data-liquid="strong" className="relative h-full w-full bg-[#020307]">
          <SceneBox index={index} className="absolute inset-0" camera={{ fov: 45, position: [0, 0, 38] }} fallback={<BH2D caption="Lensing · 2D schematic" />}>
            <OrbitRigInline state={orbit} />
            <BHGroup rs={1} diskBoost={0.85} showPaths={paths} />
          </SceneBox>
        </div>
      }
    >
      <div className="pointer-events-none flex flex-wrap items-start justify-between gap-6">
        <div className="pointer-events-auto max-w-[460px] space-y-4">
          <Head index={index} active={active} title="Gravitational Lensing" size="md" />
          <div className="border-l-2 border-amber/60 pl-4">
            <div className="display text-[clamp(26px,3.2vw,44px)] text-ink">α ≈ 2Rₛ / b</div>
            <div className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink/55">
              Weak deflection angle — twice the Newtonian value
            </div>
          </div>
          <p className="text-[13px] leading-relaxed text-ink/74">
            Mass curves spacetime, bending light around the black hole. Rays with impact parameter <strong>b &lt; 2.6 Rₛ</strong> are captured; closer grazing rays loop around to expose the far side of the accretion disk above and below.
          </p>
        </div>

        <Tag kind="model">Schwarzschild geodesic photon trajectories</Tag>
      </div>

      {/* Minimal bottom interactive bar */}
      <div className="pointer-events-auto flex flex-wrap items-center gap-6 border-t hairline bg-[#020307]/80 px-4 py-3" data-keep-focus>
        <div className="min-w-[200px] flex-1 max-w-[340px]">
          <Slider
            label="Mass scale (zoom / Rₛ)"
            value={mass}
            min={0.6}
            max={1.8}
            step={0.02}
            onChange={setMass}
            display={`${mass.toFixed(2)}×`}
            color="#e8b06d"
          />
        </div>
        <button
          onClick={() => setPaths((p) => !p)}
          aria-pressed={paths}
          className={cn(
            "rounded-sm border px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors",
            paths ? "border-amber/65 bg-amber/12 text-amber" : "border-white/15 text-ink/60 hover:text-ink"
          )}
        >
          Photon trajectories: {paths ? "On" : "Off"}
        </button>
        <span className="ml-auto hidden font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink/42 md:inline">
          Blue &amp; amber lines = deflected rays · black = captured
        </span>
      </div>
    </FullBleedSlide>
  );
}

/* ================================================================== 14 · Near the Event Horizon & Spacetime Curvature (Layout I/D) */
export function S14({ index }: SectionProps) {
  const active = useActive(index);
  const reduced = settings.use((s) => s.reducedMotion);
  const globalPaused = settings.use((s) => s.paused);
  const [x, setX] = useState(6);
  const [clock, setClock] = useState(0);
  const [tab, setTab] = useState<"clocks" | "well">("clocks");
  const [mass, setMass] = useState(1.2);
  const { state: orbit, ref: wellRef } = useOrbit({ dist: 24, goalDist: 24, minDist: 13, maxDist: 42, auto: 0.08, pitch: 0.48, yaw: 0.65 });

  useEffect(() => {
    if (!active || reduced || globalPaused || tab !== "clocks") return;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let t = clock;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      t += dt;
      acc += dt;
      if (acc >= 0.04) {
        acc = 0;
        setClock(t);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, reduced, globalPaused, tab]); // eslint-disable-line react-hooks/exhaustive-deps

  const gamma = 1 / Math.sqrt(Math.max(1e-6, 1 - 1 / x));
  const tickLocal = Math.max(0.02, 1 / gamma);

  return (
    <Page>
      <div className="space-y-6">
        <DataStoryHeader
          eyebrow="14 / 20 · The Abyss"
          headline="Near the Event Horizon"
          summary={
            <>
              Close to a black hole, clocks slow relative to a distant observer: <strong>dτ/dt = √(1 − Rₛ/r)</strong>. Switch between live time-dilation clocks and the 3D curvature analogy.
            </>
          }
          right={
            <Segmented
              value={tab}
              onChange={setTab}
              options={[
                { value: "clocks", label: "Time dilation clocks" },
                { value: "well", label: "Spacetime curvature" },
              ]}
            />
          }
        />

        {tab === "clocks" ? (
          <div className="space-y-6">
            <div className="grid gap-8 border-b hairline pb-6 md:grid-cols-[1.1fr_1fr_1fr] md:items-end">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-amber">Time-dilation factor γ</div>
                <div className="display text-[clamp(44px,6vw,88px)] leading-[0.88] text-ink tabular-nums">
                  {gamma > 100 ? gamma.toFixed(0) : gamma.toFixed(2)}×
                </div>
                <div className="mt-1 font-mono text-[10px] text-ink/48">t_distant = γ · t_local</div>
              </div>
              <Stat active={active} value={1 / gamma} decimals={1 / gamma > 0.01 ? 3 : 6} suffix="×" label="local clock rate" />
              <Stat active={active} value={(1 - 1 / x) * 100} decimals={1} suffix="%" label="gravity-well depth (1 − Rₛ/r)" />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {[
                { t: "Distant observer", rate: 1, c: "#7fd4e6" },
                { t: `Hovering observer (${x.toFixed(2)} Rₛ)`, rate: tickLocal, c: "#e8b06d" },
              ].map((o) => (
                <div key={o.t} className="space-y-2 border-t-2 pt-3" style={{ borderColor: `${o.c}85` }}>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: o.c }}>{o.t}</span>
                    <span className="font-mono text-[10px] text-ink/50">{o.rate.toFixed(o.rate > 0.01 ? 2 : 5)} ticks/s</span>
                  </div>
                  <div className="flex h-7 items-end gap-[3px]">
                    {Array.from({ length: 32 }).map((_, i) => {
                      const phase = ((i / 32) * Math.PI * 2) % (Math.PI * 2);
                      const on = (clock * o.rate * 2.4 + phase) % (Math.PI * 2) < Math.PI;
                      return (
                        <span
                          key={i}
                          className="h-full flex-1 transition-colors duration-150"
                          style={{ background: on ? o.c : "rgba(255,255,255,0.08)", opacity: on ? 0.92 : 1 }}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t hairline pt-4" data-keep-focus>
              <Slider
                label="Hovering distance from centre"
                value={x}
                min={1.01}
                max={40}
                step={0.01}
                onChange={setX}
                display={`${x.toFixed(2)} Rₛ`}
                color="#e8b06d"
              />
              <div className="mt-3 grid gap-4 text-[12px] leading-relaxed text-ink/64 md:grid-cols-2">
                <div><strong className="text-ink">Infaller vs distant view:</strong> Distant observers see reddening and freezing; an infaller crosses in finite proper time.</div>
                <div><strong className="text-ink">Tidal forces scale as 1/M²:</strong> Severe outside stellar-mass horizons, gentle at supermassive horizons (though accretion gas is hostile).</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div ref={wellRef} data-liquid="strong" className="relative h-[min(50svh,440px)] min-h-[300px] overflow-hidden border-y hairline bg-[#020307]">
              <SceneBox index={index} className="absolute inset-0" camera={{ fov: 46, position: [0, 12, 22] }} caption="2D fallback — enable 3D for the interactive curvature well.">
                <Suspense fallback={null}>
                  <SpacetimeWell mass={mass} orbit={orbit} active={active} />
                </Suspense>
              </SceneBox>
              <div className="absolute left-4 top-4"><Tag kind="illustrative">Explanatory analogy · not literal rubber sheet</Tag></div>
              <div className="pointer-events-none absolute bottom-3 left-4 font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink/45">
                Drag to orbit · orbital speed scales with √M
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-6" data-keep-focus>
              <div className="min-w-[240px] flex-1 max-w-[420px]">
                <Slider label="Central mass scale (curvature depth)" value={mass} min={0.4} max={2.2} step={0.05} onChange={setMass} display={`${mass.toFixed(2)}×`} color="#e8b06d" />
              </div>
              <SourceNote className="max-w-[520px]">
                Flamm's paraboloid / gravitational potential visualization. Real spacetime is 4-dimensional curvature governed by Einstein's field equations <Cite id="schwarzschild1916" />.
              </SourceNote>
            </div>
          </div>
        )}
      </div>
    </Page>
  );
}

/* ================================================================== 15 · Types (Layout G: Scientific Data Story) */
const TYPES = [
  { k: "Stellar-mass", range: "≈ 3–100 M☉", c: "#e8b06d", ex: ["Cygnus X-1 — 21.2 ± 2.2 M☉ (Miller-Jones+ 2021)", "GW150914 — 36 + 29 M☉ → 62 M☉ (LIGO/Virgo 2016)"], how: "Core-collapse supernovae, fallback, or direct collapse of massive stars; binary mergers." },
  { k: "Intermediate-mass", range: "≈ 10²–10⁵ M☉", c: "#b6b4e8", ex: ["HLX-1 — ~9×10³–9×10⁴ M☉ candidate (Webb+ 2012)", "GW190521 — 85 + 66 M☉ → ~142 M☉ (LIGO/Virgo 2020)"], how: "Leading candidates and merger products; formation channels remain actively studied." },
  { k: "Supermassive", range: "≈ 10⁵–10¹⁰ M☉", c: "#7fd4e6", ex: ["Sgr A* — (4.297 ± 0.012 ± 0.040) × 10⁶ M☉ (GRAVITY 2022)", "M87* — (6.5 ± 0.7) × 10⁹ M☉ (EHT 2019)"], how: "Galactic centres; grown via accretion and mergers across cosmic time." },
];

export function S15({ index }: SectionProps) {
  const active = useActive(index);
  const st = useSectionState(index);
  return (
    <Page>
      <div className="space-y-6">
        <DataStoryHeader
          eyebrow="15 / 20 · The Abyss"
          headline="The Different Types of Black Holes"
          summary="Classified by mass alone — three families spanning over nine orders of magnitude, from stellar remnants to galactic-centre giants."
          right={
            <SourceNote className="max-w-[300px] text-right">
              <Cite id="cygx1" /><Cite id="ligo2016" /><Cite id="ligo2020" /><Cite id="gravity2022" /><Cite id="eht2019" /><Cite id="webb2012" />
            </SourceNote>
          }
        />

        <Reveal active={active} delay={0.25} y={20} className="border-b hairline pb-4">
          <div className="mono-label mb-2 !text-[9.5px]">Mass spectrum · logarithmic (M☉)</div>
          <div className="h-[min(36svh,310px)] min-h-[220px]"><MassChart active={st !== "far"} /></div>
        </Reveal>

        <div className="grid gap-6 md:grid-cols-3 md:gap-8">
          {TYPES.map((t, i) => (
            <Reveal key={t.k} active={active} delay={0.4 + i * 0.1}>
              <div className="border-t-2 pt-3.5" style={{ borderColor: t.c }}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="display text-[20px] text-ink">{t.k}</span>
                  <span className="font-mono text-[10.5px]" style={{ color: t.c }}>{t.range}</span>
                </div>
                <p className="mt-1.5 text-[12px] leading-relaxed text-ink/55">{t.how}</p>
                <ul className="mt-2.5 space-y-1">
                  {t.ex.map((e) => (
                    <li key={e} className="flex gap-2 text-[12px] leading-snug text-ink/78"><span style={{ color: t.c }}>—</span>{e}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </Page>
  );
}

/* ================================================================== 16 · Can Black Holes Die? (Layout I/G: Minimalist Explanation + Data Story) */
export function S16({ index }: SectionProps) {
  const active = useActive(index);
  const st = useSectionState(index);
  return (
    <Page>
      <div className="space-y-6">
        <DataStoryHeader
          eyebrow="16 / 20 · The Abyss"
          headline="Can Black Holes Die?"
          summary={
            <>
              In semi-classical quantum field theory, Hawking (1974) predicted black holes radiate thermally at <strong>T = ħc³ / (8πGMk_B)</strong> and evaporate over timescales proportional to M³ <Cite id="hawking1974" />.
            </>
          }
          right={<Tag kind="debated">Theoretical prediction · never directly observed</Tag>}
        />

        {/* Giant thermal comparison row */}
        <div className="grid gap-8 md:grid-cols-3 md:items-end">
          <Reveal active={active} delay={0.25}>
            <div className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#b6b4e8]">1 M☉ black hole</div>
            <div className="display mt-1 text-[clamp(30px,3.8vw,54px)] text-ink tabular-nums">6.17 × 10⁻⁸ K</div>
            <div className="mt-1 text-[11.5px] text-ink/52">Theoretical Hawking temperature</div>
          </Reveal>
          <Reveal active={active} delay={0.35}>
            <div className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-cyan">Cosmic microwave background</div>
            <div className="display mt-1 text-[clamp(30px,3.8vw,54px)] text-cyan tabular-nums">2.725 K</div>
            <div className="mt-1 text-[11.5px] text-ink/52">~44 million times hotter — holes currently absorb more than they emit</div>
          </Reveal>
          <Reveal active={active} delay={0.45}>
            <div className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-amber">1 M☉ evaporation time</div>
            <div className="display mt-1 text-[clamp(30px,3.8vw,54px)] text-amber tabular-nums">2.1 × 10⁶⁷ yr</div>
            <div className="mt-1 text-[11.5px] text-ink/52">Ignoring CMB accretion (Universe ≈ 1.38 × 10¹⁰ yr)</div>
          </Reveal>
        </div>

        {/* Full-width HawkingChart */}
        <Reveal active={active} delay={0.4} y={20} className="border-y hairline py-4">
          <div className="mono-label mb-1 !text-[9.5px]">Evaporation time &amp; Hawking temperature vs mass (theoretical)</div>
          <div className="h-[min(36svh,300px)] min-h-[220px]"><HawkingChart active={st !== "far"} /></div>
        </Reveal>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-[74ch] border-l-2 border-amber/65 pl-4 text-[12.5px] leading-relaxed text-ink/76">
            <strong className="text-ink">Theoretical prediction, not an observation.</strong> Hawking radiation has never been directly detected from an astrophysical black hole. Lower mass raises temperature — ending in a hypothetical high-energy burst — and raises the unresolved black-hole information puzzle.
          </div>
          <SourceNote>
            Formulae: t = 5120πG²M³/(ħc⁴), T = ħc³/(8πGMk_B) <Cite id="hawking1974" />. Dashed line marks ≈13.8 Gyr.
          </SourceNote>
        </div>
      </div>
    </Page>
  );
}

void lerp;
void smooth;
void rsKm;
