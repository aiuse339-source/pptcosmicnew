import { useActive, useSectionState } from "@/state/store";
import { Head, Page, P, type SectionProps } from "./shell";
import { Cite, Reveal, SourceNote, Tag, Term } from "@/components/ui";
import { InfographicBand } from "@/components/SlideLayouts";
import { CosmicGridMask, FluidAuraStatGrid, TextNarrativeReveal } from "@/components/cosmic21";
import { ParticleTitle } from "@/exhibits/canvas2d";
import TwoSides from "@/exhibits/TwoSides";

/* ---------------------------------------------------------------- 01 · Opening (Layout A: Full-Bleed) */
export function S01({ index }: SectionProps) {
  const active = useActive(index);
  const st = useSectionState(index);
  return (
    <div className="relative min-h-[100svh] w-full overflow-hidden">
      <CosmicGridMask step={64} opacity={0.05} />
      <ParticleTitle active={st !== "far"} />
      <h1 className="sr-only">Holes in Space — the voids, the abyss and the mysteries of our universe</h1>
      <div className="pointer-events-none absolute inset-x-0 bottom-[13svh] flex flex-col items-center px-6 text-center">
        <TextNarrativeReveal
          active={active}
          delay={2.0}
          lines={[
            <div key="sub" className="font-mono text-[10.5px] uppercase tracking-[0.32em] text-ink/75 sm:text-[12px]">
              The Voids, the Abyss, and the Mysteries of Our Universe.
            </div>,
            <p key="q" className="display mx-auto max-w-[880px] text-[clamp(15px,1.75vw,25px)] !font-normal !leading-[1.34] !tracking-[-0.005em] text-ink/84">
              “What happens when the universe creates places where matter is almost nowhere to be found... and places where gravity becomes so powerful that even light cannot escape?”
            </p>,
          ]}
        />
      </div>
      <Reveal active={active} delay={4.1} className="absolute bottom-6 left-5 hidden items-center gap-3 sm:left-8 md:flex">
        <span className="relative h-7 w-[1px] bg-white/25">
          <span className="absolute left-0 top-0 h-2.5 w-full animate-[bob_1.8s_ease-in-out_infinite] bg-[var(--act-accent)]" />
        </span>
        <span className="mono-label !text-ink/45">Scroll · swipe · press ↓</span>
      </Reveal>
      <Reveal active={active} delay={4.3} className="absolute bottom-6 right-5 hidden text-right sm:right-8 md:block">
        <div className="mono-label !text-ink/35">
          Move the cursor — <span className="text-ink/70">something is hidden in the dark</span>
        </div>
      </Reveal>
    </div>
  );
}

/* ---------------------------------------------------------------- 02 · The Central Mystery (Layout E: Cinematic Comparison) */
export function S02({ index }: SectionProps) {
  const active = useActive(index);
  return (
    <div className="relative min-h-[100svh] w-full overflow-hidden">
      <TwoSides active={active} />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[34svh] bg-gradient-to-b from-[#020307]/88 via-[#020307]/42 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 top-14 z-10 flex flex-col items-center px-6 text-center md:top-16">
        <Reveal active={active} delay={0.15}>
          <div className="font-mono text-[10px] uppercase tracking-[0.26em] text-ink/55">02 / 20 · Act I · Holes in Space</div>
          <h2 className="display mt-3 text-[clamp(28px,4.2vw,62px)] text-ink">Two Extremes of the Universe</h2>
          <div className="mt-2.5 font-mono text-[10.5px] uppercase tracking-[0.24em] text-ink/55">
            <span className="text-cyan/85">Cosmic Voids</span>
            <span className="mx-3 text-ink/25">vs</span>
            <span className="text-amber/85">Black Holes</span>
          </div>
        </Reveal>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- 03 · Understanding the Universe (Layout C + D: Giant Typography + Infographic) */
const LADDER = [
  { label: "Stellar BH (10 M☉)", v: 3e4, c: "#e8b06d", d: "≈ 29.5 km" },
  { label: "Sagittarius A*", v: 1.27e10, c: "#e49d68", d: "≈ 12.7M km" },
  { label: "M87* horizon", v: 1.92e13, c: "#dc8258", d: "≈ 19B km" },
  { label: "Galaxy", v: 1e21, c: "#9db0e8", d: "≈ 10⁵ ly" },
  { label: "Typical void", v: 1e23, c: "#7fd4e6", d: "tens of Mpc" },
  { label: "Observable Universe", v: 8.8e26, c: "#f2f4f8", d: "≈ 93 Gly" },
];

function ScaleLadder() {
  const lo = 3;
  const hi = 27;
  return (
    <div className="relative h-[168px] w-full overflow-hidden" data-liquid="strong">
      <div className="absolute inset-x-3 top-[84px] h-px bg-gradient-to-r from-amber/70 via-white/30 to-cyan/70" />
      <div className="absolute inset-x-3 top-[80px] h-2">
        {LADDER.map((l, i) => {
          const pct = ((Math.log10(l.v) - lo) / (hi - lo)) * 100;
          const up = i % 2 === 0;
          return (
            <div key={l.label} className="absolute top-0" style={{ left: `${pct}%` }}>
              <div className="h-3 w-px" style={{ background: l.c }} />
              <div
                className="absolute -translate-x-1/2 whitespace-nowrap text-center"
                style={{ [up ? "bottom" : "top"]: "18px" } as React.CSSProperties}
              >
                <div className="font-mono text-[9.5px] uppercase tracking-[0.1em]" style={{ color: l.c }}>
                  {l.label}
                </div>
                <div className="mt-0.5 font-mono text-[9px] text-ink/42">{l.d}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="absolute inset-x-3 bottom-1 flex justify-between font-mono text-[9px] tracking-[0.12em] text-ink/38">
        <span>10³ m</span>
        <span>10⁹ m</span>
        <span>10¹⁵ m</span>
        <span>10²¹ m</span>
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
        {/* Giant Typographic Statement Row (Layout C) */}
        <div className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <Head index={index} active={active} title="Understanding the Universe" size="md" />
            <Reveal active={active} delay={0.35} className="flex flex-wrap gap-4">
              <Tag kind="observed">redshift surveys &amp; EHT</Tag>
              <Tag kind="model">Planck 2018 ΛCDM</Tag>
            </Reveal>
          </div>

          <FluidAuraStatGrid
            active={active}
            items={[
              {
                value: 13.8,
                decimals: 1,
                unit: "Gyr",
                label: "Approximate cosmic age",
                detail: "Flat ΛCDM model estimate from cosmic microwave background observations (Planck 2018).",
                accent: "#f2f4f8",
                aura: "rgba(242,244,248,0.12)",
              },
              {
                value: 93,
                unit: "Gly",
                label: "Observable diameter",
                detail: "Comoving diameter today (~8.8 × 10²⁶ m). Space beyond this horizon cannot be observed.",
                accent: "#7fd4e6",
                aura: "rgba(127,212,230,0.16)",
              },
              {
                display: ">20",
                unit: "orders",
                label: "Span of cosmic scale",
                detail: "Between a stellar black-hole horizon and the observable universe.",
                accent: "#e8b06d",
                aura: "rgba(232,176,109,0.15)",
              },
            ]}
          />
        </div>

        {/* Full-Width Logarithmic Scale Ruler Infographic (Layout D) */}
        <Reveal active={active} delay={0.45} y={20}>
          <InfographicBand
            className="relative overflow-hidden"
            label="Both darknesses, one logarithmic ruler (metres)"
            rightMeta={
              <span className="flex gap-4">
                <span className="text-amber">— Black holes</span>
                <span className="text-cyan">— Cosmic web &amp; voids</span>
              </span>
            }
          >
            <CosmicGridMask step={42} opacity={0.045} />
            <ScaleLadder />
          </InfographicBand>
        </Reveal>

        {/* Restrained two-part takeaway */}
        <div className="grid gap-6 md:grid-cols-[1.25fr_0.75fr] md:items-start">
          <P active={active} delay={0.6} className="max-w-[70ch]">
            <strong>Cosmic voids and black holes are not related objects</strong> — they form differently and occupy opposite ends of size and density. Yet <strong>both obey the same fundamental theory</strong>: <Term id="general-relativity">general relativity</Term>, in weak-field expanding cosmology vs extreme strong-field curvature.<Cite id="schwarzschild1916" /><Cite id="planck2018" />
          </P>
          <Reveal active={active} delay={0.75} className="border-l-2 border-amber/60 pl-4 text-[12.5px] leading-relaxed text-ink/75">
            <span className="mono-label mr-2 !text-amber">Key idea</span>
            A void has very little matter in ordinary space. A black hole is a region you cannot leave. Neither is a literal tear in spacetime.
          </Reveal>
        </div>
        <SourceNote className="opt">
          Horizon radii: Schwarzschild r = 2GM/c² (2.95 km/M☉); Sgr A* mass from GRAVITY (2022); M87* mass from EHT (2019).
        </SourceNote>
      </div>
    </Page>
  );
}
