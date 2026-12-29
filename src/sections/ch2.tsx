import { lazy, Suspense, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { settings, useActive, useSectionState } from "@/state/store";
import { Bullets, Callout, Head, Page, P, type SectionProps } from "./shell";
import { Cite, FlipCard, Icon, MagButton, Reveal, Segmented, Slider, SourceNote, Stat, Tag, Term } from "@/components/ui";
import { DarkMatterView, ExpansionView, GalaxyEnvironment } from "@/exhibits/canvas2d";
import { SceneBox } from "@/scenes/SceneBox";
import { useOrbit } from "@/scenes/orbit";
import type { InteriorFocus } from "@/scenes/VoidInterior";
import { ExpansionChart, ScaleChart } from "@/charts/charts";
import { AGE_GYR, lookbackGyr } from "@/lib/cosmo";

const VoidExplorer = lazy(() => import("@/scenes/VoidExplorer"));
const VoidInterior = lazy(() => import("@/scenes/VoidInterior"));

/* ---------------------------------------------------------------- 07 · Dark Matter and Dark Energy */
export function S07({ index }: SectionProps) {
  const active = useActive(index);
  const st = useSectionState(index);
  const [tab, setTab] = useState<"matter" | "energy">("matter");
  const [t, setT] = useState(AGE_GYR);
  const [play, setPlay] = useState(false);
  const globalPaused = settings.use((s) => s.paused);
  useEffect(() => {
    if (!active || tab !== "energy") setPlay(false);
  }, [active, tab]);
  useEffect(() => {
    if (!play || globalPaused) return;
    let id = 0;
    let last = performance.now();
    const loop = (now: number) => {
      id = requestAnimationFrame(loop);
      const dt = (now - last) / 1000;
      last = now;
      setT((v) => {
        const n = v + dt * 2.6;
        if (n >= 40) {
          setPlay(false);
          return 40;
        }
        return n;
      });
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [play, globalPaused]);
  const accelAgo = lookbackGyr(Math.pow((2 * 0.6889) / 0.3111, 1 / 3) - 1);
  return (
    <Page>
      <div className="grid items-center gap-7 lg:grid-cols-[minmax(310px,0.82fr)_1.18fr] lg:gap-10">
        <div className="space-y-4">
          <Head index={index} active={active} title="Dark Matter and Dark Energy" size="md" />
          <Segmented value={tab} onChange={setTab} options={[{ value: "matter", label: "Dark matter" }, { value: "energy", label: "Dark energy" }]} />
          <AnimatePresence mode="wait">
            {tab === "matter" ? (
              <motion.div key="m" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4 }} className="space-y-4">
                <P active={active} delay={0.45}>
                  The glowing galaxies are only the <strong>tracers</strong>. The scaffolding is <Term id="dark-matter">dark matter</Term>: it does not emit or absorb light, yet its gravity pulled the web together — and it still threads the voids. Dark matter represents roughly <strong>84–85% of all matter</strong> (Planck 2018).<Cite id="planck2018" />
                </P>
                <Bullets
                  active={active}
                  delay={0.6}
                  items={[
                    { h: "Rotation curves.", t: <>Stars at galaxy edges orbit too fast for visible mass alone <Cite id="rubin1980" />.</> },
                    { h: "Gravitational lensing.", t: <>Light bends around more mass than we can see; the Bullet Cluster separates mass from hot gas <Cite id="clowe2006" />.</> },
                    { h: "Structure growth.", t: "Without dark matter, the cosmic web could not have grown from ~10⁻⁵ CMB ripples in ≈13.8 billion years." },
                  ]}
                />
                <Reveal active={active} delay={1} className="opt grid grid-cols-2 gap-5 border-t hairline pt-4">
                  <Stat active={active} value={84.3} decimals={1} suffix="%" label="of all matter is dark" note="Ωc/Ωm, Planck 2018" />
                  <Stat active={active} value={5.4} decimals={1} suffix=" : 1" label="dark : ordinary matter" />
                </Reveal>
              </motion.div>
            ) : (
              <motion.div key="e" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4 }} className="space-y-4">
                <P active={active} delay={0.45}>
                  In the standard <strong>ΛCDM</strong> model, roughly <strong>69% of today's energy density</strong> is <Term id="dark-energy">dark energy</Term> — modelled as a cosmological constant (Ω_Λ ≈ 0.689, Planck 2018). As space expands and matter dilutes, dark energy comes to dominate and expansion accelerates.<Cite id="planck2018" />
                </P>
                <Bullets
                  active={active}
                  delay={0.6}
                  items={[
                    { h: "Model-dependent acceleration onset.", t: `In flat ΛCDM, accelerated expansion began roughly 5–6 billion years ago (here ≈ ${accelAgo.toFixed(1)} Gyr) — a model-dependent estimate, not a directly observed timestamp.` },
                    { h: "Metric expansion, not an explosion.", t: "Space itself stretches between unbound structures; galaxies are not flying outward from a central point." },
                    { h: "Bound regions resist.", t: "Clusters, galaxies, and filaments remain gravitationally bound, while under-dense voids expand faster than the cosmic mean." },
                  ]}
                />
                <Callout title="Honest caveat" tone="amber">
                  Dark energy's physical nature remains unknown. DESI's 2024 BAO results hint at possible evolution (≈2.5–3.9σ, dataset-dependent) — these curves show constant-Λ.<Cite id="desi2024" />
                </Callout>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <Reveal active={active} delay={0.3} y={40} className="flex flex-col gap-3">
          {tab === "matter" ? (
            <>
              <div className="h-[min(48svh,440px)] min-h-[280px]">
                <DarkMatterView active={st !== "far"} />
              </div>
              <SourceNote>Toggle the layers: visible galaxies, the dark-matter field they trace, and the gravitational links between them.</SourceNote>
            </>
          ) : (
            <>
              <div className="grid gap-3 md:grid-cols-[1.25fr_1fr]">
                <div className="h-[min(42svh,400px)] min-h-[240px]">
                  <ExpansionView active={st !== "far"} tGyr={t} />
                </div>
                <div className="glass h-[min(42svh,400px)] min-h-[240px] p-3">
                  <ExpansionChart active={st !== "far" && tab === "energy"} tGyr={t} />
                </div>
              </div>
              <div className="glass flex items-center gap-4 !rounded-2xl px-4 py-3" data-keep-focus>
                <MagButton variant="icon" title={play ? "Pause" : "Play expansion"} onClick={() => (t >= 39.9 ? (setT(1), setPlay(true)) : setPlay((p) => !p))} className="shrink-0">
                  <Icon name={play ? "pause" : "play"} size={14} />
                </MagButton>
                <div className="flex-1">
                  <Slider label="Cosmic time" value={t} min={1} max={40} step={0.1} onChange={(v) => (setPlay(false), setT(v))} display={`${t.toFixed(1)} Gyr${Math.abs(t - AGE_GYR) < 0.4 ? " · today" : t > AGE_GYR ? " · future" : ""}`} color="#FFB27A" />
                </div>
                <button onClick={() => (setPlay(false), setT(AGE_GYR))} className="shrink-0 rounded-full border border-cyan/25 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink/70 hover:border-cyan hover:text-cyan">Today</button>
              </div>
            </>
          )}
        </Reveal>
      </div>
    </Page>
  );
}

/* ---------------------------------------------------------------- 08 · The Giants of Emptiness */
type Giant = "bootes" | "eridanus" | "kbc";
const GIANTS: Record<Giant, { title: string; tag: "observed" | "debated"; size: string; dist: string; status: string; facts: string[]; highlight?: string }> = {
  bootes: {
    title: "Boötes Void",
    tag: "observed",
    size: "≈ 330 Mly across (widely cited; estimates ≈ 250–400)",
    dist: "≈ 700 Mly from the Milky Way",
    status: "Confirmed under-density · its size still tests ΛCDM",
    highlight: "Boötes Void",
    facts: [
      "Discovered by Kirshner, Oemler, Schechter & Shectman (1981): “A million cubic megaparsec void?”",
      "Not empty: ~60 faint, gas-rich galaxies were catalogued inside by the late 1990s",
      "A ~40 Mly filament of galaxies threads the interior",
      "Roughly 3,300 Milky-Way diameters across",
    ],
  },
  eridanus: {
    title: "Eridanus Supervoid",
    tag: "debated",
    size: "R ≈ 220 ± 50 h⁻¹ Mpc ⇒ ≈ 2 billion ly (proposed)",
    dist: "centred at z ≈ 0.22 (≈ 2.9 Gly away)",
    status: "Hypothesis · linked to the CMB Cold Spot, contested",
    highlight: "Eridanus Supervoid (proposed)",
    facts: [
      "Aligned with the CMB Cold Spot (≈ −70 µK, ~5° across)",
      "Shallow, not empty: central δ ≈ −0.14 ± 0.04 (Szapudi et al. 2015)",
      "Standard-ΛCDM ISW explains only ≈10–20% of the cold spot (Kovács et al. 2022)",
      "DES Year-3 lensing confirms the under-density; no decisive anomaly",
    ],
  },
  kbc: {
    title: "KBC Void",
    tag: "debated",
    size: "R ≈ 300 Mpc ≈ 1 billion ly (proposed)",
    dist: "we may sit inside it",
    status: "Hypothesis · linked to the Hubble tension, contested",
    highlight: "KBC Void (proposed)",
    facts: [
      "Keenan, Barger & Cowie (2013) counted galaxies around us and found a local under-density",
      "If real, it could raise the local H₀ — but supernova tests find it too shallow to close the gap (Kenworthy et al. 2019)",
      "Most analyses: it explains at most a fraction of the tension",
      "Open hypothesis, not a settled explanation",
    ],
  },
};

function KBCRings({ active }: { active: boolean }) {
  const rings = [
    { r: 45, label: "Virgo Supercluster · R ≈ 17 Mpc", c: "#83e8ff", d: "" },
    { r: 98, label: "Laniakea · R ≈ 80 Mpc", c: "#8aa2ff", d: "4 5" },
    { r: 190, label: "KBC void (claimed) · R ≈ 300 Mpc", c: "#b79bff", d: "2 5" },
  ];
  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border hairline bg-gradient-to-b from-navy/35 to-void/40" data-liquid="strong">
      <div className="absolute inset-0 grid place-items-center" style={{ perspective: 900, paddingLeft: "24%" }}>
        <motion.svg viewBox="-200 -200 400 400" className="h-[135%] w-[135%] max-w-none" style={{ transformStyle: "preserve-3d" }} initial={false} animate={{ rotateX: active ? 62 : 20, rotateZ: active ? [0, 360] : 0 }} transition={{ rotateX: { duration: 1.6, ease: [0.16, 1, 0.3, 1] }, rotateZ: { duration: 140, repeat: Infinity, ease: "linear" } }}>
            <defs>
              <radialGradient id="kbcg" r="50%">
                <stop offset="0%" stopColor="#7050b8" stopOpacity="0.05" />
                <stop offset="100%" stopColor="#7050b8" stopOpacity="0.32" />
              </radialGradient>
            </defs>
            <circle r="190" fill="url(#kbcg)" />
            {rings.map((r) => (
              <circle key={r.r} r={r.r} fill="none" stroke={r.c} strokeWidth="1.3" strokeDasharray={r.d} opacity="0.85" />
            ))}
            <circle r="4" fill="#fff" />
            <circle r="4" fill="none" stroke="#83e8ff" strokeWidth="1">
              <animate attributeName="r" values="4;22" dur="2.4s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.9;0" dur="2.4s" repeatCount="indefinite" />
            </circle>
          </motion.svg>
      </div>
      <div className="absolute bottom-3 left-4 space-y-1">
        {rings.map((r) => (
          <div key={r.r} className="flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink/70"><span className="h-px w-5" style={{ background: r.c }} />{r.label}</div>
        ))}
        <div className="flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink/70"><span className="h-1.5 w-1.5 rounded-full bg-white" />Milky Way (you are here)</div>
      </div>
      <div className="absolute right-3 top-3"><Tag kind="debated">Claimed · debated</Tag></div>
      <SourceNote className="absolute right-4 top-12 text-right">Radii on a square-root scale.</SourceNote>
    </div>
  );
}

export function S08({ index }: SectionProps) {
  const active = useActive(index);
  const st = useSectionState(index);
  const [giant, setGiant] = useState<Giant>("bootes");
  const [expanded, setExpanded] = useState(false);
  const [kick, setKick] = useState(0);
  const { state: orbit, ref } = useOrbit({ dist: 92, goalDist: 92, minDist: 36, maxDist: 150, auto: 0.035, yaw: 0.55, pitch: 0.28, target: [-28, 0, 0] });
  const g = GIANTS[giant];
  useEffect(() => {
    if (giant === "bootes") {
      orbit.target = [-28, 0, 0];
      orbit.goalDist = 92;
      orbit.minDist = 36;
      orbit.maxDist = 150;
    } else if (giant === "eridanus") {
      orbit.target = [34, 6, -26];
      orbit.goalDist = 138;
      orbit.minDist = 60;
      orbit.maxDist = 210;
    }
    setExpanded(false);
  }, [giant, orbit]);
  const facts = g.facts;
  return (
    <Page>
      <div className="grid items-center gap-7 lg:grid-cols-[minmax(320px,0.8fr)_1.2fr] lg:gap-10">
        <div className="space-y-4">
          <Head index={index} active={active} title="The Giants of Emptiness" />
          <P active={active} delay={0.4}>
            Three famous under-densities — one firmly observed, two proposed. Pick one: the visual, the numbers and the evidence status change with it.
          </P>
          <Segmented<Giant> value={giant} onChange={setGiant} options={[{ value: "bootes", label: "Boötes" }, { value: "eridanus", label: "Eridanus" }, { value: "kbc", label: "KBC" }]} />
          <Reveal active={active} delay={0.55}>
            <div className="flex items-center gap-2">
              <Tag kind={g.tag}>{g.tag === "observed" ? "Observed" : "Proposed · debated"}</Tag>
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink/50">{g.status}</span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {[["Size", g.size], ["Location", g.dist]].map(([k, v]) => (
                <div key={k} className="glass p-3">
                  <div className="mono-label !text-[9px]">{k}</div>
                  <div className="mt-1 text-[12.5px] leading-snug text-ink/85">{v}</div>
                </div>
              ))}
            </div>
            <ul className="mt-3 space-y-2">
              {facts.map((f) => (
                <li key={f} className="flex gap-3 text-[12.5px] leading-relaxed text-ink/70"><span className="mt-[9px] h-px w-4 shrink-0 bg-cyan/70" />{f}</li>
              ))}
            </ul>
            <div className="mt-2.5 flex flex-wrap items-center gap-1">
              {giant === "bootes" && <Cite id="kirshner1981" />}
              {giant === "eridanus" && <><Cite id="szapudi2015" /><Cite id="kovacs2022" /><Cite id="mackenzie2017" /></>}
              {giant === "kbc" && <><Cite id="keenan2013" /><Cite id="kenworthy2019" /></>}
            </div>
          </Reveal>
          <Reveal active={active} delay={0.85} className="opt">
            <div className="glass p-3">
              <div className="mono-label mb-1 !text-[9.5px]">Scale comparison · logarithmic</div>
              <div className="h-[120px]"><ScaleChart active={st !== "far"} compact highlight={g.highlight} /></div>
            </div>
          </Reveal>
        </div>
        <Reveal active={active} delay={0.3} y={40} className="h-[min(68svh,640px)] min-h-[360px]">
          <div ref={ref} data-liquid="strong" className="relative h-full overflow-hidden rounded-2xl border hairline bg-gradient-to-b from-navy/35 to-void/40">
            {giant === "kbc" ? (
              <KBCRings active={active} />
            ) : (
              <>
                <SceneBox index={index} className="absolute inset-0" camera={{ fov: 45, position: [0, 0, giant === "bootes" ? 90 : 100] }} caption="2D schematic — enable 3D to explore the model.">
                  <Suspense fallback={null}>
                    <VoidExplorer kind={giant as "bootes" | "eridanus"} orbit={orbit} expanded={expanded} kick={kick} onVoid={() => (setExpanded((e) => !e), setKick((k) => k + 1))} />
                  </Suspense>
                </SceneBox>
                <div className="pointer-events-none absolute bottom-3 left-4 font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink/40">Rotate to judge the scale · click the void</div>
              </>
            )}
            <AnimatePresence>
              {expanded && giant !== "kbc" && (
                <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} data-no-orbit className="glass absolute right-3 top-3 w-[min(300px,calc(100%-1.5rem))] p-4">
                  <div className="mono-label !text-[9.5px]">{giant === "bootes" ? "Boötes Void" : "Proposed supervoid"}</div>
                  <ul className="mt-2 space-y-1 font-mono text-[10.5px] text-ink/70">
                    {giant === "bootes" ? (<><li>≈ 330 Mly across</li><li>≈ 700 Mly away</li><li>~60 galaxies catalogued inside</li></>) : (<><li>R ≈ 220 ± 50 h⁻¹ Mpc</li><li>centre z ≈ 0.22 ± 0.03</li><li>central δ ≈ −0.14 ± 0.04 (shallow)</li></>)}
                  </ul>
                  <button onClick={() => setExpanded(false)} className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-cyan">Close</button>
                </motion.div>
              )}
            </AnimatePresence>
            <div className="absolute left-3 top-3"><Tag kind="illustrative">{giant === "kbc" ? "Schematic diagram" : "Schematic · galaxy positions random"}</Tag></div>
          </div>
        </Reveal>
      </div>
    </Page>
  );
}

/* ---------------------------------------------------------------- 09 · What Exists Inside a Void? */
const PARTS: { key: Exclude<InteriorFocus, "all">; title: string; teaser: string; accent: string; facts: string[] }[] = [
  { key: "galaxies", title: "Sparse galaxies", teaser: "A few faint dwarfs, tens of millions of light-years apart", accent: "#ffe2b0", facts: ["Mostly small, blue, gas-rich dwarfs", "Often strung along thin internal filaments", "Nearest big neighbour can be ≳ 10–30 Mpc away"] },
  { key: "gas", title: "Diffuse gas", teaser: "Wisps of hydrogen, thinner than any lab vacuum", accent: "#7ad8ff", facts: ["Cosmic mean ≈ 0.25 atoms per m³ — less in voids", "Traced by Lyman-α absorption in quasar spectra", "Part of the warm-hot intergalactic medium"] },
  { key: "dm", title: "Dark matter", teaser: "Most of the mass, still there, still unseen", accent: "#b79bff", facts: ["Interior density varies by definition, size & radius (not a fixed universal number)", "≈84–85% of matter is dark (Planck 2018)", "Probed via weak gravitational lensing"] },
  { key: "cmb", title: "Radiation", teaser: "Light left over from the Big Bang fills every void", accent: "#cfe6ff", facts: ["≈ 411 CMB photons in every cm³", "Plus ≈ 336 relic neutrinos per cm³ (all species)", "Temperature 2.725 K, everywhere"] },
];

function Glyph({ k, c }: { k: string; c: string }) {
  return (
    <svg width="34" height="34" viewBox="0 0 40 40" fill="none" stroke={c} strokeWidth="1.5" strokeLinecap="round">
      {k === "galaxies" && (<><ellipse cx="20" cy="20" rx="16" ry="6.5" transform="rotate(-25 20 20)" /><circle cx="20" cy="20" r="2.2" fill={c} /><circle cx="33" cy="8" r="1.2" fill={c} /><circle cx="7" cy="31" r="1.2" fill={c} /></>)}
      {k === "gas" && <path d="M10 27a6 6 0 010-12 8 8 0 0115-2 6 6 0 015 11 5 5 0 01-3 3z" />}
      {k === "dm" && (<><circle cx="20" cy="20" r="15" strokeDasharray="2 4" /><circle cx="20" cy="20" r="8" strokeDasharray="2 4" /><circle cx="20" cy="20" r="1.5" fill={c} /></>)}
      {k === "cmb" && <path d="M3 20c3-8 6-8 9 0s6 8 9 0 6-8 9 0 4 6 7 2" />}
    </svg>
  );
}

export function S09({ index }: SectionProps) {
  const active = useActive(index);
  const [tab, setTab] = useState<"inside" | "env">("inside");
  const [focus, setFocus] = useState<InteriorFocus>("all");
  const [flips, setFlips] = useState<Record<string, boolean>>({});
  const st = useSectionState(index);
  return (
    <div className="relative min-h-[100svh] w-full">
      <SceneBox index={index} className="absolute inset-0" camera={{ fov: 62, position: [0, 0, 0] }} caption="2D schematic — enable 3D to fly through the void.">
        <Suspense fallback={null}>
          <VoidInterior focus={focus} />
        </Suspense>
      </SceneBox>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-void/75 via-void/25 to-transparent" />
      <Page>
        <div className="relative grid items-center gap-7 lg:grid-cols-[minmax(320px,0.86fr)_1.14fr]">
          <div className="space-y-5">
            <Head index={index} active={active} title="What Exists Inside a Void?" />
            <P active={active} delay={0.45}>
              Drift into the middle of a void and the sky goes quiet: a few distant galaxies, wisps of gas, an unseen halo of dark matter, and the faint glow of the Big Bang. <strong>Very little — but not nothing.</strong>
            </P>
            <Reveal active={active} delay={0.65}>
              <Callout title="Common misconception" tone="amber">
                A void is <b>not a hole in spacetime</b>. Space is smooth and continuous there; the region is simply under-dense in matter. Nothing is torn, missing or “outside the universe”.
              </Callout>
            </Reveal>
            <Reveal active={active} delay={0.8} className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/45">
              <span>Highlighting: <span className="text-cyan">{focus === "all" ? "all layers" : PARTS.find((p) => p.key === focus)?.title}</span></span>
              <Cite id="kreckel2012" />
              <Cite id="rojas2004" />
              <Cite id="planck2018" />
            </Reveal>
          </div>
          <div className="space-y-3">
            <Segmented value={tab} onChange={setTab} options={[{ value: "inside", label: "What's inside" }, { value: "env", label: "Galaxy environment" }]} />
            {tab === "inside" ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {PARTS.map((p, i) => (
                  <Reveal key={p.key} active={active} delay={0.5 + i * 0.12} y={30} className="h-[min(24svh,182px)] min-h-[140px]">
                    <div className="h-full" onPointerEnter={() => setFocus(p.key)} onPointerLeave={() => !Object.values(flips).some(Boolean) && setFocus("all")}>
                      <FlipCard
                        className="h-full"
                        label={`${p.title}: flip card for facts`}
                        onFlip={(f) => {
                          setFlips((s) => ({ ...s, [p.key]: f }));
                          setFocus(f ? p.key : "all");
                        }}
                        front={
                          <div className="glass flex h-full flex-col justify-between p-4" style={{ boxShadow: `0 0 0 1px ${p.accent}22 inset, 0 20px 50px -25px #000` }}>
                            <Glyph k={p.key} c={p.accent} />
                            <div>
                              <div className="display text-[19px] text-ink">{p.title}</div>
                              <div className="mt-1 text-[11.5px] leading-snug text-ink/55">{p.teaser}</div>
                            </div>
                            <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em]" style={{ color: p.accent }}><Icon name="flip" size={11} /> flip for facts</div>
                          </div>
                        }
                        back={
                          <div className="glass h-full p-4" style={{ background: `linear-gradient(160deg, ${p.accent}1c, rgba(6,10,24,.85))`, borderColor: `${p.accent}55` }}>
                            <div className="mono-label !text-[9.5px]" style={{ color: p.accent }}>{p.title}</div>
                            <ul className="mt-2 space-y-1.5">
                              {p.facts.map((f) => (
                                <li key={f} className="flex gap-2 text-[11.5px] leading-snug text-ink/80"><span style={{ color: p.accent }}>›</span>{f}</li>
                              ))}
                            </ul>
                          </div>
                        }
                      />
                    </div>
                  </Reveal>
                ))}
              </div>
            ) : (
              <Reveal active={active} className="h-[min(52svh,470px)] min-h-[300px]">
                <GalaxyEnvironment active={st !== "far"} />
              </Reveal>
            )}
          </div>
        </div>
      </Page>
    </div>
  );
}
