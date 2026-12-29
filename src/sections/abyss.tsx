import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { settings, useActive, useSectionState } from "@/state/store";
import { Bullets, Callout, Head, Page, P, type SectionProps } from "./shell";
import { Cite, Icon, MagButton, Panel, Reveal, Segmented, Slider, SourceNote, Stat, Tag, Term } from "@/components/ui";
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
          <BHLabel position={[-6.4 * rs, 1.6 * rs, 0]}>Event horizon · r = Rs</BHLabel>
          <BHLabel position={[6.2 * rs, 3.4 * rs, 0]} tone="cyan">Photon region · 1.5 Rs</BHLabel>
          <BHLabel position={[0, -4.8 * rs, 0]}>Shadow · ≈2.6 Rs</BHLabel>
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
    ctx.fillStyle = "#000005";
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
    ctx.fillStyle = "#000005";
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, 7);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,230,200,0.8)";
    ctx.lineWidth = Math.max(1, R * 0.06);
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.05, 0, 7);
    ctx.stroke();
    ctx.fillStyle = "rgba(245,247,255,0.55)";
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

/* ================================================================== 10 · What Is a Black Hole? (Full-bleed Hero Stage) */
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
    <div ref={ref} data-liquid="strong" className="relative min-h-[100svh] w-full overflow-hidden bg-[#020307]">
      {/* Full-bleed black hole stage */}
      <SceneBox
        index={index}
        className="absolute inset-0"
        camera={{ fov: 44, position: [0, 0, 72] }}
        fallback={<BH2D caption="Black hole · Schwarzschild" />}
      >
        <OrbitRigInline state={orbit} />
        <BHGroup rs={1} diskBoost={1.12} />
      </SceneBox>

      {/* Subtle directional scrim for crisp editorial legibility */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(2,3,7,0.88) 0%, rgba(2,3,7,0.62) 34%, rgba(2,3,7,0.08) 64%, transparent 100%), linear-gradient(180deg, rgba(2,3,7,0.5) 0%, transparent 18%, transparent 78%, rgba(2,3,7,0.72) 100%)",
        }}
      />

      {/* Minimalist floating editorial column */}
      <div className="pointer-events-none relative z-10 flex min-h-[100svh] w-full flex-col justify-between px-[5vw] pb-24 pt-24 md:pl-[max(7.5vw,76px)] md:pr-[6vw]">
        <div className="pointer-events-auto max-w-[490px] space-y-5">
          <Head index={index} active={active} title="What Is a Black Hole?" />
          <P active={active} delay={0.4}>
            A region of spacetime where gravity is so strong that <strong>nothing inside the event horizon can escape</strong> — not light, not signals, not matter. It is not a cosmic vacuum cleaner: at distance, it pulls exactly like a star of the same mass under <Term id="general-relativity">general relativity</Term>.
          </P>
          <Bullets
            active={active}
            delay={0.55}
            items={[
              { h: "Event horizon.", t: <>One-way boundary at Rₛ = 2GM/c² ≈ 2.95 km/M☉ <Cite id="schwarzschild1916" />.</> },
              { h: "Extreme curvature.", t: "Mass packed inside its own Schwarzschild radius — the Sun compressed to ≈2.95 km across (Earth to ≈8.9 mm)." },
              { h: "Not a tear in space.", t: "Spacetime is continuous everywhere; the horizon is a causal boundary, not a hole." },
            ]}
          />
          <Reveal active={active} delay={0.85} className="pt-1">
            <Tag kind="illustrative">Interactive 3D · Drag to orbit · Ctrl+scroll to zoom</Tag>
          </Reveal>
        </div>

        <Reveal active={active} delay={0.7} className="pointer-events-auto flex flex-wrap items-end justify-between gap-6 border-t hairline pt-5">
          <div className="grid grid-cols-3 gap-6 sm:gap-10">
            <Stat active={active} value={2.95} decimals={2} suffix=" km" label="Rₛ of 1 M☉" />
            <Stat active={active} value={8.9} decimals={1} suffix=" mm" label="Rₛ of Earth" />
            <Stat active={active} value={21.2} decimals={1} suffix=" M☉" label="Cygnus X-1" note="Miller-Jones+ 2021" />
          </div>
          <div className="hidden max-w-[320px] text-right font-mono text-[9.5px] leading-relaxed text-ink/48 lg:block">
            Lensed starfield &amp; Doppler-beamed disk schematic <Cite id="cygx1" />
          </div>
        </Reveal>
      </div>
    </div>
  );
}

function OrbitRigInline({ state }: { state: ReturnType<typeof useOrbit>["state"] }) {
  return <OrbitRig state={state} />;
}

/* ================================================================== 11 · How Are Black Holes Born? */
const BIRTH = [
  { time: "millions of years", title: "Massive star", metric: "mass & history", body: "A massive star fuses hydrogen into helium, then carbon, neon, oxygen and silicon — building an onion of shells. There is no single universal mass threshold (such as 20–25 M☉): fate depends on initial mass, metallicity, stellar mass loss, core structure, binary interactions, and evolutionary history." },
  { time: "minutes to days", title: "Fusion ends", metric: "iron core", body: "Fusion reaches iron-group elements, which release no net energy. Degeneracy pressure can no longer support the core against its own gravity." },
  { time: "under one second", title: "Three outcomes", metric: "SN / fallback / direct", body: "The core implodes in milliseconds. Not every massive star explodes successfully: outcomes include a core-collapse supernova leaving a compact remnant, fallback black-hole formation when ejecta fall back, or direct (failed) collapse with little or no bright supernova." },
  { time: "seconds later", title: "Black hole", metric: "remnant ≳ 2–3 M☉", body: "When the collapsing remnant exceeds the maximum neutron-star mass (~2–3 M☉, exact limit uncertain), gravity wins and an event horizon forms." },
  { time: "millions of years", title: "Growth", metric: "accretion & mergers", body: "It can gain mass from a binary companion (like Cygnus X-1) or merge with other compact objects — emitting gravitational waves observed by LIGO/Virgo/KAGRA." },
  { time: "billions of years", title: "Supermassive?", metric: "10⁵–10¹⁰ M☉", body: "Galactic-centre giants grew via a still-debated mix: heavy seeds from direct-collapse gas clouds, light seeds from Population III stars, rapid accretion, and galaxy mergers." },
];

function StarLifecycle({ stage }: { stage: number }) {
  const ref = useCanvasLoop(({ ctx, w, h, t }) => {
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;
    const base = Math.min(w, h) * 0.17;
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
      const puls = 1 + Math.sin(t * 2) * 0.02;
      drawStar(base * puls, "rgba(255,255,255,1)", stage === 1 ? "rgba(140,180,255,0.75)" : "rgba(255,220,150,0.8)");
      if (stage === 1) {
        // onion shells
        for (let i = 1; i <= 4; i++) {
          ctx.strokeStyle = `rgba(255,${120 + i * 30},90,${0.35 / i})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx, cy, (base * i) / 5, 0, 7);
          ctx.stroke();
        }
      }
    } else if (stage === 2) {
      drawStar(base * 0.9, "rgba(255,180,90,1)", "rgba(255,90,30,0.6)");
      ctx.strokeStyle = "rgba(255,160,60,0.5)";
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + t;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * base * 0.7, cy + Math.sin(a) * base * 0.7);
        ctx.lineTo(cx + Math.cos(a) * base * 1.2, cy + Math.sin(a) * base * 1.2);
        ctx.stroke();
      }
    } else if (stage === 3) {
      const flash = 1 - Math.min(1, (t % 4) / 1.2);
      drawStar(base * (1.4 + flash * 1.4), "rgba(255,255,255,1)", `rgba(190,215,255,${0.25 + flash * 0.6})`, 0.35 + flash * 0.65);
      ctx.strokeStyle = `rgba(200,225,255,${flash * 0.5})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, base * (1.5 + (1 - flash) * 3), 0, 7);
      ctx.stroke();
    } else {
      const R = base * 0.42;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#000005";
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, 7);
      ctx.fill();
      ctx.globalCompositeOperation = "lighter";
      const seg = 60;
      for (let i = 0; i < seg; i++) {
        const a0 = (i / seg) * Math.PI * 2 + t * 0.6;
        const beam = 1 + 1.1 * Math.sin(a0);
        ctx.strokeStyle = `rgba(255,${175 - 30 * (i / seg)},95,${0.16 * beam})`;
        ctx.lineWidth = R * 0.55;
        ctx.beginPath();
        ctx.arc(cx, cy, R * 2.1, a0, a0 + 0.09);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(255,235,210,0.85)";
      ctx.lineWidth = Math.max(1, R * 0.08);
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.05, 0, 7);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "rgba(245,247,255,0.4)";
    ctx.font = "9.5px 'IBM Plex Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText("SCHEMATIC — NOT TO SCALE", cx, h - 14);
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
    <Page>
      <div className="grid items-center gap-7 lg:grid-cols-[minmax(320px,0.78fr)_1.22fr] lg:gap-10">
        <div className="space-y-4">
          <Head index={index} active={active} title="How Are Black Holes Born?" />
          <P active={active} delay={0.45}>
            Stellar-mass black holes form from the <Term id="core-collapse">core collapse</Term> of massive stars — through successful <strong>core-collapse supernovae</strong>, <strong>fallback collapse</strong>, or <strong>direct (failed) collapse</strong> without a bright explosion. No single initial mass cut-off applies to every star.
          </P>
          <Reveal active={active} delay={0.65}>
            <Panel className="min-h-[176px] p-5">
              <AnimatePresence mode="wait">
                <motion.div key={stage} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45 }}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="mono-label !text-[9.5px]">Stage {stage + 1} / 6 · {s.time}</span>
                    <Tag kind={stage >= 4 ? "model" : "observed"}>{s.metric}</Tag>
                  </div>
                  <div className="display mt-2 text-[26px] text-ink">{s.title}</div>
                  <p className="mt-2 text-[13px] leading-relaxed text-ink/70">{s.body}</p>
                </motion.div>
              </AnimatePresence>
            </Panel>
          </Reveal>
          <Reveal active={active} delay={0.85} className="opt">
            <div className="rounded-xl border border-amber/35 bg-amber/[0.05] px-4 py-3 text-[12.5px] leading-relaxed text-ink/80">
              <span className="mono-label mr-2 !text-amber">Still open</span>
              Supermassive black holes (millions to billions of solar masses) appear when the Universe was under a billion years old. How their seeds formed is an active research question.
            </div>
          </Reveal>
        </div>
        <Reveal active={active} delay={0.3} y={40} className="flex flex-col gap-3">
          <div className="relative h-[min(42svh,400px)] min-h-[250px] overflow-hidden rounded-2xl border hairline bg-gradient-to-b from-[#0a0710] to-void">
            <StarLifecycle stage={stage} />
            <div className="absolute left-3 top-3"><Tag kind="illustrative">Stellar evolution · schematic</Tag></div>
          </div>
          <div className="glass flex items-center gap-3 !rounded-full px-3 py-2.5" data-keep-focus>
            <MagButton variant="icon" title={auto ? "Pause timeline" : "Play timeline"} onClick={() => setAuto((a) => !a)} className="!h-8 !w-8 shrink-0">
              <Icon name={auto ? "pause" : "play"} size={13} />
            </MagButton>
            <div className="relative flex flex-1 items-center justify-between px-2">
              <div className="absolute left-2 right-2 top-1/2 h-px bg-white/15" />
              <motion.div className="absolute left-2 top-1/2 h-px bg-amber" animate={{ width: `calc(${(stage / (BIRTH.length - 1)) * 100}% - 0px)` }} transition={{ type: "spring", stiffness: 80, damping: 18 }} style={{ maxWidth: "calc(100% - 16px)" }} />
              {BIRTH.map((b, i) => (
                <button key={b.title} title={b.title} aria-label={`Stage ${i + 1}: ${b.title}`} onClick={() => { setAuto(false); setStage(i); }} className="group relative z-10 flex flex-col items-center">
                  <span className={cn("h-3.5 w-3.5 rounded-full border-2 transition-all duration-500", i <= stage ? "border-amber bg-amber shadow-[0_0_12px_#FFC16B]" : "border-white/30 bg-void group-hover:border-white/70", i === stage && "scale-125")} />
                  <span className={cn("absolute top-5 hidden whitespace-nowrap font-mono text-[8.5px] uppercase tracking-[0.1em] transition-colors sm:block", i === stage ? "text-amber" : "text-ink/35 group-hover:text-ink/70")}>{b.title.split(" ")[0]}</span>
                </button>
              ))}
            </div>
          </div>
          <SourceNote>Explodability varies non-monotonically with mass, metallicity, wind mass loss, core structure, and binary history <Cite id="sukhbold2016" />. The ~2–3 M☉ neutron-star maximum mass is constrained by observations and nuclear theory; supermassive seed origins remain debated.</SourceNote>
        </Reveal>
      </div>
    </Page>
  );
}

/* ================================================================== 12 · Anatomy */
const PART_LIST = [
  { k: "horizon", label: "Event horizon", pos: [-6.4, 1.6, 0] as [number, number, number], desc: "The one-way boundary at r = Rₛ = 2GM/c² (≈2.95 km per solar mass). Inside it, every future path leads inward. It is not a physical surface — an observer crossing a supermassive hole's horizon would notice nothing special at the moment of crossing." },
  { k: "disk", label: "Accretion disk", pos: [9.6, -2.6, 0] as [number, number, number], desc: "Gas spiralling inward, heated by friction to 10⁵–10⁷ K, radiating across the spectrum. The near side orbits toward us and appears brighter (Doppler beaming). Not every black hole has a visible disk — quiet, isolated holes show none." },
  { k: "photon", label: "Photon region", pos: [6.2, 3.4, 0] as [number, number, number], desc: "Around r = 1.5 Rs, light can travel in unstable circular orbits. Photons that loop here once or twice form the bright ring just outside the shadow — the strongest lensed image of the disk." },
  { k: "shadow", label: "Shadow", pos: [0, -4.8, 0] as [number, number, number], desc: "The dark silhouette of light-capture: √27 GM/c² ≈ 2.6 Rs for a non-spinning hole (≈2.3 Rs for a maximally spinning one). The Event Horizon Telescope imaged it in M87* (2019) and Sgr A* (2022)." },
  { k: "jets", label: "Relativistic jets", pos: [0, 11, 0] as [number, number, number], desc: "Collimated outflows launched by magnetic fields near a spinning hole — seen in active galaxies (M87's jet spans thousands of light-years) and some X-ray binaries. Most black holes have no jets." },
];

export function S12({ index }: SectionProps) {
  const active = useActive(index);
  const [part, setPart] = useState<string>("horizon");
  const { state: orbit, ref } = useOrbit({ dist: 34, goalDist: 34, minDist: 16, maxDist: 70, auto: 0.1, pitch: 0.14, yaw: 0.4 });
  return (
    <Page>
      <div className="grid items-center gap-7 lg:grid-cols-[1.36fr_minmax(310px,0.64fr)] lg:gap-10">
        <Reveal active={active} delay={0.25} y={32} className="order-last h-[min(68svh,660px)] min-h-[380px] lg:order-first">
          <div ref={ref} data-liquid="strong" className="relative h-full overflow-hidden rounded-lg border hairline bg-[#020307]">
            <SceneBox index={index} className="absolute inset-0" camera={{ fov: 45, position: [0, 0, 34] }} fallback={<BH2D caption="Anatomy · 2D schematic" />}>
              <OrbitRigInline state={orbit} />
              <BHGroup rs={1} jet={part === "jets"} diskBoost={part === "disk" ? 1.5 : 1} showPaths={part === "photon"} labels />
            </SceneBox>
            <div className="absolute left-4 top-4"><Tag kind="model">Schwarzschild geometry · schematic</Tag></div>
          </div>
        </Reveal>
        <div className="space-y-4">
          <Head index={index} active={active} title="Anatomy of a Black Hole" size="md" />
          <P active={active} delay={0.45}>
            Select a component to isolate it on the model. <strong>Not every black hole looks like this</strong> — a quiet, isolated hole shows neither glowing disk nor jets.
          </P>
          <div className="divide-y divide-white/10 border-y hairline">
            {PART_LIST.map((p, i) => {
              const selected = part === p.k;
              return (
                <div key={p.k}>
                  <button
                    onClick={() => setPart(p.k)}
                    aria-expanded={selected}
                    className={cn(
                      "flex w-full items-center justify-between py-2.5 text-left transition-colors",
                      selected ? "text-amber" : "text-ink/68 hover:text-ink"
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <span className="font-mono text-[10px] tabular-nums text-ink/38">0{i + 1}</span>
                      <span className="font-mono text-[11px] uppercase tracking-[0.14em]">{p.label}</span>
                    </span>
                    <span className="font-mono text-[11px] text-ink/40">{selected ? "—" : "+"}</span>
                  </button>
                  <AnimatePresence initial={false}>
                    {selected && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden pb-3 pl-7 text-[12.5px] leading-relaxed text-ink/72"
                      >
                        {p.desc}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
          <SourceNote className="opt">Sizes are for a non-spinning Schwarzschild hole; a spinning (Kerr) hole's shadow is smaller and shifted. Radii in units of Rs = 2GM/c².</SourceNote>
        </div>
      </div>
    </Page>
  );
}

/* ================================================================== 13 · Gravitational Lensing */
export function S13({ index }: SectionProps) {
  const active = useActive(index);
  const [paths, setPaths] = useState(true);
  const [mass, setMass] = useState(1);
  const { state: orbit, ref } = useOrbit({ dist: 40, goalDist: 40, minDist: 16, maxDist: 90, auto: 0.07, pitch: 0.06, yaw: 1.4 });
  useEffect(() => {
    orbit.goalDist = 40 / mass;
  }, [mass, orbit]);
  return (
    <Page>
      <div className="grid items-center gap-7 lg:grid-cols-[minmax(320px,0.78fr)_1.22fr] lg:gap-10">
        <div className="space-y-4">
          <Head index={index} active={active} title="Gravitational Lensing" />
          <P active={active} delay={0.45}>
            Mass curves spacetime, so light following that curve <strong>bends around</strong> a black hole. Background stars get displaced, magnified and smeared into arcs — and the sky appears to wrap around the hole.
          </P>
          <Bullets
            active={active}
            delay={0.6}
            items={[
              { h: "Weak deflection.", t: "For a distant star, the bending angle is α ≈ 2Rs/b (b = impact parameter) — twice the Newtonian value, confirmed by the 1919 eclipse." },
              { h: "Strong lensing.", t: "Light passing close enough can loop around the hole: you can see the same source in several places at once, and the far side of the disk appears bent above and below." },
              { h: "The shadow.", t: "Rays with b < 2.6 Rs are captured. What's left is a dark disk ringed by intensely lensed light — the signature the EHT photographed." },
            ]}
          />
          <Reveal active={active} delay={0.85} className="space-y-3">
            <div className="glass p-4" data-keep-focus>
              <Slider label="Mass scale (zoom / Rs)" value={mass} min={0.6} max={1.8} step={0.02} onChange={setMass} display={`${mass.toFixed(2)}×`} color="#FFD9A0" />
              <div className="mt-3 flex items-center justify-between gap-3">
                <button onClick={() => setPaths((p) => !p)} aria-pressed={paths} className={cn("rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-all", paths ? "border-cyan bg-cyan/15 text-cyan" : "border-white/12 text-ink/55 hover:text-ink")}>
                  Photon trajectories {paths ? "on" : "off"}
                </button>
                <span className="font-mono text-[9.5px] text-ink/40">drag to orbit</span>
              </div>
            </div>
            <Callout title="Different lens, same physics" tone="violet">
              Galaxies and galaxy clusters lens light too — that's how we map dark matter. A black hole is simply the compact extreme of the same effect.
            </Callout>
          </Reveal>
        </div>
        <Reveal active={active} delay={0.3} y={40} className="h-[min(68svh,660px)] min-h-[380px]">
          <div ref={ref} data-liquid="strong" className="relative h-full overflow-hidden rounded-2xl border hairline bg-black">
            <SceneBox index={index} className="absolute inset-0" camera={{ fov: 45, position: [0, 0, 40] }} fallback={<BH2D caption="Lensing · 2D schematic" />}>
              <OrbitRigInline state={orbit} />
              <BHGroup rs={1} diskBoost={0.85} showPaths={paths} />
            </SceneBox>
            <div className="absolute left-3 top-3"><Tag kind="model">Photon orbits integrated from the Schwarzschild geodesic equation</Tag></div>
            <div className="pointer-events-none absolute bottom-3 left-4 font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink/40">Blue &amp; amber lines = light paths · black = captured</div>
          </div>
        </Reveal>
      </div>
    </Page>
  );
}

/* ================================================================== 14 · Near the Event Horizon */
export function S14({ index }: SectionProps) {
  const active = useActive(index);
  const reduced = settings.use((s) => s.reducedMotion);
  const globalPaused = settings.use((s) => s.paused);
  const [x, setX] = useState(6); // r / Rs
  const [clock, setClock] = useState(0);
  useEffect(() => {
    if (!active || reduced || globalPaused) return;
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
  }, [active, reduced, globalPaused]); // eslint-disable-line react-hooks/exhaustive-deps
  const [tab, setTab] = useState<"clocks" | "well">("clocks");
  const [mass, setMass] = useState(1.2);
  const { state: orbit, ref: wellRef } = useOrbit({ dist: 24, goalDist: 24, minDist: 13, maxDist: 42, auto: 0.08, pitch: 0.48, yaw: 0.65 });
  const gamma = 1 / Math.sqrt(Math.max(1e-6, 1 - 1 / x));
  const tickLocal = Math.max(0.02, 1 / gamma);
  return (
    <Page>
      <div className="grid items-center gap-7 lg:grid-cols-[minmax(320px,0.8fr)_1.2fr] lg:gap-10">
        <div className="space-y-4">
          <Head index={index} active={active} title="Near the Event Horizon" />
          <P active={active} delay={0.45}>
            Close to a black hole, <strong>time runs slower relative to a distant observer</strong>. The clock of someone hovering near the horizon ticks at 1/γ of yours, where γ = 1/√(1 − Rₛ/r). At the horizon itself, γ diverges — their clock appears to stop.
          </P>
          <Bullets
            active={active}
            delay={0.6}
            items={[
              { h: "Distant observer.", t: "Sees the infaller slow, redden and fade at the horizon — but never sees it cross." },
              { h: "The infaller.", t: "Crosses the horizon in finite proper time, noticing nothing sudden: gravity is locally smooth (equivalence principle)." },
              { h: "Size matters.", t: "Tidal forces scale as 1/M² — falling into a supermassive hole (Sgr A*, M87*) would be gentle at the horizon, unlike a stellar-mass hole." },
            ]}
          />
          <Callout title="What you'd actually feel" tone="amber">
            For stellar-mass holes the tidal stretching (“spaghettification”) becomes fatal well before the horizon. For supermassive holes it is mild at the horizon — though the accretion environment around real holes is extremely hostile long before you arrive.
          </Callout>
        </div>
        <Reveal active={active} delay={0.3} y={40} className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Segmented value={tab} onChange={setTab} options={[{ value: "clocks", label: "Time dilation clocks" }, { value: "well", label: "Spacetime curvature" }]} />
            <Tag kind="illustrative">{tab === "well" ? "Explanatory analogy · not literal fabric" : "dτ/dt = √(1 − Rₛ/r)"}</Tag>
          </div>
          {tab === "clocks" ? (
            <Panel className="p-5">
              <div className="flex items-baseline justify-between">
                <span className="mono-label">Hovering at r = <span className="text-ink">{x.toFixed(2)}</span> Rₛ</span>
                <span className="font-mono text-[11px] text-ink/60">Rₛ = 2GM/c²</span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-5 sm:grid-cols-3">
                <Stat active={active} value={gamma} decimals={gamma > 100 ? 0 : 2} suffix="×" label="time-dilation factor γ" note="t_distant = γ · t_local" />
                <Stat active={active} value={1 / gamma} decimals={1 / gamma > 0.01 ? 3 : 6} suffix="×" label="local clock rate" />
                <Stat active={active} value={(1 - 1 / x) * 100} decimals={1} suffix="%" label="gravity-well depth (1 − Rₛ/r)" />
              </div>
              <div className="mt-4">
                <Slider label="Distance from the centre" value={x} min={1.01} max={40} step={0.01} onChange={setX} display={`${x.toFixed(2)} Rₛ`} color="#FFB27A" />
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {[
                  { t: "Distant observer", rate: 1, c: "#83E8FF" },
                  { t: "Hovering observer", rate: tickLocal, c: "#FFB27A" },
                ].map((o) => (
                  <div key={o.t} className="rounded-xl border border-white/10 bg-void/40 p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em]" style={{ color: o.c }}>{o.t}</span>
                      <span className="font-mono text-[10px] text-ink/50">{o.rate.toFixed(o.rate > 0.01 ? 2 : 5)} ticks/s</span>
                    </div>
                    <div className="mt-2 flex h-6 items-end gap-[3px]">
                      {Array.from({ length: 26 }).map((_, i) => {
                        const phase = ((i / 26) * Math.PI * 2) % (Math.PI * 2);
                        const on = (clock * o.rate * 2.4 + phase) % (Math.PI * 2) < Math.PI;
                        return <span key={i} className="h-full flex-1 rounded-sm transition-colors duration-150" style={{ background: on ? o.c : "rgba(255,255,255,0.09)", opacity: on ? 0.92 : 1 }} />;
                      })}
                    </div>
                  </div>
                ))}
              </div>
              <SourceNote className="mt-3">Schwarzschild time dilation: dτ/dt = √(1 − Rₛ/r). The two clocks above are illustrative animations of the ratio, not a simulation.</SourceNote>
            </Panel>
          ) : (
            <div className="flex flex-col gap-3">
              <div ref={wellRef} data-liquid="strong" className="relative h-[min(46svh,420px)] min-h-[280px] overflow-hidden rounded-2xl border hairline bg-gradient-to-b from-[#060916] to-void">
                <SceneBox index={index} className="absolute inset-0" camera={{ fov: 46, position: [0, 12, 22] }} caption="2D fallback — enable 3D for the interactive curvature well.">
                  <Suspense fallback={null}>
                    <SpacetimeWell mass={mass} orbit={orbit} active={active} />
                  </Suspense>
                </SceneBox>
                <div className="pointer-events-none absolute bottom-3 left-4 font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink/45">
                  Drag to orbit · orbital speed scales with √M
                </div>
              </div>
              <div className="glass p-4" data-keep-focus>
                <Slider label="Central mass scale (curvature depth)" value={mass} min={0.4} max={2.2} step={0.05} onChange={setMass} display={`${mass.toFixed(2)}×`} color="#FFB27A" />
                <SourceNote className="mt-2">
                  Explanatory analogy inspired by Flamm's paraboloid / gravitational potential: real spacetime is 4-dimensional curvature, not a physical rubber sheet <Cite id="schwarzschild1916" />.
                </SourceNote>
              </div>
            </div>
          )}
        </Reveal>
      </div>
    </Page>
  );
}

/* ================================================================== 15 · Types */
const TYPES = [
  { k: "Stellar-mass", range: "≈ 3–100 M☉", c: "#FFB27A", ex: ["Cygnus X-1 — 21.2 ± 2.2 M☉, X-ray binary (Miller-Jones+ 2021)", "GW150914 — merger of 36 + 29 M☉ → 62 M☉ (LIGO/Virgo 2016)"], how: "Core-collapse supernovae, fallback, or direct (failed) collapse of massive stars; also grown through binary mergers." },
  { k: "Intermediate-mass", range: "≈ 10²–10⁵ M☉", c: "#B79BFF", ex: ["HLX-1 in ESO 243-49 — ~9×10³–9×10⁴ M☉ candidate (Webb+ 2012)", "GW190521 — 85 + 66 M☉ → ~142 M☉ remnant (LIGO/Virgo 2020)"], how: "Leading candidates and merger products; formation channels and exact boundaries remain actively studied." },
  { k: "Supermassive", range: "≈ 10⁵–10¹⁰ M☉", c: "#83E8FF", ex: ["Sgr A* — (4.297 ± 0.012 stat ± 0.040 sys) × 10⁶ M☉ (GRAVITY 2022)", "M87* — (6.5 ± 0.7) × 10⁹ M☉, imaged 2019 (EHT)"], how: "Reside in galactic centres; grown by accretion and mergers over cosmic time." },
];

export function S15({ index }: SectionProps) {
  const active = useActive(index);
  const st = useSectionState(index);
  return (
    <Page>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-[680px]">
            <Head index={index} active={active} title="The Different Types of Black Holes" size="md" />
            <P active={active} delay={0.4} className="mt-2">
              Classified by mass alone — <strong>three families</strong> spanning more than nine orders of magnitude, from collapsed stars to galactic-centre giants.
            </P>
          </div>
          <SourceNote className="max-w-[360px]">
            Measured masses: <Cite id="cygx1" />, <Cite id="ligo2016" />, <Cite id="ligo2020" />, <Cite id="gravity2022" />, <Cite id="eht2019" />. HLX-1 <Cite id="webb2012" /> is an order-of-magnitude candidate.
          </SourceNote>
        </div>

        <Reveal active={active} delay={0.28} y={24} className="border-y hairline py-4">
          <div className="mono-label mb-2 !text-[9.5px]">Mass scale · logarithmic (M☉)</div>
          <div className="h-[min(34svh,290px)] min-h-[210px]"><MassChart active={st !== "far"} /></div>
        </Reveal>

        <div className="grid gap-6 md:grid-cols-3 md:gap-8">
          {TYPES.map((t, i) => (
            <Reveal key={t.k} active={active} delay={0.45 + i * 0.1}>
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

/* ================================================================== 16 · Can Black Holes Die? */
export function S16({ index }: SectionProps) {
  const active = useActive(index);
  const st = useSectionState(index);
  return (
    <Page>
      <div className="grid items-center gap-7 lg:grid-cols-[minmax(320px,0.8fr)_1.2fr] lg:gap-10">
        <div className="space-y-4">
          <Head index={index} active={active} title="Can Black Holes Die?" />
          <P active={active} delay={0.45}>
            In <strong>quantum field theory in curved spacetime</strong>, Stephen Hawking (1974) predicted that black holes radiate thermally at a temperature inversely proportional to their mass — <span className="font-mono text-cyan">T = ħc³/(8πGMk_B)</span> — and therefore slowly <strong>evaporate</strong> <Cite id="hawking1974" />.
          </P>
          <Bullets
            active={active}
            delay={0.6}
            items={[
              { h: "Tiny and cold.", t: <>A 1 M☉ black hole has a theoretical <Term id="hawking">Hawking temperature</Term> of ≈ 6.17 × 10⁻⁸ K — far colder than the 2.725 K cosmic microwave background, so it absorbs far more radiation than it emits.</> },
              { h: "Astronomically long.", t: "Evaporation time scales as M³: ≈ 2.1 × 10⁶⁷ years for 1 M☉ (ignoring CMB accretion), and ≈ 10⁹⁶–10¹⁰⁰ years for supermassive holes — vastly longer than the Universe's age (≈13.8 Gyr)." },
              { h: "It speeds up as it shrinks.", t: "Lower mass means higher temperature: if a hole ever shrank far enough, its final moments would end in a burst of high-energy radiation." },
            ]}
          />
          <Callout title="Theoretical prediction, not observed" tone="amber">
            <b>Hawking radiation has never been directly observed from an astrophysical black hole.</b> It is a semi-classical prediction — not an established astronomical measurement — and remains linked to the unresolved black-hole information puzzle.
          </Callout>
        </div>
        <Reveal active={active} delay={0.3} y={40} className="flex flex-col gap-3">
          <Panel className="min-h-[320px] p-4">
            <div className="mono-label mb-1 !text-[9.5px]">Evaporation time &amp; Hawking temperature vs mass (theoretical)</div>
            <div className="h-[min(46svh,380px)]"><HawkingChart active={st !== "far"} /></div>
          </Panel>
          <SourceNote>
            Curves computed from Hawking's formulae <Cite id="hawking1974" />: t = 5120πG²M³/(ħc⁴), T = ħc³/(8πGMk_B) ≈ 6.17 × 10⁻⁸ (M☉/M) K. The dashed line marks ≈13.8 Gyr (age of the Universe).
          </SourceNote>
        </Reveal>
      </div>
    </Page>
  );
}

void lerp;
void smooth;
void rsKm;
