import { lazy, Suspense } from "react";
import { useActive, useSectionState, settings } from "@/state/store";
import { Bullets, Callout, Head, Page, P, type SectionProps } from "./shell";
import { Cite, Icon, MagButton, Panel, Reveal, SourceNote, Stat, Tag, Term } from "@/components/ui";
import { cn } from "@/utils/cn";
import { UniformVsWeb } from "@/exhibits/canvas2d";
import { SceneBox } from "@/scenes/SceneBox";
import { useOrbit } from "@/scenes/orbit";
import { STAGE_D } from "@/scenes/GrowthSim";
import { CollapseChart } from "@/charts/charts";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";


const WebExhibit = lazy(() => import("@/exhibits/WebExhibit"));
const GrowthSim = lazy(() => import("@/scenes/GrowthSim"));

/* ---------------------------------------------------------------- 04 · What Are Cosmic Voids? */
export function S04({ index }: SectionProps) {
  const active = useActive(index);
  return (
    <Page>
      <div className="grid items-center gap-8 lg:grid-cols-[minmax(320px,0.8fr)_1.2fr] lg:gap-12">
        <div className="space-y-5">
          <Head index={index} active={active} title="What Are Cosmic Voids?" />
          <P active={active} delay={0.45}>
            A <Term id="cosmic-void">cosmic void</Term> is a vast region where <strong>the density of galaxies — and of matter — is far below the cosmic average</strong>. They are not empty: interior density depends on the void definition, size, location, and radial position, often holding sparse dwarf galaxies, diffuse gas, dark matter, and relic radiation.<Cite id="pan2012" /><Cite id="hamaus2014" />
          </P>
          <Bullets
            active={active}
            delay={0.6}
            items={[
              { h: "Ordinary voids.", t: "Tens of megaparsecs across (1 Mpc ≈ 3.26 million light-years) — the under-dense cells that dominate survey volumes." },
              { h: "Supervoids.", t: "Hundreds of megaparsecs across. Much rarer, and often shallower than smaller voids (see section 08)." },
              { h: "Not holes in spacetime.", t: "Space there is ordinary and continuous; there is simply far less matter in it." },
              { h: "Survey-dependent volume.", t: "How much volume counts as 'void' depends on the identification algorithm, galaxy tracer, and density threshold." },
            ]}
          />
          <Reveal active={active} delay={1} className="grid grid-cols-3 gap-4 border-t hairline pt-4">
            <Stat active={active} value={62} suffix="%" label="SDSS DR7 void volume*" note="Pan et al. (2012)" />
            <Stat active={active} value={17} suffix=" h⁻¹ Mpc" label="median void radius*" note="1,054 voids >10 h⁻¹ Mpc" />
            <Stat active={active} value={7} suffix="%" label="sample galaxies in voids*" note="M_r < −20.09" />
          </Reveal>
          <p className="opt font-mono text-[9.5px] leading-relaxed text-ink/42">
            *Specifically in the SDSS DR7 VoidFinder catalogue (Pan, Vogeley, Hoyle, Choi &amp; Park 2012, MNRAS 421, 926). This ~62% filling factor is survey- and algorithm-dependent, not a universal constant.<Cite id="pan2012" />
          </p>
        </div>
        <div className="space-y-3">
          <Reveal active={active} delay={0.35} y={40} className="h-[min(46svh,420px)] min-h-[260px]">
            <Suspense fallback={null}>
              <WebExhibit index={index} mode="identify" />
            </Suspense>
          </Reveal>
          <Reveal active={active} delay={0.55} className="h-[min(24svh,220px)] min-h-[150px]">
            <UniformVsWeb active={active} />
          </Reveal>
        </div>
      </div>
    </Page>
  );
}

/* ---------------------------------------------------------------- 05 · The Cosmic Web */
export function S05({ index }: SectionProps) {
  const active = useActive(index);
  return (
    <Page>
      <div className="grid items-center gap-8 lg:grid-cols-[1.42fr_minmax(300px,0.58fr)] lg:gap-10">
        <Reveal active={active} delay={0.3} y={32} className="order-last h-[min(70svh,660px)] min-h-[360px] lg:order-first">
          <Suspense fallback={null}>
            <WebExhibit index={index} mode="explore" />
          </Suspense>
        </Reveal>
        <div className="space-y-5">
          <Head index={index} active={active} title="The Cosmic Web" />
          <P active={active} delay={0.45}>
            On the largest scales, the Universe is a <strong>three-dimensional web</strong>. Gravity amplified tiny primordial ripples into a network where almost all galaxies live on the threads — and almost all of the <em>volume</em> is the gaps.
          </P>
          <Bullets
            active={active}
            delay={0.6}
            items={[
              { h: "Clusters (nodes).", t: "The densest knots, where filaments meet — hundreds to thousands of galaxies." },
              { h: "Filaments.", t: <>Long bridges of galaxies, gas and dark matter; they hold roughly half of all matter in a few percent of the volume <Cite id="cautun2014" />.</> },
              { h: "Walls / sheets.", t: <>Flattened structures that bound voids — like the Sloan Great Wall <Cite id="gott2005" />.</> },
              { h: "Voids.", t: "Low-density bubbles filling most of survey volume." },
            ]}
          />
          <Reveal active={active} delay={1} className="opt grid grid-cols-2 gap-5 border-t hairline pt-4">
            <Stat active={active} value={10} suffix=" billion" label="particles in the Millennium Simulation" note="Springel+ 2005" />
            <Stat active={active} value={500} suffix=" h⁻¹ Mpc" label="side of its cubic volume" />
          </Reveal>
          <Callout title="Two ways to look" tone="violet">
            Flip to <b>2D slice</b> for a thin slab — like the 1986 CfA “slice of the universe”, where voids first appeared as empty bubbles between galaxy walls. <Cite id="delapparent1986" /><Cite id="springel2005" />
          </Callout>
        </div>
      </div>
    </Page>
  );
}

/* ---------------------------------------------------------------- 06 · How Do Voids Form? */
const STAGES = [
  { time: "first ~380,000 years", title: "Early universe", metric: "ρ nearly uniform", body: "A hot, dense plasma of light, matter and dark matter, almost perfectly smooth. Nothing resembling a 'void' exists yet — because there is no structure to be empty of." },
  { time: "imprinted before 380,000 yr", title: "Tiny density variations", metric: "δT/T ≈ 10⁻⁵", body: "Minute ripples — about one part in 100,000 — are frozen into the cosmic microwave background, thought to originate from quantum fluctuations stretched by inflation." },
  { time: "from ≈50,000 yr (z ≈ 3,400)", title: "Gravitational growth", metric: "δ ∝ a (linear)", body: "After matter overtakes radiation, dark-matter overdensities grow. Dense regions attract more matter; under-dense regions are drained of it." },
  { time: "≈ 100 million yr and on", title: "Matter accumulation", metric: "first stars & galaxies", body: "Gas falls into dark-matter halos; the first stars and galaxies ignite. Overdense regions collapse along one direction first, forming flat sheets (Zel'dovich pancakes)." },
  { time: "≈ 1 – 10 billion yr", title: "Filament formation", metric: "nonlinear: δ ≫ 1", body: "Sheets collapse into filaments; filaments feed matter into the clusters at their intersections. Structure now looks like a web." },
  { time: "up to today · 13.8 billion yr", title: "Voids develop", metric: "δ → −1 (floor)", body: "Under-dense regions keep emptying into the surrounding walls and expand. A void can never be emptier than empty (δ = −1), while clusters can be arbitrarily dense." },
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
    <Page>
      <div className="grid items-center gap-7 lg:grid-cols-[minmax(320px,0.78fr)_1.22fr] lg:gap-10">
        <div className="space-y-4">
          <Head index={index} active={active} title="How Do Voids Form?" />
          <P active={active} delay={0.45}>
            Voids aren't a separate ingredient — they are <strong>what's left when gravity pulls matter away</strong>. Watch a smooth cloud of particles disintegrate and reorganise as structure grows.
          </P>
          <Reveal active={active} delay={0.7}>
            <Panel className="min-h-[170px] p-5">
              <AnimatePresence mode="wait">
                <motion.div key={stage} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45 }}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="mono-label !text-[9.5px]">Stage {stage + 1} / 6 · {s.time}</span>
                    <Tag kind="model">{s.metric}</Tag>
                  </div>
                  <div className="display mt-2 text-[26px] text-ink">{s.title}</div>
                  <p className="mt-2 text-[13px] leading-relaxed text-ink/70">{s.body}</p>
                </motion.div>
              </AnimatePresence>
            </Panel>
          </Reveal>
          <Reveal active={active} delay={0.9}>
            <div className="glass h-[150px] p-2.5">
              <CollapseChart active={st !== "far"} D={STAGE_D[stage]} />
            </div>
            <SourceNote className="opt mt-1.5">1-D Zel'dovich solution: δ = 1/(1 − Dλ) − 1 <Cite id="zeldovich1970" />. Overdensities diverge; voids saturate at δ = −1. Linear theory (dotted) wrongly passes below −1.</SourceNote>
          </Reveal>
        </div>
        <Reveal active={active} delay={0.3} y={40} className="flex flex-col gap-3">
          <div ref={ref} data-liquid="strong" className="relative h-[min(50svh,480px)] min-h-[280px] overflow-hidden rounded-2xl border hairline bg-gradient-to-b from-navy/30 to-void/40">
            <SceneBox index={index} className="absolute inset-0" caption="2D schematic · enable 3D quality for the particle simulation.">
              <Suspense fallback={null}>
                <GrowthSim stage={stage} orbit={orbit} active={active} />
              </Suspense>
            </SceneBox>
            <div className="absolute left-3 top-3"><Tag kind="model">Zel'dovich-approximation simulation</Tag></div>
            <div className="pointer-events-none absolute bottom-3 left-4 font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink/40">Illustrative · drag to rotate · gold = dense, blue = under-dense</div>
          </div>
          <div className="glass flex items-center gap-3 !rounded-full px-3 py-2.5" data-keep-focus>
            <MagButton variant="icon" title={auto ? "Pause timeline" : "Play timeline"} onClick={() => setAuto((a) => !a)} className="!h-8 !w-8 shrink-0">
              <Icon name={auto ? "pause" : "play"} size={13} />
            </MagButton>
            <div className="relative flex flex-1 items-center justify-between px-2">
              <div className="absolute left-2 right-2 top-1/2 h-px bg-white/15" />
              <motion.div className="absolute left-2 top-1/2 h-px bg-cyan" animate={{ width: `calc(${(stage / (STAGES.length - 1)) * 100}% - 0px)` }} transition={{ type: "spring", stiffness: 80, damping: 18 }} style={{ maxWidth: "calc(100% - 16px)" }} />
              {STAGES.map((t, i) => (
                <button key={t.title} title={t.title} aria-label={`Stage ${i + 1}: ${t.title}`} onClick={() => { setAuto(false); setStage(i); }} className="group relative z-10 flex flex-col items-center">
                  <span className={cn("h-3.5 w-3.5 rounded-full border-2 transition-all duration-500", i <= stage ? "border-cyan bg-cyan shadow-[0_0_12px_#83e8ff]" : "border-white/30 bg-void group-hover:border-white/70", i === stage && "scale-125")} />
                  <span className={cn("absolute top-5 hidden whitespace-nowrap font-mono text-[8.5px] uppercase tracking-[0.1em] transition-colors sm:block", i === stage ? "text-cyan" : "text-ink/35 group-hover:text-ink/70")}>{t.title.split(" ")[0]}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="h-3" />
        </Reveal>
      </div>
    </Page>
  );
}


