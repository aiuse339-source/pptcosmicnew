import { lazy, Suspense, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useActive, useSectionState, settings } from "@/state/store";
import { Head, type SectionProps } from "./shell";
import { Cite, Icon, MagButton, Reveal, SourceNote, Stat, Tag } from "@/components/ui";
import { ExhibitCornerNote, FullBleedSlide, TimelineRail } from "@/components/SlideLayouts";
import { CosmicSpotlight } from "@/components/cosmic21";
import { UniformVsWeb } from "@/exhibits/canvas2d";
import { SceneBox } from "@/scenes/SceneBox";
import { useOrbit } from "@/scenes/orbit";
import { STAGE_D } from "@/scenes/GrowthSim";
import { CollapseChart } from "@/charts/charts";

const WebExhibit = lazy(() => import("@/exhibits/WebExhibit"));
const GrowthSim = lazy(() => import("@/scenes/GrowthSim"));

/* ---------------------------------------------------------------- 04 · What Are Cosmic Voids? (Layout F: Immersive 3D Exhibit) */
export function S04({ index }: SectionProps) {
  const active = useActive(index);
  return (
    <FullBleedSlide
      scrim="top-left"
      background={
        <Suspense fallback={null}>
          <WebExhibit index={index} mode="identify" />
        </Suspense>
      }
    >
      {/* Top row: floating editorial title + compact Uniform vs Web inset */}
      <div className="pointer-events-none flex flex-wrap items-start justify-between gap-6">
        <div className="pointer-events-auto max-w-[500px] space-y-3">
          <Head index={index} active={active} title="What Are Cosmic Voids?" size="md" />
          <Reveal active={active} delay={0.35} className="text-[13.5px] leading-relaxed text-ink/78">
            Vast regions where <strong>galaxy and matter density sit far below the cosmic mean</strong> — not empty, and not holes in spacetime. Interior density depends on void definition, size, location, and radius.<Cite id="pan2012" /><Cite id="hamaus2014" />
          </Reveal>
          <Reveal active={active} delay={0.5} className="flex flex-wrap gap-3 pt-1">
            <Tag kind="observed">SDSS DR7 VoidFinder</Tag>
            <Tag kind="model">Weak-field GR</Tag>
          </Reveal>
        </div>

        <Reveal active={active} delay={0.45} className="pointer-events-auto hidden w-[320px] overflow-hidden rounded-sm border hairline bg-[#020307]/82 xl:block">
          <div className="border-b hairline px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-ink/52">
            Uniform vs Cosmic Web
          </div>
          <div className="h-[156px]">
            <UniformVsWeb active={active} />
          </div>
        </Reveal>
      </div>

      {/* Bottom row: floating survey-dependent stats + concise definition note */}
      <div className="pointer-events-none flex flex-wrap items-end justify-between gap-6">
        <Reveal active={active} delay={0.6} className="pointer-events-auto grid max-w-[560px] grid-cols-3 gap-6 border-t hairline bg-[#020307]/62 px-4 py-3 sm:gap-8">
          <Stat active={active} value={62} suffix="%" label="SDSS DR7 volume*" note="Pan+ 2012" />
          <Stat active={active} value={17} suffix=" h⁻¹ Mpc" label="median radius*" note="1,054 voids" />
          <Stat active={active} value={7} suffix="%" label="sample galaxies*" note="M_r < −20.09" />
        </Reveal>

        <CosmicSpotlight color="rgba(127,212,230,0.12)" size={240} borderGlow={false} className="max-w-[390px]">
          <ExhibitCornerNote label="Survey caveat *">
            The ~62% filling factor is specific to the SDSS DR7 VoidFinder catalogue (Pan, Vogeley, Hoyle, Choi &amp; Park 2012) — it depends on algorithm, galaxy tracer, and density threshold.
          </ExhibitCornerNote>
        </CosmicSpotlight>
      </div>
    </FullBleedSlide>
  );
}

/* ---------------------------------------------------------------- 05 · The Cosmic Web (Layout A: Full-Screen Scientific Visualization) */
export function S05({ index }: SectionProps) {
  const active = useActive(index);
  return (
    <FullBleedSlide
      scrim="top-left"
      background={
        <Suspense fallback={null}>
          <WebExhibit index={index} mode="explore" />
        </Suspense>
      }
    >
      {/* Oversized floating title over darkened corner */}
      <div className="pointer-events-none flex flex-wrap items-start justify-between gap-6">
        <div className="pointer-events-auto max-w-[520px] space-y-3">
          <Head index={index} active={active} title="The Cosmic Web" />
          <Reveal active={active} delay={0.35} className="text-[13.5px] leading-relaxed text-ink/78">
            Gravity amplified tiny early ripples into a <strong>three-dimensional network</strong>. Almost all galaxies trace the dense threads — and almost all of the volume is the voids between them.<Cite id="cautun2014" /><Cite id="springel2005" />
          </Reveal>
        </div>

        <Reveal active={active} delay={0.5} className="pointer-events-auto hidden text-right lg:block">
          <div className="display text-[clamp(28px,3.2vw,48px)] text-ink tabular-nums">10 billion</div>
          <div className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-ink/52">particles · Millennium Simulation (500 h⁻¹ Mpc)</div>
          <div className="mt-1 font-mono text-[9px] text-ink/38">Flip to 2D slice for a CfA-style slab <Cite id="delapparent1986" /></div>
        </Reveal>
      </div>

      {/* Bottom floating structural legend across the canvas */}
      <Reveal active={active} delay={0.65} className="pointer-events-auto grid gap-4 border-t hairline bg-[#020307]/72 px-4 py-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { k: "01 · Clusters", c: "#f2f4f8", t: "Densest knots where filaments intersect — hundreds to thousands of galaxies." },
          { k: "02 · Filaments", c: "#e8b06d", t: "Long matter bridges holding roughly half of all mass in a few percent of volume." },
          { k: "03 · Walls / sheets", c: "#9db0e8", t: "Flattened structures bounding voids, like the Sloan Great Wall." },
          { k: "04 · Voids", c: "#7fd4e6", t: "Low-density bubbles spanning tens of megaparsecs across survey volumes." },
        ].map((item) => (
          <CosmicSpotlight key={item.k} color={`${item.c}22`} size={220} borderGlow={false} className="border-l pl-3 py-1" >
            <div className="font-mono text-[9.5px] uppercase tracking-[0.16em]" style={{ color: item.c }}>{item.k}</div>
            <div className="mt-1 text-[11.5px] leading-snug text-ink/66">{item.t}</div>
          </CosmicSpotlight>
        ))}
      </Reveal>
    </FullBleedSlide>
  );
}

/* ---------------------------------------------------------------- 06 · How Do Voids Form? (Layout H: Cinematic Timeline) */
const STAGES = [
  { short: "Early", time: "first ~380 kyr", title: "Early universe", metric: "ρ nearly uniform", body: "A hot, dense plasma of light, matter and dark matter — almost perfectly smooth. No void exists yet because no structure has drained away." },
  { short: "Ripples", time: "before 380 kyr", title: "Tiny density variations", metric: "δT/T ≈ 10⁻⁵", body: "Minute fluctuations — one part in 100,000 — are imprinted on the cosmic microwave background, likely stretched from quantum origins by inflation." },
  { short: "Growth", time: "from ≈50 kyr", title: "Gravitational growth", metric: "δ ∝ a (linear)", body: "After matter overtakes radiation (z ≈ 3,400), dark-matter overdensities amplify while under-dense pockets steadily lose mass." },
  { short: "Matter", time: "≈100 Myr+", title: "Matter accumulation", metric: "first galaxies", body: "Gas falls into dark-matter halos; stars ignite. Overdense regions collapse along one axis first into flat Zel'dovich pancakes." },
  { short: "Filaments", time: "1 – 10 Gyr", title: "Filament formation", metric: "nonlinear δ ≫ 1", body: "Sheets collapse into filaments feeding clusters at their intersections. Large-scale structure takes on its web geometry." },
  { short: "Voids", time: "today · 13.8 Gyr", title: "Voids develop", metric: "δ → −1 (floor)", body: "Under-dense regions keep emptying into surrounding walls and expand faster than the mean. Voids saturate at δ = −1; clusters grow arbitrarily dense." },
];

export function S06({ index }: SectionProps) {
  const active = useActive(index);
  const st = useSectionState(index);
  const [stage, setStage] = useState(0);
  const [auto, setAuto] = useState(true);
  const { state: orbit, ref } = useOrbit({ dist: 25, goalDist: 25, minDist: 14, maxDist: 38, auto: 0.07, pitch: 0.3 });
  const globalPaused = settings.use((s) => s.paused);

  useEffect(() => {
    if (!active) {
      setStage(0);
      setAuto(true);
      return;
    }
    if (!auto || globalPaused) return;
    const id = setInterval(() => setStage((s) => Math.min(STAGES.length - 1, s + 1)), 4600);
    return () => clearInterval(id);
  }, [active, auto, globalPaused]);

  const s = STAGES[stage];

  return (
    <FullBleedSlide
      scrim="bottom"
      background={
        <div ref={ref} data-liquid="strong" className="relative h-full w-full bg-[#020307]">
          <SceneBox index={index} className="absolute inset-0" caption="2D schematic · enable 3D quality for the particle simulation.">
            <Suspense fallback={null}>
              <GrowthSim stage={stage} orbit={orbit} active={active} />
            </Suspense>
          </SceneBox>
        </div>
      }
    >
      {/* Top bar: title + live simulation label + CollapseChart inset */}
      <div className="pointer-events-none flex flex-wrap items-start justify-between gap-6">
        <div className="pointer-events-auto max-w-[520px] space-y-2.5">
          <Head index={index} active={active} title="How Do Voids Form?" size="md" />
          <Reveal active={active} delay={0.3}>
            <Tag kind="model">Zel'dovich-approximation simulation · drag to rotate</Tag>
          </Reveal>
        </div>

        <Reveal active={active} delay={0.45} className="pointer-events-auto hidden w-[340px] border border-white/12 bg-[#020307]/84 p-3 lg:block">
          <div className="mb-1 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.16em] text-ink/52">
            <span>1-D density contrast δ</span>
            <span className="text-[var(--act-accent)]">{s.metric}</span>
          </div>
          <div className="h-[132px]">
            <CollapseChart active={st !== "far"} D={STAGE_D[stage]} />
          </div>
          <SourceNote className="mt-1">
            δ = 1/(1 − Dλ) − 1 <Cite id="zeldovich1970" />. Voids saturate at δ = −1.
          </SourceNote>
        </Reveal>
      </div>

      {/* Bottom band: floating stage narrative + connected horizontal TimelineRail */}
      <div className="pointer-events-auto space-y-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={stage}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.38 }}
            className="flex flex-wrap items-end justify-between gap-6"
          >
            <div className="max-w-[680px]">
              <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--act-accent)]">
                Stage 0{stage + 1} / 06 · {s.time}
              </div>
              <div className="display mt-1.5 text-[clamp(26px,3.2vw,44px)] text-ink">{s.title}</div>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink/76">{s.body}</p>
            </div>
            <div className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink/42">
              <span className="text-amber">Gold = dense</span> · <span className="text-cyan">Blue = under-dense</span>
            </div>
          </motion.div>
        </AnimatePresence>

        <TimelineRail
          items={STAGES.map((stItem) => ({ label: stItem.short, sub: stItem.time }))}
          activeIndex={stage}
          onSelect={(i) => {
            setAuto(false);
            setStage(i);
          }}
          leftControl={
            <MagButton variant="icon" title={auto ? "Pause timeline" : "Play timeline"} onClick={() => setAuto((a) => !a)} className="!h-9 !w-9 shrink-0">
              <Icon name={auto ? "pause" : "play"} size={13} />
            </MagButton>
          }
        />
      </div>
    </FullBleedSlide>
  );
}
