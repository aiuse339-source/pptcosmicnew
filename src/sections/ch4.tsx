import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { animate as anime } from "animejs";
import { rt, settings, useActive, useSectionState } from "@/state/store";
import { Head, Page, P, type SectionProps } from "./shell";
import { Cite, Icon, MagButton, Reveal, Segmented, SourceNote, Tag, Term } from "@/components/ui";
import { DataStoryHeader, FinalFrameStage } from "@/components/SlideLayouts";
import { EditorialColumnShowcase } from "@/components/cosmic21";
import { SceneBox } from "@/scenes/SceneBox";
import { BlackHole, makeStarTexture, useScreenAnchor } from "@/scenes/blackhole";
import { GrowthChart, H0Chart, S8Chart } from "@/charts/charts";
import { LOG_END, LOG_START, ZOOM_LAYERS } from "@/scenes/FinalZoom";
import { REFERENCES } from "@/data/references";
import { AGE_GYR, fmtDistance } from "@/lib/cosmo";
import { clamp, smooth } from "@/lib/rng";
import { cn } from "@/utils/cn";

const FinalZoom = lazy(() => import("@/scenes/FinalZoom"));

/* ---------------------------------------------------------------- 17 · Comparison (Layout E: Architectural Split Comparison) */
const ROWS: { k: string; void: string; abyss: string; note?: string }[] = [
  { k: "Physical scale", void: "Tens to hundreds of millions of light-years across", abyss: "Kilometres to billions of kilometres across", note: "≈20 orders of magnitude apart" },
  { k: "Matter density", void: "Far below cosmic mean (varies by definition, radius & size)", abyss: "Mass inside Schwarzschild radius (Rₛ ≈ 2.95 km/M☉)" },
  { k: "Gravitational regime", void: "Weak-field expanding cosmology (general relativity)", abyss: "Extreme strong-field curvature (general relativity)", note: "Same fundamental theory — Einstein's field equations" },
  { k: "Formation process", void: "Gravity drained matter outward over billions of years", abyss: "Core collapse (SN, fallback, or direct) & mergers" },
  { k: "Spacetime boundary", void: "Ordinary, smooth spacetime — no boundary", abyss: "One-way causal boundary (event horizon)" },
  { k: "Observational evidence", void: "Redshift surveys (SDSS, 2dF), lensing, CMB", abyss: "X-ray binaries, gravitational waves, EHT images" },
  { k: "Role in cosmology", void: "Structure growth, dark energy, initial conditions", abyss: "Strong-field GR, stellar evolution, galactic centres" },
];

export function S17({ index }: SectionProps) {
  const active = useActive(index);
  const [row, setRow] = useState<number | null>(null);
  return (
    <Page>
      <div className="space-y-6">
        <DataStoryHeader
          eyebrow="17 / 20 · Two Mysteries"
          headline="Cosmic Voids vs Black Holes"
          summary="Both appear dark, yet they are not opposite versions of the same object: one is ordinary space with very little matter; the other is a region you cannot leave."
          right={
            <div className="flex gap-6 font-mono text-[9.5px] uppercase tracking-[0.16em]">
              <div className="border-l-2 border-cyan pl-3">
                <div className="text-cyan">Cosmic Void</div>
                <div className="mt-0.5 text-ink/45">Weak-field GR</div>
              </div>
              <div className="border-l-2 border-amber pl-3">
                <div className="text-amber">Black Hole</div>
                <div className="mt-0.5 text-ink/45">Strong-field GR</div>
              </div>
            </div>
          }
        />

        <Reveal active={active} delay={0.35} y={20}>
          <div className="overflow-hidden border-b hairline" data-scroll-lock>
            <div className="grid grid-cols-[minmax(120px,0.85fr)_minmax(0,1.55fr)_minmax(0,1.55fr)] border-b hairline font-mono text-[9.5px] uppercase tracking-[0.18em]">
              <div className="px-3 py-2.5 text-ink/42">Property</div>
              <div className="px-3 py-2.5 text-cyan">Cosmic void</div>
              <div className="px-3 py-2.5 text-amber">Black hole</div>
            </div>
            <div className="divide-y divide-white/[0.08]">
              {ROWS.map((r, i) => (
                <button
                  key={r.k}
                  onMouseEnter={() => setRow(i)}
                  onFocus={() => setRow(i)}
                  className={cn(
                    "grid w-full grid-cols-[minmax(120px,0.85fr)_minmax(0,1.55fr)_minmax(0,1.55fr)] text-left transition-colors",
                    row === i ? "bg-white/[0.045]" : "bg-transparent hover:bg-white/[0.025]"
                  )}
                >
                  <div className="px-3 py-2.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink/52">{r.k}</div>
                  <div className="px-3 py-2.5 text-[12.5px] leading-snug text-ink/86">{r.void}</div>
                  <div className="px-3 py-2.5 text-[12.5px] leading-snug text-ink/86">{r.abyss}</div>
                  {r.note && <div className="col-span-3 px-3 pb-2 font-mono text-[9.5px] text-ink/45">{r.note}</div>}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        <div className="opt flex flex-wrap items-center justify-between gap-4">
          <div className="grid flex-1 gap-5 md:grid-cols-3">
            {[
              { t: "Under-dense web region", b: "No horizon, no boundary, nothing to fall into.", c: "#7fd4e6" },
              { t: "Causal horizon boundary", b: "Signals inside cannot escape; not a solid surface.", c: "#e8b06d" },
              { t: "Continuous spacetime", b: "Neither is a literal hole or tear in space.", c: "#b6b4e8" },
            ].map((c) => (
              <div key={c.t} className="border-l pl-3" style={{ borderColor: `${c.c}66` }}>
                <div className="font-mono text-[9.5px] uppercase tracking-[0.14em]" style={{ color: c.c }}>{c.t}</div>
                <div className="mt-0.5 text-[12px] text-ink/60">{c.b}</div>
              </div>
            ))}
          </div>
          <SourceNote>
            <Cite id="schwarzschild1916" /><Cite id="cardoso2019" />
          </SourceNote>
        </div>
      </div>
    </Page>
  );
}

/* ---------------------------------------------------------------- 18 · What Do They Teach Us? (Layout G: Editorial Scientific Data Story) */
export function S18({ index }: SectionProps) {
  const active = useActive(index);
  const st = useSectionState(index);
  const [tab, setTab] = useState<"growth" | "tension">("tension");
  const on = st !== "far";

  return (
    <Page>
      <div className="space-y-6">
        <DataStoryHeader
          eyebrow="18 / 20 · Two Mysteries"
          headline="What Do They Teach Us?"
          summary="Opposite ends of scale probing the same fundamental laws — where models agree, our physics strengthens; where tensions persist, new physics may hide."
          right={
            <Segmented
              value={tab}
              onChange={setTab}
              options={[
                { value: "tension", label: "H₀ & S₈ tensions" },
                { value: "growth", label: "Growth of structure" },
              ]}
            />
          }
        />

        {/* Three editorial insight columns */}
        <EditorialColumnShowcase
          active={active}
          items={[
            {
              index: "01 · Theory",
              title: "General relativity",
              meta: "20+ orders of scale",
              accent: "#7fd4e6",
              body: <>Tested across 20+ orders of magnitude — from expanding voids to EHT shadows, S2 precession &amp; gravitational waves.</>,
            },
            {
              index: "02 · Composition",
              title: "Dark sector physics",
              meta: "ΛCDM probes",
              accent: "#e8b06d",
              body: <>Void counts &amp; shapes constrain <Term id="dark-matter">dark matter</Term> and <Term id="dark-energy">dark energy</Term>; black holes expose extreme gravity.</>,
            },
            {
              index: "03 · Frontier",
              title: "Open tensions",
              meta: "Active research",
              accent: "#b6b4e8",
              body: <>The <Term id="hubble-tension">H₀ tension</Term>, <Term id="s8-tension">S₈ tension</Term>, supermassive seeds, and Hawking&apos;s information puzzle remain unresolved.</>,
            },
          ]}
        />

        {/* Full-width Data Story Visual Stage */}
        <Reveal active={active} delay={0.35} y={20}>
          {tab === "growth" ? (
            <div className="border-y hairline py-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="mono-label !text-[9.5px]">Linear growth of structure in flat ΛCDM (Ωₘ = 0.311)</span>
                <Tag kind="model">Theory curve</Tag>
              </div>
              <div className="h-[min(36svh,310px)] min-h-[220px]"><GrowthChart active={on} /></div>
            </div>
          ) : (
            <div className="grid gap-6 border-y hairline py-4 lg:grid-cols-2">
              <div>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="mono-label !text-[9.5px] !text-cyan">Chart A · Hubble Constant H₀ (km/s/Mpc)</span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink/42">Early vs late universe</span>
                </div>
                <div className="h-[min(34svh,290px)] min-h-[210px]"><H0Chart active={on} /></div>
              </div>
              <div className="lg:border-l lg:border-white/10 lg:pl-6">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="mono-label !text-[9.5px] !text-[#b6b4e8]">Chart B · Clustering S₈ (dimensionless)</span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink/42">S₈ ≡ σ₈ √(Ωₘ / 0.3)</span>
                </div>
                <div className="h-[min(34svh,290px)] min-h-[210px]"><S8Chart active={on} /></div>
              </div>
            </div>
          )}
        </Reveal>

        <SourceNote>
          {tab === "growth"
            ? <>Computed from linear perturbation theory in flat ΛCDM (<Cite id="planck2018" />): dark energy flattens late-time growth.</>
            : <>Two separate physical axes — never combined. H₀: <Cite id="planck2018" />, <Cite id="riess2022" />, <Cite id="wong2020" />. S₈: <Cite id="planck2018" />, <Cite id="heymans2021" />, <Cite id="abbott2022" />.</>}
        </SourceNote>
      </div>
    </Page>
  );
}

/* ---------------------------------------------------------------- 19 · The Final Journey (Layout J: Final Cinematic Frame) */
function ScaleReadout({ tRef }: { tRef: React.MutableRefObject<number> }) {
  const a = useRef<HTMLSpanElement>(null);
  const b = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let id = 0;
    const loop = () => {
      id = requestAnimationFrame(loop);
      const logV = LOG_START + (LOG_END - LOG_START) * clamp(tRef.current, 0, 1);
      if (a.current) a.current.textContent = `field of view ≈ ${fmtDistance(Math.pow(10, logV) * 2)}`;
      let best = 0;
      let bd = 99;
      ZOOM_LAYERS.forEach((l, i) => {
        const d = Math.abs(logV - Math.log10(l.R) - 0.25);
        if (d < bd) (bd = d, (best = i));
      });
      if (b.current) b.current.textContent = tRef.current < 0.1 ? "A black hole" : ZOOM_LAYERS[best].name;
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [tRef]);
  return (
    <div className="text-right">
      <div className="display text-[clamp(20px,2.4vw,34px)] text-ink"><span ref={b} /></div>
      <div className="mono-label mt-1 !text-ink/55"><span ref={a} /></div>
    </div>
  );
}

export function S19({ index }: SectionProps) {
  const active = useActive(index);
  const globalPaused = settings.use((s) => s.paused);
  const tRef = useRef(0);
  const [t, setT] = useState(0);
  const [phase, setPhase] = useState(0);
  const [playing, setPlaying] = useState(false);
  const anim = useRef<{ pause: () => void } | null>(null);
  const obj = useRef({ v: 0 });
  const lastSet = useRef(0);

  const start = (from = 0) => {
    anim.current?.pause();
    obj.current.v = from;
    tRef.current = from;
    setT(from);
    setPhase(0);
    setPlaying(true);
    const reduced = settings.get().reducedMotion;
    anim.current = anime(obj.current, {
      v: 1,
      duration: Math.max(120, (reduced ? 9000 : 26000) * (1 - from)),
      ease: "inOutSine",
      onUpdate: () => {
        tRef.current = obj.current.v;
        const now = performance.now();
        if (now - lastSet.current > 70) {
          lastSet.current = now;
          setT(obj.current.v);
        }
      },
      onComplete: () => {
        tRef.current = 1;
        setT(1);
        setPlaying(false);
      },
    });
  };
  useEffect(() => {
    if (active) {
      if (settings.get().paused) return;
      const id = setTimeout(() => start(0), 700);
      return () => clearTimeout(id);
    }
    anim.current?.pause();
    setPlaying(false);
    tRef.current = 0;
    setT(0);
    setPhase(0);
  }, [active]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!active) return;
    if (globalPaused) {
      anim.current?.pause();
      setPlaying(false);
    } else if (tRef.current < 0.99 && !playing) {
      start(tRef.current);
    }
  }, [globalPaused]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => anim.current?.pause(), []);
  useEffect(() => {
    if (t >= 0.985 && phase === 0) setPhase(1);
    else if (t < 0.93 && phase !== 0) setPhase(0);
  }, [t, phase]);
  useEffect(() => {
    if (phase !== 1) return;
    const id = setTimeout(() => setPhase(2), 4600);
    return () => clearTimeout(id);
  }, [phase]);

  const holeOpacity = 1 - smooth(0.0, 0.14, t);
  return (
    <FinalFrameStage>
      <SceneBox index={index} className="absolute inset-0" camera={{ fov: 50, position: [0, 0, 12] }} caption="2D schematic — enable 3D for the zoom-out.">
        <Suspense fallback={null}>
          <FinalZoom tRef={tRef} />
        </Suspense>
      </SceneBox>
      {holeOpacity > 0.01 && (
        <SceneBox index={index} className="absolute inset-0" camera={{ fov: 45, position: [0, 0, 30] }} fallback={<div className="h-full w-full" />}>
          <BHStart opacity={holeOpacity} />
        </SceneBox>
      )}
      <motion.div className="pointer-events-none absolute inset-0 bg-[#020307]" animate={{ opacity: phase === 2 ? 0.62 : phase === 1 ? 0.24 : 0 }} transition={{ duration: 2.2 }} />
      <div className="absolute left-0 right-0 top-0 px-[5vw] pt-20 md:pl-[max(7.2vw,72px)]">
        <div className="flex items-start justify-between gap-6">
          <Head index={index} active={active} title="The Final Journey" size="md" />
          <Reveal active={active} delay={0.6} className="hidden sm:block"><ScaleReadout tRef={tRef} /></Reveal>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-[46%] flex -translate-y-1/2 flex-col items-center px-6 text-center">
        <AnimatePresence>
          {phase >= 1 && (
            <motion.p key="q1" initial={{ opacity: 0, y: 16 }} animate={{ opacity: phase === 2 ? 0.68 : 1, y: 0 }} transition={{ duration: 1.8, ease: [0.2, 0.8, 0.2, 1] }} className="display max-w-[920px] text-[clamp(16px,2.1vw,30px)] !font-normal !leading-[1.32] text-ink">
              We have explored the darkest extremes of the universe.
            </motion.p>
          )}
          {phase === 2 && (
            <motion.div key="q2" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 2.0, ease: [0.2, 0.8, 0.2, 1] }} className="mt-5 flex flex-col items-center">
              <div className="mb-5 h-px w-20 bg-white/30" />
              <p className="display text-gradient max-w-[980px] text-[clamp(22px,3.6vw,54px)] !leading-[1.12]">
                Yet the greatest mystery may not be what exists in the darkness, but how much of the universe we have yet to understand.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="absolute inset-x-0 bottom-[84px] flex justify-center px-6" data-keep-focus>
        <div className="flex w-[min(680px,94vw)] items-center gap-3 border border-white/14 bg-[#020307]/82 px-4 py-2.5">
          <MagButton variant="icon" title={playing ? "Pause" : t >= 0.99 ? "Replay" : "Play"} onClick={() => (playing ? (anim.current?.pause(), setPlaying(false)) : start(t >= 0.99 ? 0 : t))} className="!h-8 !w-8 shrink-0">
            <Icon name={playing ? "pause" : t >= 0.99 ? "reset" : "play"} size={13} />
          </MagButton>
          <div className="flex-1">
            <Sliderless value={t} onChange={(v) => { anim.current?.pause(); setPlaying(false); tRef.current = v; setT(v); }} />
          </div>
          {phase >= 1 && (
            <button onClick={() => settings.set({ overlay: "quiz" })} className="shrink-0 rounded-sm border border-white/25 bg-white/[0.06] px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-void">
              Quiz
            </button>
          )}
        </div>
      </div>
    </FinalFrameStage>
  );
}

function Sliderless({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <span className="mono-label !text-ink/60">Black hole → galaxy → cosmic web → voids</span>
        <span className="font-mono text-[11px] text-ink/85 tabular-nums">{Math.round(value * 100)}%</span>
      </div>
      <input type="range" className="cosmic" min={0} max={1} step={0.002} value={value} onChange={(e) => onChange(parseFloat(e.target.value))} style={{ ["--v" as string]: `${value * 100}%`, ["--c" as string]: "#f2f4f8" } as React.CSSProperties} />
    </label>
  );
}

function BHStart({ opacity }: { opacity: number }) {
  const tex = useMemo(() => makeStarTexture(1024, 3), []);
  const { anchor, einstein } = useScreenAnchor({ x: 0, y: 0, z: 0 }, 1);
  return <BlackHole rs={1} diskOpacity={opacity} lensTex={tex} lensCenter={anchor} lensEinstein={einstein} lensOpacity={opacity} />;
}

/* ---------------------------------------------------------------- 20 · References and Sources (Premium Scientific Publication) */
export function S20({ index }: SectionProps) {
  const active = useActive(index);
  return (
    <Page>
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(280px,0.58fr)_1.42fr] lg:gap-12">
        <div className="space-y-6 lg:border-r lg:border-white/10 lg:pr-8 lg:pt-2">
          <Head index={index} active={active} title="References and Sources" size="md" />
          <P active={active} delay={0.35}>
            Peer-reviewed publications, observatory collaborations, and cosmological surveys behind every figure in this presentation.
          </P>
          <div className="space-y-3 border-t hairline pt-4">
            <div className="mono-label !text-[9px]">Epistemic Labels</div>
            {[
              ["observed", "Established measurement (EHT, GRAVITY, H₀, S₈, redshift surveys)."],
              ["model", "Theoretical prediction (ΛCDM, Schwarzschild/Kerr, Hawking)."],
              ["debated", "Active debate (dark energy evolution, KBC/Eridanus, tensions)."],
            ].map(([k, desc]) => (
              <div key={k} className="space-y-1">
                <Tag kind={k as "observed"} />
                <p className="text-[11.5px] leading-snug text-ink/55">{desc}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <MagButton variant="solid" onClick={() => settings.set({ overlay: "quiz" })}>
              <Icon name="quiz" size={14} /> Knowledge Check
            </MagButton>
            <MagButton onClick={() => rt.goTo(0)}>Back to opening ↑</MagButton>
          </div>
          <div className="font-mono text-[9.5px] leading-relaxed text-ink/35">
            Holes in Space 4.0 · The 21st.dev Cinematic Redesign
          </div>
        </div>

        <Reveal active={active} delay={0.3} y={24}>
          <div data-scroll-lock className="scroll-thin max-h-[min(74svh,700px)] space-y-7 overflow-y-auto pr-4">
            {REFERENCES.map((g) => (
              <section key={g.name}>
                <div className="sticky top-0 z-10 flex flex-wrap items-baseline justify-between gap-2 border-b hairline bg-[#020307]/96 pb-2 pt-1">
                  <h3 className="display text-[19px] text-ink">{g.name}</h3>
                  <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink/42">{g.blurb}</span>
                </div>
                <ul className="divide-y divide-white/[0.06]">
                  {g.items.map((r) => (
                    <li key={r.url}>
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="group flex items-start justify-between gap-4 py-3 transition-colors hover:bg-white/[0.02]"
                      >
                        <div className="min-w-0">
                          <div className="text-[13px] font-medium leading-snug text-ink/90 group-hover:text-[var(--act-accent)]">
                            {r.title}
                          </div>
                          <div className="mt-0.5 text-[11.5px] text-ink/52">{r.by}</div>
                          <div className="mt-0.5 text-[11px] text-ink/40">{r.note}</div>
                        </div>
                        <div className="shrink-0 text-right">
                          <span className="block font-mono text-[9px] uppercase tracking-[0.12em] text-ink/40 group-hover:text-[var(--act-accent)]">
                            {r.used} ↗
                          </span>
                        </div>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </Reveal>
      </div>
    </Page>
  );
}

void AGE_GYR;
