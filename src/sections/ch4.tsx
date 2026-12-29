import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { animate as anime } from "animejs";
import { rt, settings, useActive, useSectionState } from "@/state/store";
import { Bullets, Callout, Head, Page, P, type SectionProps } from "./shell";
import { Cite, Icon, MagButton, Panel, Reveal, Segmented, SourceNote, Tag, Term } from "@/components/ui";
import { SceneBox } from "@/scenes/SceneBox";
import { BlackHole, makeStarTexture, useScreenAnchor } from "@/scenes/blackhole";
import { GrowthChart, H0Chart, S8Chart } from "@/charts/charts";
import { LOG_END, LOG_START, ZOOM_LAYERS } from "@/scenes/FinalZoom";
import { REFERENCES } from "@/data/references";
import { AGE_GYR, fmtDistance } from "@/lib/cosmo";
import { clamp, smooth } from "@/lib/rng";
import { cn } from "@/utils/cn";

const FinalZoom = lazy(() => import("@/scenes/FinalZoom"));

/* ---------------------------------------------------------------- 17 · comparison */
const ROWS: { k: string; void: string; abyss: string; note?: string }[] = [
  { k: "Physical scale", void: "Tens to hundreds of millions of light-years across", abyss: "Kilometres to billions of kilometres across", note: "≈20 orders of magnitude apart" },
  { k: "Matter density", void: "Significantly below the cosmic mean (varies by definition, radius, and size)", abyss: "Mass compressed inside its Schwarzschild radius (Rₛ ≈ 2.95 km/M☉)" },
  { k: "Gravitational regime", void: "Weak-field, expanding cosmology (general relativity)", abyss: "Extreme strong-field curvature (general relativity)", note: "Same fundamental theory — Einstein's field equations — in vastly different regimes" },
  { k: "Formation process", void: "Gravity drained matter outward over billions of years", abyss: "Core collapse (SN, fallback, or direct) & mergers/accretion" },
  { k: "Relationship with spacetime", void: "Ordinary, smooth spacetime — no boundary", abyss: "Bounded by an event horizon: a one-way causal boundary" },
  { k: "Observational evidence", void: "Redshift surveys (SDSS, 2dF), lensing maps, CMB", abyss: "X-ray binaries, gravitational waves, EHT images" },
  { k: "Role in cosmology", void: "Probes of structure growth, dark energy, initial conditions", abyss: "Probes of general relativity, stellar physics, galactic centres" },
];

export function S17({ index }: SectionProps) {
  const active = useActive(index);
  const [row, setRow] = useState<number | null>(null);
  return (
    <Page>
      <div className="space-y-5">
        <div className="grid items-end gap-6 lg:grid-cols-[1fr_auto]">
          <div>
            <Head index={index} active={active} title="Cosmic Voids vs Black Holes" />
            <P active={active} delay={0.45} className="max-w-[70ch]">
              Both are “dark”, and both are famous from movies — but they are <strong>not opposite versions of the same object</strong>. One is a region of ordinary space with very little in it; the other is a region of spacetime you cannot leave.
            </P>
          </div>
          <Reveal active={active} delay={0.6} className="flex gap-2">
            <div className="glass px-4 py-2.5 text-center"><div className="mono-label !text-[9px] !text-cyan">Cosmic void</div><div className="font-mono text-[10.5px] text-ink/60">under-dense region</div></div>
            <div className="glass px-4 py-2.5 text-center"><div className="mono-label !text-[9px] !text-amber">Black hole</div><div className="font-mono text-[10.5px] text-ink/60">event-horizon region</div></div>
          </Reveal>
        </div>

        <Reveal active={active} delay={0.5} y={30}>
          <div className="glass overflow-hidden !rounded-2xl" data-scroll-lock>
            <div className="grid grid-cols-[minmax(120px,1fr)_minmax(0,1.6fr)_minmax(0,1.6fr)] gap-px bg-white/[0.06] font-mono text-[10px] uppercase tracking-[0.12em]">
              <div className="bg-navy/70 px-4 py-3 text-ink/40">Property</div>
              <div className="bg-cyan/[0.07] px-4 py-3 text-cyan">Cosmic void</div>
              <div className="bg-amber/[0.07] px-4 py-3 text-amber">Black hole</div>
            </div>
            <div className="divide-y divide-white/[0.06]">
              {ROWS.map((r, i) => (
                <button key={r.k} onMouseEnter={() => setRow(i)} onFocus={() => setRow(i)} className={cn("grid w-full grid-cols-[minmax(120px,1fr)_minmax(0,1.6fr)_minmax(0,1.6fr)] gap-px text-left transition-colors", row === i ? "bg-white/[0.05]" : "bg-transparent hover:bg-white/[0.03]")}>
                  <div className="px-4 py-3 font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink/55">{r.k}</div>
                  <div className="px-4 py-3 text-[13px] leading-snug text-ink/85">{r.void}</div>
                  <div className="px-4 py-3 text-[13px] leading-snug text-ink/85">{r.abyss}</div>
                  {r.note && <div className="col-span-3 px-4 pb-3 font-mono text-[9.5px] text-cyan/70">{r.note}</div>}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        <div className="opt grid gap-4 md:grid-cols-3">
          {[
            { t: "A void is a region of the cosmic web", b: "Under-dense in matter. No horizon, no boundary, nothing to fall into. Space itself is ordinary.", c: "#83E8FF" },
            { t: "A black hole is bounded by an event horizon", b: "A causal boundary: signals from inside cannot reach the outside. It is not a surface you could stand on.", c: "#FFB27A" },
            { t: "Neither is a 'hole in spacetime'", b: "Spacetime is smooth and continuous in both. One has little in it; the other has too much in too little space.", c: "#B79BFF" },
          ].map((c, i) => (
            <Reveal key={c.t} active={active} delay={0.8 + i * 0.1}>
              <div className="glass h-full p-4">
                <div className="mono-label !text-[9.5px]" style={{ color: c.c }}>{c.t}</div>
                <p className="mt-2 text-[12.5px] leading-relaxed text-ink/70">{c.b}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <SourceNote className="opt">
          Both cosmic voids and black holes are described within <Term id="general-relativity">general relativity</Term>, in weak-field cosmological vs strong-field compact regimes <Cite id="schwarzschild1916" /> <Cite id="cardoso2019" />.
        </SourceNote>
      </div>
    </Page>
  );
}

/* ---------------------------------------------------------------- 18 · what do they teach us */
export function S18({ index }: SectionProps) {
  const active = useActive(index);
  const st = useSectionState(index);
  const [tab, setTab] = useState<"growth" | "tension">("growth");
  const on = st !== "far";
  return (
    <Page>
      <div className="grid items-center gap-7 lg:grid-cols-[minmax(320px,0.82fr)_1.18fr] lg:gap-10">
        <div className="space-y-4">
          <Head index={index} active={active} title="What Do They Teach Us?" />
          <P active={active} delay={0.45}>
            Voids and black holes sit at opposite ends of the size range, but they interrogate the <strong>same physics</strong> — and they do it in complementary ways.
          </P>
          <Bullets
            active={active}
            delay={0.6}
            items={[
              { h: "General relativity.", t: <>Both regimes test <Term id="general-relativity">general relativity</Term> — from weak-field cosmic expansion to strong-field EHT shadows, S2 precession, and gravitational waves.</> },
              { h: "ΛCDM & structure.", t: "Void abundance, sizes and growth test the initial conditions and the expansion history of the standard model." },
              { h: "Dark matter & dark energy.", t: <>Voids trace how <Term id="dark-matter">dark matter</Term> and <Term id="dark-energy">dark energy</Term> shape structure; black holes reveal how matter behaves under extreme gravity.</> },
              { h: "Open questions.", t: <>The nature of dark energy, the <Term id="hubble-tension">H₀ tension</Term>, the <Term id="s8-tension">S₈ tension</Term>, supermassive-black-hole seeds, and whether Hawking's information puzzle has a resolution.</> },
            ]}
          />
          <Callout title="Why both matter" tone="violet">
            Voids probe the <b>largest</b> scales of the Universe; black holes probe the <b>smallest, densest</b> ones. Where they agree with theory, the models are strengthened — where they disagree, new physics may be hiding.
          </Callout>
        </div>
        <Reveal active={active} delay={0.3} y={40} className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <Segmented value={tab} onChange={setTab} options={[{ value: "growth", label: "Growth of structure" }, { value: "tension", label: "H₀ & S₈ tensions" }]} />
            <Tag kind={tab === "growth" ? "model" : "debated"}>{tab === "growth" ? "theory curve" : "two separate axes"}</Tag>
          </div>
          {tab === "growth" ? (
            <Panel className="min-h-[300px] p-4">
              <GrowthChart active={on} />
            </Panel>
          ) : (
            <div className="grid gap-3">
              <Panel className="p-4">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="mono-label !text-[9.5px] !text-cyan">Chart A · Hubble Constant H₀ (km/s/Mpc)</span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-ink/40">early vs late universe</span>
                </div>
                <div className="h-[min(25svh,210px)] min-h-[165px]"><H0Chart active={on} /></div>
              </Panel>
              <Panel className="p-4">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="mono-label !text-[9.5px] !text-violet">Chart B · Clustering Parameter S₈ (dimensionless)</span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-ink/40">S₈ ≡ σ₈ √(Ωₘ / 0.3)</span>
                </div>
                <div className="h-[min(25svh,210px)] min-h-[165px]"><S8Chart active={on} /></div>
              </Panel>
            </div>
          )}
          <SourceNote>
            {tab === "growth"
              ? <>Linear growth in flat ΛCDM (Ωₘ = 0.311, <Cite id="planck2018" />): dark energy flattens growth at late times — computed, not directly measured.</>
              : <>Plotted on separate physical axes (H₀ in km/s/Mpc; S₈ is dimensionless). H₀: <Cite id="planck2018" />, <Cite id="riess2022" />, <Cite id="wong2020" />. S₈: <Cite id="planck2018" />, <Cite id="heymans2021" />, <Cite id="abbott2022" />.</>}
          </SourceNote>
        </Reveal>
      </div>
    </Page>
  );
}

/* ---------------------------------------------------------------- 19 · the final journey */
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
    <div className="relative min-h-[100svh] w-full overflow-hidden">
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
      <motion.div className="pointer-events-none absolute inset-0 bg-void" animate={{ opacity: phase === 2 ? 0.6 : phase === 1 ? 0.22 : 0 }} transition={{ duration: 2.4 }} />
      <div className="absolute left-0 right-0 top-0 px-[5vw] pt-20 md:pl-[max(7.5vw,72px)]">
        <div className="flex items-start justify-between gap-6">
          <Head index={index} active={active} title="The Final Journey" size="md" />
          <Reveal active={active} delay={0.8} className="hidden sm:block"><ScaleReadout tRef={tRef} /></Reveal>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-[46%] flex -translate-y-1/2 flex-col items-center px-6 text-center">
        <AnimatePresence>
          {phase >= 1 && (
            <motion.p key="q1" initial={{ opacity: 0, y: 18, filter: "blur(10px)" }} animate={{ opacity: phase === 2 ? 0.72 : 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 2.2, ease: [0.2, 0.8, 0.2, 1] }} className="display max-w-[920px] text-[clamp(16px,2.1vw,30px)] !font-normal !leading-[1.32] text-ink">
              We have explored the darkest extremes of the universe.
            </motion.p>
          )}
          {phase === 2 && (
            <motion.p key="q2" initial={{ opacity: 0, scale: 0.95, filter: "blur(14px)" }} animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} transition={{ duration: 2.8, ease: [0.2, 0.8, 0.2, 1] }} className="display text-gradient mt-5 max-w-[980px] text-[clamp(22px,3.6vw,54px)] !leading-[1.12]">
              Yet the greatest mystery may not be what exists in the darkness, but how much of the universe we have yet to understand.
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div className="absolute inset-x-0 bottom-[84px] flex justify-center px-6" data-keep-focus>
        <div className="glass flex w-[min(680px,94vw)] items-center gap-3 !rounded-full px-4 py-2.5">
          <MagButton variant="icon" title={playing ? "Pause" : t >= 0.99 ? "Replay" : "Play"} onClick={() => (playing ? (anim.current?.pause(), setPlaying(false)) : start(t >= 0.99 ? 0 : t))} className="!h-8 !w-8 shrink-0">
            <Icon name={playing ? "pause" : t >= 0.99 ? "reset" : "play"} size={13} />
          </MagButton>
          <div className="flex-1">
            <Sliderless value={t} onChange={(v) => { anim.current?.pause(); setPlaying(false); tRef.current = v; setT(v); }} />
          </div>
          {phase >= 1 && (
            <button onClick={() => settings.set({ overlay: "quiz" })} className="shrink-0 rounded-full border border-cyan/40 bg-cyan/10 px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-cyan transition-colors hover:bg-cyan/20">
              Quiz
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Sliderless({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <span className="mono-label !text-ink/60">Black hole → galaxy → cosmic web → voids</span>
        <span className="font-mono text-[11px] text-ink/85 tabular-nums">{Math.round(value * 100)}%</span>
      </div>
      <input type="range" className="cosmic" min={0} max={1} step={0.002} value={value} onChange={(e) => onChange(parseFloat(e.target.value))} style={{ ["--v" as string]: `${value * 100}%`, ["--c" as string]: "#83e8ff" } as React.CSSProperties} />
    </label>
  );
}

/** The starting point of the final journey: a lone black hole, fading as we pull away. */
function BHStart({ opacity }: { opacity: number }) {
  const tex = useMemo(() => makeStarTexture(1024, 3), []);
  const { anchor, einstein } = useScreenAnchor({ x: 0, y: 0, z: 0 }, 1);
  return <BlackHole rs={1} diskOpacity={opacity} lensTex={tex} lensCenter={anchor} lensEinstein={einstein} lensOpacity={opacity} />;
}

/* ---------------------------------------------------------------- 20 · references */
export function S20({ index }: SectionProps) {
  const active = useActive(index);
  return (
    <Page>
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(320px,0.75fr)_1.25fr] lg:gap-12">
        <div className="space-y-5 lg:pt-6">
          <Head index={index} active={active} title="References and Sources" />
          <P active={active} delay={0.45}>
            Every number here comes from the sources listed, or is computed from standard theory (ΛCDM with Planck 2018 parameters; Schwarzschild/Kerr geometry; Hawking's formulae). Click any entry to read the original.
          </P>
          <Reveal active={active} delay={0.6}>
            <Panel className="space-y-3 p-4">
              <div className="mono-label !text-[9.5px]">How to read the labels</div>
              {[
                ["observed", "Established observation", "Cited measurements: EHT images, H₀ & S₈ values, black-hole masses, supervoid parameters."],
                ["model", "Theoretical prediction", "ΛCDM curves, Schwarzschild geometry, Hawking radiation — computed, not measured."],
                ["debated", "Active debate", "Evolving dark energy, supervoid interpretations, supermassive seeds, the Hubble tension."],
              ].map(([k, h, t]) => (
                <div key={k} className="flex items-start gap-3"><Tag kind={k as "observed"}>{h}</Tag><p className="text-[11.5px] leading-snug text-ink/60">{t}</p></div>
              ))}
            </Panel>
          </Reveal>
          <Reveal active={active} delay={0.8} className="flex flex-wrap items-center gap-3">
            <MagButton variant="solid" onClick={() => settings.set({ overlay: "quiz" })}>
              <Icon name="quiz" size={14} /> Take Knowledge Check
            </MagButton>
            <MagButton onClick={() => rt.goTo(0)}>Return to the beginning ↑</MagButton>
            <span className="w-full font-mono text-[9.5px] leading-relaxed text-ink/35">Holes in Space v2.0 · React · Three.js · Motion · Anime.js · Apache ECharts</span>
          </Reveal>
        </div>
        <Reveal active={active} delay={0.35} y={40}>
          <div data-scroll-lock className="scroll-thin max-h-[min(74svh,700px)] space-y-6 overflow-y-auto pr-3">
            {REFERENCES.map((g) => (
              <div key={g.name}>
                <div className="sticky top-0 z-10 -mx-1 bg-void/80 px-1 pb-2 pt-1 backdrop-blur">
                  <div className="display text-[18px] text-ink">{g.name}</div>
                  <div className="text-[11.5px] text-ink/40">{g.blurb}</div>
                </div>
                <ul className="grid gap-2 md:grid-cols-2">
                  {g.items.map((r) => (
                    <li key={r.url}>
                      <a href={r.url} target="_blank" rel="noreferrer noopener" data-liquid="strong" className="glass group block h-full p-3.5 transition-colors hover:border-cyan/50">
                        <div className="flex items-start justify-between gap-2">
                          <div className="text-[12.5px] font-medium leading-snug text-ink group-hover:text-cyan">{r.title}</div>
                          <span className="mt-0.5 shrink-0 text-ink/30 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan">↗</span>
                        </div>
                        <div className="mt-1 text-[11px] leading-snug text-ink/50">{r.by}</div>
                        <div className="mt-1 text-[11px] leading-snug text-ink/40">{r.note}</div>
                        <div className="mt-2 font-mono text-[9px] uppercase tracking-[0.12em] text-cyan/60">used in {r.used}</div>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </Page>
  );
}

void AGE_GYR;
