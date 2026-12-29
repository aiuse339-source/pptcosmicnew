import { useActive, useSectionState } from "@/state/store";
import { Head, Page, P, type SectionProps } from "./shell";
import { Cite, Reveal, SplitHeading, Stat, Tag, Term } from "@/components/ui";
import { ParticleTitle } from "@/exhibits/canvas2d";
import TwoSides from "@/exhibits/TwoSides";

/* ---------------------------------------------------------------- 01 · Opening */
export function S01({ index }: SectionProps) {
  const active = useActive(index);
  const st = useSectionState(index);
  return (
    <div className="relative min-h-[100svh] w-full overflow-hidden">
      <ParticleTitle active={st !== "far"} />
      <h1 className="sr-only">Holes in Space — the voids, the abyss and the mysteries of our universe</h1>
      <div className="absolute inset-x-0 bottom-[16svh] flex flex-col items-center px-6 text-center">
        <Reveal active={active} delay={2.2} className="mono-label !text-[11px] sm:!text-[12px] !tracking-[0.28em]">
          The Voids, the Abyss, and the Mysteries of Our Universe.
        </Reveal>
        <SplitHeading
          as="p"
          text={"“What happens when the universe creates places where matter is almost nowhere to be found... and places where gravity becomes so powerful that even light cannot escape?”"}
          active={active}
          delay={2.7}
          className="display mt-5 max-w-[900px] text-[clamp(15px,1.85vw,26px)] !font-normal !leading-[1.3] !tracking-[-0.005em] text-ink/85"
        />
      </div>
      <Reveal active={active} delay={4.2} className="absolute bottom-6 left-5 hidden items-center gap-3 sm:left-8 md:flex">
        <span className="relative h-7 w-[1px] bg-white/25">
          <span className="absolute left-0 top-0 h-2.5 w-full animate-[bob_1.8s_ease-in-out_infinite] bg-[var(--act-accent)]" />
        </span>
        <span className="mono-label !text-ink/45">Scroll · swipe · press ↓</span>
      </Reveal>
      <Reveal active={active} delay={4.4} className="absolute bottom-6 right-5 hidden text-right sm:right-8 md:block">
        <div className="mono-label !text-ink/35">
          Move the cursor — <span className="text-ink/70">something is hidden in the dark</span>
        </div>
      </Reveal>
    </div>
  );
}

/* ---------------------------------------------------------------- 02 · signature */
export function S02({ index }: SectionProps) {
  const active = useActive(index);
  return (
    <div className="relative min-h-[100svh] w-full overflow-hidden">
      <TwoSides active={active} />
      <div className="pointer-events-none absolute inset-x-0 top-14 z-10 flex flex-col items-center px-6 text-center md:top-16">
        <Reveal active={active} delay={0.15}>
          <div className="mono-label !text-[10px]">02 / 20 · Act I · Holes in Space</div>
          <div className="display mt-2 text-[clamp(24px,3.4vw,50px)] text-ink">Two Different Kinds of Darkness</div>
          <div className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.2em] text-ink/55">Absence of matter · Extreme gravity · One general relativity</div>
        </Reveal>
      </div>
      <h2 className="sr-only">Two different kinds of darkness: cosmic voids and black holes</h2>
    </div>
  );
}

/* ---------------------------------------------------------------- 03 · Understanding the Universe */
const LADDER = [
  { label: "Stellar black hole horizon", v: 3e4, c: "#FFB27A", d: "≈ 29.5 km radius for a 10 M☉ hole (rₛ ≈ 2.95 km × M/M☉)" },
  { label: "Sagittarius A* horizon", v: 1.27e10, c: "#FF9A6B", d: "≈ 12.7 million km radius (GRAVITY 2022)" },
  { label: "M87* horizon", v: 1.92e13, c: "#FF7A55", d: "≈ 19 billion km radius — larger than Neptune's orbit (EHT 2019)" },
  { label: "A galaxy", v: 1e21, c: "#8AA2FF", d: "≈ 100,000 light-years" },
  { label: "A typical void", v: 1e23, c: "#83E8FF", d: "tens of megaparsecs across" },
  { label: "Observable Universe", v: 8.8e26, c: "#F5F7FF", d: "≈ 93 billion light-years diameter" },
];

function ScaleLadder() {
  const lo = 3;
  const hi = 27;
  return (
    <div className="relative h-[162px] w-full overflow-hidden border-y hairline bg-void/45 px-2 py-4 sm:px-4" data-liquid="strong">
      <div className="flex items-center justify-between">
        <div className="mono-label !text-[9.5px]">Both darknesses, one logarithmic ruler (metres)</div>
        <div className="hidden gap-4 font-mono text-[9px] uppercase tracking-[0.14em] sm:flex">
          <span className="text-amber">— Black holes</span>
          <span className="text-cyan">— Voids &amp; cosmos</span>
        </div>
      </div>
      <div className="absolute inset-x-4 top-[78px] h-px bg-gradient-to-r from-amber/60 via-white/25 to-cyan/60" />
      <div className="absolute inset-x-4 top-[74px] h-2">
        {LADDER.map((l, i) => {
          const pct = ((Math.log10(l.v) - lo) / (hi - lo)) * 100;
          const up = i % 2 === 0;
          return (
            <div key={l.label} className="absolute top-0" style={{ left: `${pct}%` }}>
              <div className="h-2.5 w-px" style={{ background: l.c }} />
              <div className="absolute -translate-x-1/2 whitespace-nowrap" style={{ [up ? "bottom" : "top"]: "16px" } as React.CSSProperties}>
                <div className="font-mono text-[9px] uppercase tracking-[0.08em]" style={{ color: l.c }}>
                  {l.label}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="absolute inset-x-4 bottom-3 flex justify-between font-mono text-[9px] text-ink/38">
        <span>10³ m</span>
        <span>10¹⁵ m</span>
        <span>10²⁷ m</span>
      </div>
    </div>
  );
}

export function S03({ index }: SectionProps) {
  const active = useActive(index);
  return (
    <Page>
      <div className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Head index={index} active={active} title="Understanding the Universe" size="md" />
          <Reveal active={active} delay={0.35} className="flex flex-wrap gap-4">
            <Tag kind="observed">web seen in redshift surveys</Tag>
            <Tag kind="observed">horizons imaged by the EHT</Tag>
            <Tag kind="model">ΛCDM for structure</Tag>
          </Reveal>
        </div>

        <Reveal active={active} delay={0.3} y={24}>
          <ScaleLadder />
        </Reveal>

        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
          <div className="space-y-4">
            <P active={active} delay={0.45}>
              On the largest scales the Universe is a <strong>cosmic web</strong>: galaxy clusters at the knots, filaments threading between them, walls bounding vast voids. Gravity is the sculptor — it amplifies tiny early ripples into everything we see.
            </P>
            <P active={active} delay={0.6}>
              Within that same Universe sit two extraordinary extremes. <strong>Cosmic voids and black holes are not related objects</strong> — they form differently and span more than twenty orders of magnitude in scale. Yet <strong>both are described within the same fundamental theory</strong>: <Term id="general-relativity">general relativity</Term>. Voids occupy the weak-field expanding cosmological regime, while black holes occupy the extreme strong-field regime.<Cite id="schwarzschild1916" /><Cite id="planck2018" />
            </P>
            <Reveal active={active} delay={0.85} className="opt border-l border-amber/60 pl-4 py-1 text-[12.5px] leading-relaxed text-ink/78">
              <span className="mono-label mr-2 !text-amber">Key idea</span>
              A void is a region with very little in it. A black hole is a region you cannot leave. Neither is a “hole in spacetime” in the everyday sense — space itself is continuous and well-behaved in both.
            </Reveal>
          </div>

          <div className="space-y-6">
            <Reveal active={active} delay={0.75} className="grid grid-cols-3 gap-4 border-t hairline pt-4">
              <Stat active={active} value={13.8} decimals={1} suffix=" Gyr" label="approx. age" note="Planck 2018 ΛCDM" />
              <Stat active={active} value={20} prefix=">10" suffix="×" label="orders of scale" />
              <Stat active={active} value={93} suffix=" Gly" label="observable diameter" note="comoving, ΛCDM" />
            </Reveal>
            <Reveal active={active} delay={0.9} className="grid gap-5 border-t hairline pt-4 sm:grid-cols-2">
              {[
                { t: "Cosmic voids", c: "#7fd4e6", b: "Under-dense regions of the cosmic web — empty of galaxies, full of ordinary spacetime." },
                { t: "Black holes", c: "#e8b06d", b: "Regions of spacetime bounded by an event horizon — the smallest, densest objects of their mass." },
              ].map((x) => (
                <div key={x.t} className="border-l pl-3.5" style={{ borderColor: `${x.c}66` }}>
                  <div className="mono-label !text-[9.5px]" style={{ color: x.c }}>{x.t}</div>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink/68">{x.b}</p>
                </div>
              ))}
            </Reveal>
          </div>
        </div>
      </div>
    </Page>
  );
}
