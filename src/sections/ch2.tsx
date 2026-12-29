import { lazy, Suspense, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { settings, useActive, useSectionState } from "@/state/store";
import { Head, Page, P, type SectionProps } from "./shell";
import { Cite, FlipCard, Icon, MagButton, Reveal, Segmented, Slider, SourceNote, Tag, Term } from "@/components/ui";
import { FullBleedSlide, InfographicBand } from "@/components/SlideLayouts";
import { AnimatedBeamFlow } from "@/components/cosmic21";
import { DarkMatterView, ExpansionView, GalaxyEnvironment } from "@/exhibits/canvas2d";
import { SceneBox } from "@/scenes/SceneBox";
import { useOrbit } from "@/scenes/orbit";
import type { InteriorFocus } from "@/scenes/VoidInterior";
import { ExpansionChart, ScaleChart } from "@/charts/charts";
import { AGE_GYR, lookbackGyr } from "@/lib/cosmo";

const VoidExplorer = lazy(() => import("@/scenes/VoidExplorer"));
const VoidInterior = lazy(() => import("@/scenes/VoidInterior"));

/* ---------------------------------------------------------------- 07 · Dark Matter and Dark Energy (Layout D: Scientific Infographic) */
const COMPOSITION = [
  { key: "de", label: "Dark Energy (Ω_Λ)", pct: 68.9, color: "#7fd4e6", desc: "Drives accelerated metric expansion" },
  { key: "dm", label: "Dark Matter (Ω_c)", pct: 26.1, color: "#b6b4e8", desc: "Gravitational scaffold (~84.3% of all matter)" },
  { key: "bar", label: "Ordinary Matter (Ω_b)", pct: 4.9, color: "#e8b06d", desc: "Stars, gas, planets & dust" },
] as const;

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
      <div className="space-y-5">
        {/* Header + interactive switch */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Head index={index} active={active} title="Dark Matter and Dark Energy" size="md" />
          <Segmented
            value={tab}
            onChange={setTab}
            options={[
              { value: "matter", label: "Dark matter" },
              { value: "energy", label: "Dark energy" },
            ]}
          />
        </div>

        {/* Hero Composition Infographic Bar (Layout D) */}
        <Reveal active={active} delay={0.25} y={18}>
          <InfographicBand
            label="Cosmic mass–energy budget today · Flat ΛCDM"
            rightMeta={
              <span>
                Planck 2018 <Cite id="planck2018" /> · totals ≈ 100%
              </span>
            }
          >
            <div className="flex h-10 w-full overflow-hidden rounded-sm bg-white/5">
              {COMPOSITION.map((c, i) => (
                <motion.div
                  key={c.key}
                  initial={false}
                  animate={{ width: active ? `${c.pct}%` : "0%" }}
                  transition={{ duration: 1.0, delay: 0.25 + i * 0.12, ease: [0.2, 0.8, 0.2, 1] }}
                  className="flex h-full items-center justify-center overflow-hidden border-r border-[#020307] last:border-r-0"
                  style={{ background: c.color }}
                  title={`${c.label}: ${c.pct}%`}
                >
                  {c.pct > 10 && (
                    <span className="font-mono text-[10.5px] font-medium tabular-nums text-[#020307]">
                      {c.pct.toFixed(1)}%
                    </span>
                  )}
                </motion.div>
              ))}
            </div>
            <div className="mt-3.5 grid gap-4 sm:grid-cols-3">
              {COMPOSITION.map((c) => (
                <div key={c.key} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: c.color }} />
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink/82">
                      {c.label} · <span className="tabular-nums" style={{ color: c.color }}>{c.pct}%</span>
                    </div>
                    <div className="text-[11.5px] text-ink/50">{c.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </InfographicBand>
        </Reveal>

        {/* Interactive lower stage */}
        <AnimatePresence mode="wait">
          {tab === "matter" ? (
            <motion.div
              key="dm-stage"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.32 }}
              className="grid items-center gap-6 lg:grid-cols-[1.35fr_0.65fr]"
            >
              <div className="h-[min(42svh,360px)] min-h-[250px] overflow-hidden rounded-sm border hairline">
                <DarkMatterView active={st !== "far"} />
              </div>
              <div className="space-y-4">
                <P active={active} delay={0.2}>
                  Galaxies are only the <strong>tracers</strong>. <Term id="dark-matter">Dark matter</Term> (~5.4× more abundant than ordinary matter) does not emit or absorb light, yet its gravity built the cosmic web and still threads every void.
                </P>
                <div className="space-y-2.5 border-t hairline pt-3 text-[12.5px] leading-relaxed text-ink/70">
                  <div><strong className="text-ink">Rotation curves.</strong> Outer stars orbit faster than visible mass permits <Cite id="rubin1980" />.</div>
                  <div><strong className="text-ink">Weak lensing.</strong> The Bullet Cluster separates mass from hot gas <Cite id="clowe2006" />.</div>
                  <div><strong className="text-ink">Web growth.</strong> Required to amplify ~10⁻⁵ CMB ripples in 13.8 Gyr.</div>
                </div>
              </div>
              <div className="lg:col-span-2 border-t hairline pt-3">
                <AnimatedBeamFlow
                  active={active && tab === "matter"}
                  beamColor="#b6b4e8"
                  caption="Schematic causal chain — how dark-matter gravity shapes large-scale structure"
                  nodes={[
                    { id: "cmb", eyebrow: "z ≈ 1,100", title: "CMB Ripples", sub: "Tiny density variations (~10⁻⁵) imprinted in the early plasma.", accent: "#7fd4e6" },
                    { id: "dm", eyebrow: "Gravity", title: "Dark Matter Halos", sub: "Unseen mass collapses first, creating gravitational wells.", accent: "#b6b4e8" },
                    { id: "web", eyebrow: "Baryons", title: "Galaxies & Filaments", sub: "Ordinary gas cools into halos, lighting up the cosmic web.", accent: "#e8b06d" },
                    { id: "void", eyebrow: "Under-dense", title: "Expanding Voids", sub: "Emptied regions grow faster than the cosmic mean.", accent: "#7fd4e6" },
                  ]}
                />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="de-stage"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.32 }}
              className="space-y-3"
            >
              <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
                <div className="h-[min(34svh,300px)] min-h-[220px] overflow-hidden rounded-sm border hairline">
                  <ExpansionView active={st !== "far"} tGyr={t} />
                </div>
                <div className="h-[min(34svh,300px)] min-h-[220px] border border-white/10 bg-[#040710]/85 p-3">
                  <ExpansionChart active={st !== "far" && tab === "energy"} tGyr={t} />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-4 border-t hairline pt-3" data-keep-focus>
                <MagButton
                  variant="icon"
                  title={play ? "Pause" : "Play expansion"}
                  onClick={() => (t >= 39.9 ? (setT(1), setPlay(true)) : setPlay((p) => !p))}
                  className="shrink-0"
                >
                  <Icon name={play ? "pause" : "play"} size={14} />
                </MagButton>
                <div className="min-w-[220px] flex-1">
                  <Slider
                    label="Cosmic time"
                    value={t}
                    min={1}
                    max={40}
                    step={0.1}
                    onChange={(v) => (setPlay(false), setT(v))}
                    display={`${t.toFixed(1)} Gyr${Math.abs(t - AGE_GYR) < 0.4 ? " · today" : t > AGE_GYR ? " · future" : ""}`}
                    color="#e8b06d"
                  />
                </div>
                <button
                  onClick={() => (setPlay(false), setT(AGE_GYR))}
                  className="shrink-0 rounded-sm border border-white/18 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/75 hover:border-amber hover:text-amber"
                >
                  Today
                </button>
              </div>
              <SourceNote>
                In flat ΛCDM, accelerated expansion began roughly 5–6 Gyr ago (≈ {accelAgo.toFixed(1)} Gyr here) — a <strong>model-dependent estimate</strong>, not a direct timestamp. DESI 2024 BAO hints at possible evolution (≈2.5–3.9σ) <Cite id="desi2024" />.
              </SourceNote>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Page>
  );
}

/* ---------------------------------------------------------------- 08 · The Giants of Emptiness (Layout E/F: Cinematic Scale Comparison) */
type Giant = "bootes" | "eridanus" | "kbc";
const GIANTS: Record<
  Giant,
  { title: string; giantNum: string; unit: string; tag: "observed" | "debated"; size: string; dist: string; status: string; facts: string[]; highlight?: string }
> = {
  bootes: {
    title: "Boötes Void",
    giantNum: "≈330",
    unit: "million ly across",
    tag: "observed",
    size: "widely cited (estimates ≈ 250–400 Mly)",
    dist: "≈ 700 Mly from the Milky Way",
    status: "Confirmed under-density · tests ΛCDM extremes",
    highlight: "Boötes Void",
    facts: [
      "Kirshner, Oemler, Schechter & Shectman (1981): ~60 faint galaxies catalogued inside by late 1990s.",
      "Roughly 3,300 Milky-Way diameters across, threaded by a ~40 Mly filament.",
    ],
  },
  eridanus: {
    title: "Eridanus Supervoid",
    giantNum: "≈2.0",
    unit: "billion ly (proposed)",
    tag: "debated",
    size: "R ≈ 220 ± 50 h⁻¹ Mpc",
    dist: "centred at z ≈ 0.22 (≈ 2.9 Gly away)",
    status: "Hypothesis · linked to CMB Cold Spot",
    highlight: "Eridanus Supervoid (proposed)",
    facts: [
      "Shallow (central δ ≈ −0.14 ± 0.04, Szapudi+ 2015), aligned with the ≈ −70 µK Cold Spot.",
      "Standard-ΛCDM ISW accounts for ≈10–20% of the Cold Spot decrement (Kovács+ 2022).",
    ],
  },
  kbc: {
    title: "KBC Void",
    giantNum: "≈1.0",
    unit: "billion ly radius (claimed)",
    tag: "debated",
    size: "R ≈ 300 Mpc (proposed local void)",
    dist: "we may sit inside it",
    status: "Hypothesis · linked to Hubble tension",
    highlight: "KBC Void (proposed)",
    facts: [
      "Keenan, Barger & Cowie (2013) reported a local under-density from galaxy counts.",
      "Supernova tests find it too shallow to close the H₀ gap alone (Kenworthy+ 2019).",
    ],
  },
};

function KBCRings({ active }: { active: boolean }) {
  const rings = [
    { r: 45, label: "Virgo Supercluster · R ≈ 17 Mpc", c: "#7fd4e6", d: "" },
    { r: 98, label: "Laniakea · R ≈ 80 Mpc", c: "#9db0e8", d: "4 5" },
    { r: 190, label: "KBC void (claimed) · R ≈ 300 Mpc", c: "#b6b4e8", d: "2 5" },
  ];
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#020307]" data-liquid="strong">
      <div className="absolute inset-0 grid place-items-center" style={{ perspective: 900, paddingLeft: "26%" }}>
        <motion.svg
          viewBox="-200 -200 400 400"
          className="h-[110%] w-[110%] max-w-none"
          style={{ transformStyle: "preserve-3d" }}
          initial={false}
          animate={{ rotateX: active ? 62 : 20, rotateZ: active ? [0, 360] : 0 }}
          transition={{ rotateX: { duration: 1.5, ease: [0.16, 1, 0.3, 1] }, rotateZ: { duration: 140, repeat: Infinity, ease: "linear" } }}
        >
          <defs>
            <radialGradient id="kbcg" r="50%">
              <stop offset="0%" stopColor="#6a569e" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#6a569e" stopOpacity="0.34" />
            </radialGradient>
          </defs>
          <circle r="190" fill="url(#kbcg)" />
          {rings.map((r) => (
            <circle key={r.r} r={r.r} fill="none" stroke={r.c} strokeWidth="1.2" strokeDasharray={r.d} opacity="0.85" />
          ))}
          <circle r="4" fill="#f2f4f8" />
          <circle r="4" fill="none" stroke="#7fd4e6" strokeWidth="1">
            <animate attributeName="r" values="4;24" dur="2.4s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.9;0" dur="2.4s" repeatCount="indefinite" />
          </circle>
        </motion.svg>
      </div>
      <div className="absolute right-6 top-24 space-y-1.5 text-right">
        {rings.map((r) => (
          <div key={r.r} className="flex items-center justify-end gap-2 font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink/65">
            <span>{r.label}</span>
            <span className="h-px w-5" style={{ background: r.c }} />
          </div>
        ))}
        <div className="font-mono text-[9px] text-ink/38">Square-root radial scale</div>
      </div>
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

  return (
    <FullBleedSlide
      scrim="left"
      background={
        <div ref={ref} data-liquid="strong" className="relative h-full w-full bg-[#020307]">
          {giant === "kbc" ? (
            <KBCRings active={active} />
          ) : (
            <SceneBox index={index} className="absolute inset-0" camera={{ fov: 45, position: [0, 0, giant === "bootes" ? 90 : 100] }} caption="2D schematic — enable 3D to explore the model.">
              <Suspense fallback={null}>
                <VoidExplorer
                  kind={giant as "bootes" | "eridanus"}
                  orbit={orbit}
                  expanded={expanded}
                  kick={kick}
                  onVoid={() => (setExpanded((e) => !e), setKick((k) => k + 1))}
                />
              </Suspense>
            </SceneBox>
          )}
        </div>
      }
    >
      {/* Top row: Header + selector tabs */}
      <div className="pointer-events-none flex flex-wrap items-start justify-between gap-6">
        <div className="pointer-events-auto max-w-[490px] space-y-4">
          <Head index={index} active={active} title="The Giants of Emptiness" size="md" />
          <Segmented<Giant>
            value={giant}
            onChange={setGiant}
            options={[
              { value: "bootes", label: "Boötes" },
              { value: "eridanus", label: "Eridanus" },
              { value: "kbc", label: "KBC" },
            ]}
          />
          <AnimatePresence mode="wait">
            <motion.div
              key={giant}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3 }}
              className="space-y-3"
            >
              <div className="flex flex-wrap items-center gap-3">
                <Tag kind={g.tag}>{g.tag === "observed" ? "Observed" : "Proposed · debated"}</Tag>
                <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink/50">{g.dist}</span>
              </div>
              <div className="pt-1">
                <div className="display text-[clamp(44px,6vw,84px)] leading-[0.88] text-ink tabular-nums">{g.giantNum}</div>
                <div className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.2em] text-[var(--act-accent)]">{g.unit}</div>
                <div className="mt-1 text-[12px] text-ink/50">{g.size} · {g.status}</div>
              </div>
              <ul className="space-y-1.5 border-l hairline pl-3.5 text-[12.5px] leading-relaxed text-ink/75">
                {g.facts.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-1">
                {giant === "bootes" && <Cite id="kirshner1981" />}
                {giant === "eridanus" && <><Cite id="szapudi2015" /><Cite id="kovacs2022" /><Cite id="mackenzie2017" /></>}
                {giant === "kbc" && <><Cite id="keenan2013" /><Cite id="kenworthy2019" /></>}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {expanded && giant !== "kbc" && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              data-no-orbit
              className="pointer-events-auto border border-white/15 bg-[#020307]/88 p-4 w-[min(280px,calc(100%-1rem))]"
            >
              <div className="mono-label !text-[9.5px]">{g.title}</div>
              <ul className="mt-2 space-y-1 font-mono text-[10.5px] text-ink/70">
                {giant === "bootes" ? (
                  <><li>≈ 330 Mly across</li><li>≈ 700 Mly away</li><li>~60 galaxies inside</li></>
                ) : (
                  <><li>R ≈ 220 ± 50 h⁻¹ Mpc</li><li>centre z ≈ 0.22 ± 0.03</li><li>central δ ≈ −0.14 ± 0.04</li></>
                )}
              </ul>
              <button onClick={() => setExpanded(false)} className="mt-2 font-mono text-[9.5px] uppercase tracking-[0.14em] text-cyan">
                Close
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom full-width logarithmic ScaleChart ribbon */}
      <Reveal active={active} delay={0.55} className="pointer-events-auto border-t hairline bg-[#020307]/76 px-4 pt-3 pb-2">
        <div className="mb-1 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em] text-ink/48">
          <span>Logarithmic diameter comparison</span>
          <span className="hidden sm:inline">{giant === "kbc" ? "Schematic radial diagram" : "Drag to orbit · click void for details"}</span>
        </div>
        <div className="h-[104px]">
          <ScaleChart active={st !== "far"} compact highlight={g.highlight} />
        </div>
      </Reveal>
    </FullBleedSlide>
  );
}

/* ---------------------------------------------------------------- 09 · What Exists Inside a Void? (Layout F: Immersive Void Interior) */
const PARTS: { key: Exclude<InteriorFocus, "all">; title: string; teaser: string; accent: string; facts: string[] }[] = [
  { key: "galaxies", title: "Sparse galaxies", teaser: "Faint dwarfs tens of Mly apart", accent: "#e8b06d", facts: ["Small, blue, gas-rich dwarfs", "Strung along thin internal filaments", "Nearest big neighbour ≳ 10–30 Mpc away"] },
  { key: "gas", title: "Diffuse gas", teaser: "Hydrogen thinner than any lab vacuum", accent: "#7fd4e6", facts: ["Cosmic mean ≈ 0.25 atoms/m³ — less in voids", "Traced by Lyman-α absorption spectra", "Warm-hot intergalactic medium"] },
  { key: "dm", title: "Dark matter", teaser: "Most of the mass, still unseen", accent: "#b6b4e8", facts: ["Density varies by definition, size & radius", "≈84–85% of matter is dark (Planck 2018)", "Probed via weak gravitational lensing"] },
  { key: "cmb", title: "Radiation", teaser: "Big Bang relic photons everywhere", accent: "#cfe6ff", facts: ["≈ 411 CMB photons per cm³", "≈ 336 relic neutrinos per cm³", "2.725 K blackbody background"] },
];

function Glyph({ k, c }: { k: string; c: string }) {
  return (
    <svg width="26" height="26" viewBox="0 0 40 40" fill="none" stroke={c} strokeWidth="1.5" strokeLinecap="round">
      {k === "galaxies" && (<><ellipse cx="20" cy="20" rx="16" ry="6.5" transform="rotate(-25 20 20)" /><circle cx="20" cy="20" r="2.2" fill={c} /></>)}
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
    <FullBleedSlide
      scrim="bottom"
      background={
        <SceneBox index={index} className="absolute inset-0" camera={{ fov: 62, position: [0, 0, 0] }} caption="2D schematic — enable 3D to fly through the void.">
          <Suspense fallback={null}>
            <VoidInterior focus={focus} />
          </Suspense>
        </SceneBox>
      }
    >
      {/* Top editorial band — leaves vast center open so viewer feels inside emptiness */}
      <div className="pointer-events-none flex flex-wrap items-start justify-between gap-6">
        <div className="pointer-events-auto max-w-[540px] space-y-3">
          <Head index={index} active={active} title="What Exists Inside a Void?" size="md" />
          <Reveal active={active} delay={0.35} className="text-[13.5px] leading-relaxed text-ink/78">
            The sky goes quiet — a few faint galaxies, diffuse gas, an unseen dark-matter web, and the Big Bang's glow. <strong>Very little, never nothing.</strong> Space itself remains continuous.
            <Cite id="kreckel2012" /><Cite id="rojas2004" /><Cite id="planck2018" />
          </Reveal>
        </div>
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <Segmented value={tab} onChange={setTab} options={[{ value: "inside", label: "What's inside" }, { value: "env", label: "Galaxy environment" }]} />
          <div className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink/48">
            Highlighting: <span className="text-ink/82">{focus === "all" ? "all layers" : PARTS.find((p) => p.key === focus)?.title}</span>
          </div>
        </div>
      </div>

      {/* Bottom dock: sleek 4-column horizontal strip OR compact galaxy environment chart */}
      <div className="pointer-events-auto">
        {tab === "inside" ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {PARTS.map((p, i) => (
              <Reveal key={p.key} active={active} delay={0.35 + i * 0.08} y={20} className="h-[148px]">
                <div
                  className="h-full"
                  onPointerEnter={() => setFocus(p.key)}
                  onPointerLeave={() => !Object.values(flips).some(Boolean) && setFocus("all")}
                >
                  <FlipCard
                    className="h-full"
                    label={`${p.title}: flip card for facts`}
                    onFlip={(f) => {
                      setFlips((s) => ({ ...s, [p.key]: f }));
                      setFocus(f ? p.key : "all");
                    }}
                    front={
                      <div className="flex h-full flex-col justify-between border-t-2 bg-[#020307]/82 p-3.5" style={{ borderColor: p.accent }}>
                        <div className="flex items-center justify-between">
                          <Glyph k={p.key} c={p.accent} />
                          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink/40">Flip</span>
                        </div>
                        <div>
                          <div className="display text-[17px] text-ink">{p.title}</div>
                          <div className="mt-0.5 text-[11px] leading-snug text-ink/55">{p.teaser}</div>
                        </div>
                      </div>
                    }
                    back={
                      <div className="h-full border-t-2 bg-[#060914]/95 p-3.5" style={{ borderColor: p.accent }}>
                        <div className="font-mono text-[9.5px] uppercase tracking-[0.14em]" style={{ color: p.accent }}>{p.title}</div>
                        <ul className="mt-2 space-y-1">
                          {p.facts.map((f) => (
                            <li key={f} className="flex gap-2 text-[11px] leading-snug text-ink/82"><span style={{ color: p.accent }}>—</span>{f}</li>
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
          <Reveal active={active} className="mx-auto max-w-[980px] border border-white/10 bg-[#020307]/86 p-3">
            <div className="h-[min(36svh,300px)] min-h-[220px]">
              <GalaxyEnvironment active={st !== "far"} />
            </div>
          </Reveal>
        )}
      </div>
    </FullBleedSlide>
  );
}
