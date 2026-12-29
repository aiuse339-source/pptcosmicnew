import { lazy, Suspense, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useActive, useSectionState } from "@/state/store";
import { Bullets, Callout, Head, Page, P, type SectionProps } from "./shell";
import { FlipCard, Icon, MagButton, Panel, Reveal, Segmented, SourceNote, Stat, Tag, type TagKind } from "@/components/ui";
import { CMBPatch } from "@/exhibits/canvas2d";
import { SceneBox } from "@/scenes/SceneBox";
import { useOrbit } from "@/scenes/orbit";
import type { InteriorFocus } from "@/scenes/VoidInterior";
import { DensityProfileChart, ErrorBarChart, H0_ITEMS, ScaleChart } from "@/charts/charts";
import { cn } from "@/utils/cn";

const VoidExplorer = lazy(() => import("@/scenes/VoidExplorer"));
const VoidInterior = lazy(() => import("@/scenes/VoidInterior"));

/* ---------------------------------------------------------------- 08 */
export function S08({ index }: SectionProps) {
  const active = useActive(index);
  const st = useSectionState(index);
  const [flipped, setFlipped] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [kick, setKick] = useState(0);
  const { state: orbit, ref } = useOrbit({ dist: 92, goalDist: 92, minDist: 36, maxDist: 150, auto: 0.035, yaw: 0.55, pitch: 0.28, target: [-28, 0, 0] });
  return (
    <Page>
      <div className="grid items-center gap-7 lg:grid-cols-[minmax(320px,0.8fr)_1.2fr] lg:gap-10">
        <div className="space-y-4">
          <Head index={index} active={active} title="The Boötes Void" />
          <P active={active} delay={0.45}>
            Found in 1981 in a redshift survey of the northern sky, the <strong>Boötes Void</strong> is one of the largest known voids: a roughly spherical region with far fewer galaxies than any comparable volume should hold.
          </P>
          <Reveal active={active} delay={0.65} className="grid grid-cols-3 gap-4 border-y hairline py-4">
            <Stat active={active} value={330} suffix=" Mly" label="across (widely cited)" note="estimates ≈250–400" />
            <Stat active={active} value={700} suffix=" Mly" label="from the Milky Way" />
            <Stat active={active} value={60} prefix="~" label="galaxies catalogued inside" note="by the late 1990s" />
          </Reveal>
          <Bullets
            active={active}
            delay={0.8}
            items={[
              { h: "Discovery.", t: "Kirshner, Oemler, Schechter & Shectman (1981) noticed a gap in galaxy redshifts toward Boötes: “A million cubic megaparsec void?”" },
              { h: "Not totally empty.", t: "Follow-up surveys found dozens of faint, gas-rich galaxies inside — sparse, not absent." },
              { h: "Why it matters.", t: "It tests whether ΛCDM can produce voids this large, and shows how galaxies form in extreme low-density environments." },
            ]}
          />
          <Reveal active={active} delay={1.0}>
            <div className="glass p-3">
              <div className="mono-label mb-1 !text-[9.5px]">Scale comparison · logarithmic</div>
              <div className="h-[128px]"><ScaleChart active={st !== "far"} compact highlight="Boötes Void" /></div>
            </div>
            <SourceNote className="opt mt-1">Boötes ≈ 3,300 Milky-Way diameters across. Sources: NASA; Kirshner et al. 1981; Tully et al. 2014.</SourceNote>
          </Reveal>
        </div>

        <Reveal active={active} delay={0.3} y={40} className="h-[min(66svh,620px)] min-h-[360px]">
          <div className="flip-scene h-full">
            <motion.div className="preserve-3d relative h-full" animate={{ rotateY: flipped ? 180 : 0 }} transition={{ type: "spring", stiffness: 55, damping: 13, mass: 1 }}>
              {/* FRONT — 3D model */}
              <div className="backface-hidden absolute inset-0" style={{ pointerEvents: flipped ? "none" : "auto" }}>
                <div ref={ref} data-liquid="strong" className="relative h-full overflow-hidden rounded-2xl border hairline bg-gradient-to-b from-navy/35 to-void/40">
                  <SceneBox index={index} className="absolute inset-0" camera={{ fov: 45, position: [0, 0, 90] }} caption="2D schematic of the Boötes Void.">
                    <Suspense fallback={null}>
                      <VoidExplorer kind="bootes" orbit={orbit} expanded={expanded} kick={kick} onVoid={() => (setExpanded((e) => !e), setKick((k) => k + 1))} />
                    </Suspense>
                  </SceneBox>
                  <div className="absolute left-3 top-3 flex items-center gap-2" data-no-orbit>
                    <Tag kind="illustrative">Schematic · galaxy positions are random</Tag>
                  </div>
                  <div className="absolute right-3 top-3" data-no-orbit>
                    <MagButton variant="ghost" onClick={() => setFlipped(true)} title="Flip to reveal the density structure">
                      <Icon name="flip" size={14} /> Density structure
                    </MagButton>
                  </div>
                  <AnimatePresence>
                    {expanded && (
                      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} data-no-orbit className="glass absolute bottom-9 left-3 w-[min(330px,calc(100%-1.5rem))] p-4">
                        <div className="mono-label !text-[9.5px]">Void activated</div>
                        <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink/80">The shell glows where galaxies pile up on the void's walls. The ~60 gold points are the galaxies found <i>inside</i> — drawn bigger than true scale so you can see them.</p>
                        <button onClick={() => setExpanded(false)} className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-cyan">Collapse</button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <div className="pointer-events-none absolute bottom-3 right-4 font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink/40">Drag to rotate · click the void · Ctrl+scroll zoom</div>
                </div>
              </div>
              {/* BACK — density structure */}
              <div className="backface-hidden absolute inset-0" style={{ transform: "rotateY(180deg)", pointerEvents: flipped ? "auto" : "none" }}>
                <Panel className="h-full p-5">
                  <div className="flex h-full flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="mono-label">Inside the void · density structure</div>
                      <div className="display mt-1 text-[24px] text-ink">A depleted core, a dense rim</div>
                    </div>
                    <MagButton variant="ghost" onClick={() => setFlipped(false)} title="Flip back">
                      <Icon name="flip" size={14} /> 3D model
                    </MagButton>
                  </div>
                  <div className="my-3 min-h-0 flex-1 rounded-xl border hairline bg-void/40 p-2">
                    <DensityProfileChart active={flipped && st !== "far"} />
                  </div>
                  <div className="grid gap-3 text-[12.5px] leading-relaxed text-ink/70 md:grid-cols-2">
                    <p>Averaged over many voids, density climbs from a deeply under-dense centre to a slightly <b className="text-ink">over-dense ridge</b> at the edge, where the matter that left the void has piled up (Hamaus, Sutter &amp; Wandelt 2014).</p>
                    <p>Boötes itself is one void, not an average; its precise profile is uncertain. This curve shows the <i>universal functional form</i> with illustrative parameters (δ<sub>c</sub> = −0.8).</p>
                  </div>
                  <div className="mt-2 flex items-center gap-2"><Tag kind="model">Model curve</Tag><SourceNote>Not a Boötes measurement.</SourceNote></div>
                  </div>
                </Panel>
              </div>
            </motion.div>
          </div>
        </Reveal>
      </div>
    </Page>
  );
}

/* ---------------------------------------------------------------- 09 */
type LedgerKind = Extract<TagKind, "observed" | "inferred" | "model" | "debated">;
const LEDGER: { kind: LedgerKind; h: string; t: string }[] = [
  { kind: "observed", h: "The Cold Spot exists.", t: "A ≈5°-radius patch of the CMB near (l, b) ≈ (209°, −57°) in Eridanus is colder than Gaussian expectations (≈ −70 µK; Vielva+ 2004, Cruz+ 2005, Planck 2013)." },
  { kind: "observed", h: "A galaxy under-density lines up with it.", t: "Pan-STARRS/WISE galaxy counts show a large low-density region at z ≲ 0.25 in that direction (Szapudi+ 2015); DES Year-3 lensing maps confirm an underdensity (Kovács+ 2022)." },
  { kind: "inferred", h: "Its size and depth are statistical.", t: "From photometric redshifts: R ≈ 220 ± 50 h⁻¹ Mpc at z ≈ 0.22, but only shallow (δ ≈ −0.14 ± 0.04), not empty." },
  { kind: "model", h: "The ISW effect could cool the CMB.", t: "As dark energy makes potentials decay, photons crossing a void are net-redshifted. In standard ΛCDM this explains only ≈10–20% of the Cold Spot (Kovács+ 2022)." },
  { kind: "debated", h: "Some voids look 'too strong'.", t: "Other supervoids show ISW imprints ≈5× larger than ΛCDM predicts — unresolved and contested." },
  { kind: "debated", h: "Is the Cold Spot even anomalous?", t: "Explanations range from a statistical fluke, to a primordial texture, to foreground effects. No consensus; Mackenzie+ 2017 found evidence against a supervoid cause." },
];

export function S09({ index }: SectionProps) {
  const active = useActive(index);
  const st = useSectionState(index);
  const [tab, setTab] = useState<"scale" | "cmb">("scale");
  const [filter, setFilter] = useState<"all" | LedgerKind>("all");
  const [expanded, setExpanded] = useState(false);
  const [kick, setKick] = useState(0);
  const { state: orbit, ref } = useOrbit({ dist: 138, goalDist: 138, minDist: 60, maxDist: 210, auto: 0.04, yaw: 0.9, pitch: 0.35, target: [34, 6, -26] });
  const list = LEDGER.filter((l) => filter === "all" || l.kind === filter);
  return (
    <Page>
      <div className="grid items-center gap-7 lg:grid-cols-[minmax(330px,0.85fr)_1.15fr] lg:gap-10">
        <div className="space-y-4">
          <Head index={index} active={active} title="The Eridanus Supervoid" />
          <P active={active} delay={0.45}>
            Roughly <strong>2 billion light-years across</strong> and at redshift z ≈ 0.22, the <strong>Eridanus Supervoid</strong> is a <em>proposed</em> under-density in the direction of the CMB Cold Spot. Is it the cause? That's the live question.
          </P>
          <Reveal active={active} delay={0.6}>
            <div className="mb-2 flex flex-wrap items-center gap-1.5">
              <span className="mono-label mr-1 !text-ink/45">Evidence ledger</span>
              {(["all", "observed", "inferred", "model", "debated"] as const).map((k) => (
                <button key={k} onClick={() => setFilter(k)} aria-pressed={filter === k} className={cn("rounded-full border px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-all", filter === k ? "border-cyan bg-cyan/15 text-cyan" : "border-white/10 text-ink/45 hover:text-ink")}>{k === "model" ? "theory" : k}</button>
              ))}
            </div>
            <div data-scroll-lock className="scroll-thin max-h-[min(34svh,320px)] space-y-2 overflow-y-auto pr-2">
              <AnimatePresence initial={false}>
                {list.map((l) => (
                  <motion.div key={l.h} layout initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 12 }} transition={{ duration: 0.3 }} className="glass p-3">
                    <div className="mb-1.5 flex items-center gap-2"><Tag kind={l.kind}>{l.kind === "model" ? "theory" : l.kind}</Tag></div>
                    <p className="text-[12.5px] leading-relaxed text-ink/75"><b className="text-ink">{l.h}</b> {l.t}</p>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
        <Reveal active={active} delay={0.3} y={40} className="flex h-[min(66svh,620px)] min-h-[380px] flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <Segmented value={tab} onChange={setTab} options={[{ value: "scale", label: "3D scale model" }, { value: "cmb", label: "CMB Cold Spot" }]} />
            <Tag kind="debated">Proposed · not settled</Tag>
          </div>
          <div className="relative min-h-0 flex-1">
            {tab === "scale" ? (
              <div ref={ref} data-liquid="strong" className="relative h-full overflow-hidden rounded-2xl border hairline bg-gradient-to-b from-navy/35 to-void/40">
                <SceneBox index={index} className="absolute inset-0" camera={{ fov: 45, position: [0, 0, 100] }} caption="2D schematic of the Eridanus supervoid line of sight.">
                  <Suspense fallback={null}>
                    <VoidExplorer kind="eridanus" orbit={orbit} expanded={expanded} kick={kick} onVoid={() => (setExpanded((e) => !e), setKick((k) => k + 1))} />
                  </Suspense>
                </SceneBox>
                <div className="pointer-events-none absolute bottom-3 left-4 font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink/40">Rotate to judge the scale · click the void</div>
                <AnimatePresence>
                  {expanded && (
                    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} data-no-orbit className="glass absolute right-3 top-3 w-[min(300px,calc(100%-1.5rem))] p-4">
                      <div className="mono-label !text-[9.5px]">Proposed supervoid</div>
                      <ul className="mt-2 space-y-1 font-mono text-[10.5px] text-ink/70">
                        <li>R ≈ 220 ± 50 h⁻¹ Mpc</li>
                        <li>centre z ≈ 0.22 ± 0.03 (≈3 Gly away)</li>
                        <li>central δ<sub>m</sub> ≈ −0.14 ± 0.04 (shallow)</li>
                      </ul>
                      <p className="mt-2 text-[11.5px] leading-relaxed text-ink/60">The cone is exaggerated; the Cold Spot is ≈5° across on the sky and the CMB shell lies far beyond (not to scale).</p>
                      <button onClick={() => setExpanded(false)} className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-cyan">Close</button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <CMBPatch active={st !== "far"} />
            )}
          </div>
        </Reveal>
      </div>
    </Page>
  );
}

/* ---------------------------------------------------------------- 10 */
function KBCRings({ active }: { active: boolean }) {
  const rings = [
    { r: 45, label: "Virgo Supercluster · R ≈ 17 Mpc", c: "#83e8ff", d: "" },
    { r: 98, label: "Laniakea · R ≈ 80 Mpc", c: "#8aa2ff", d: "4 5" },
    { r: 190, label: "KBC void (claimed) · R ≈ 300 Mpc", c: "#b79bff", d: "2 5" },
  ];
  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border hairline bg-gradient-to-b from-navy/35 to-void/40" data-liquid="strong">
      <div className="absolute inset-0 grid place-items-center" style={{ perspective: 900, paddingLeft: "27%" }}>
        <motion.svg viewBox="-200 -200 400 400" className="h-[135%] w-[135%] max-w-none" style={{ transformStyle: "preserve-3d" }} initial={false} animate={{ rotateX: active ? 62 : 20, rotateZ: active ? [0, 360] : 0 }} transition={{ rotateX: { duration: 1.6, ease: [0.16, 1, 0.3, 1] }, rotateZ: { duration: 120, repeat: Infinity, ease: "linear" } }}>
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

export function S10({ index }: SectionProps) {
  const active = useActive(index);
  const st = useSectionState(index);
  return (
    <Page>
      <div className="grid items-center gap-7 lg:grid-cols-[minmax(330px,0.9fr)_1.1fr] lg:gap-10">
        <div className="space-y-4">
          <Head index={index} active={active} title="The KBC Void" />
          <P active={active} delay={0.45}>
            Galaxy counts around us suggest we may sit inside a <strong>large, shallow under-density</strong> — the <strong>Keenan–Barger–Cowie (KBC) Void</strong> — reported to extend ≈300 Mpc (about a billion light-years) in radius. If real, galaxies near us would be pulled outward a little faster than average.
          </P>
          <Bullets
            active={active}
            delay={0.6}
            items={[
              { h: "Measured:", t: "Local-Universe expansion gives H₀ ≈ 73 km/s/Mpc (SH0ES), while the early-Universe CMB inference is ≈ 67 (Planck): the Hubble tension, ≈5σ." },
              { h: "Proposed link:", t: "A local void could inflate the local H₀. Some authors argue the KBC void and tension together challenge ΛCDM (Haslbauer et al. 2020)." },
              { h: "Counter-evidence:", t: "Supernova-based tests find a void deep enough to explain the gap is unlikely (Kenworthy et al. 2019; Wu & Huterer 2017)." },
            ]}
          />
          <Reveal active={active} delay={0.9}>
            <Callout title="Scientific uncertainty" tone="amber">
              The void's existence, depth and extent are still debated, and most analyses find it would explain <b>at most a fraction</b> of the Hubble tension. It remains an open hypothesis — not a settled explanation.
            </Callout>
          </Reveal>
        </div>
        <Reveal active={active} delay={0.3} y={40} className="grid h-[min(66svh,620px)] min-h-[380px] grid-rows-[1.1fr_0.9fr] gap-3">
          <KBCRings active={active} />
          <div className="glass flex flex-col p-3">
            <div className="mono-label mb-1 !text-[9.5px]">Local expansion rate H₀ · measurements (km/s/Mpc)</div>
            <div className="min-h-0 flex-1"><ErrorBarChart active={st !== "far"} items={H0_ITEMS} min={64} max={78} unit="km/s/Mpc" /></div>
            <SourceNote>Planck: Aghanim+ 2020 · SH0ES: Riess+ 2022 · H0LiCOW: Wong+ 2020. Bars show quoted 1σ.</SourceNote>
          </div>
        </Reveal>
      </div>
    </Page>
  );
}

/* ---------------------------------------------------------------- 11 */
const PARTS: { key: Exclude<InteriorFocus, "all">; title: string; teaser: string; accent: string; facts: string[] }[] = [
  { key: "galaxies", title: "Sparse galaxies", teaser: "A few faint dwarfs, tens of millions of light-years apart", accent: "#ffe2b0", facts: ["Mostly small, blue, gas-rich dwarfs", "Often strung along thin internal filaments", "Nearest big neighbour can be ≳ 10–30 Mpc away"] },
  { key: "gas", title: "Diffuse gas", teaser: "Wisps of hydrogen, thinner than any lab vacuum", accent: "#7ad8ff", facts: ["Cosmic mean ≈ 0.25 atoms per m³ — less in voids", "Traced by Lyman-α absorption in quasar spectra", "Part of the warm-hot intergalactic medium"] },
  { key: "dm", title: "Dark matter", teaser: "Most of the mass, still there, still unseen", accent: "#b79bff", facts: ["Voids hold roughly 10–20% of the mean density", "≈84% of matter is dark (Planck 2018)", "Seen via weak gravitational lensing"] },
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

export function S11({ index }: SectionProps) {
  const active = useActive(index);
  const [focus, setFocus] = useState<InteriorFocus>("all");
  const [flips, setFlips] = useState<Record<string, boolean>>({});
  return (
    <div className="relative min-h-[100svh] w-full">
      <SceneBox index={index} className="absolute inset-0" camera={{ fov: 62, position: [0, 0, 0] }} caption="2D schematic — enable 3D to fly through the void.">
        <Suspense fallback={null}>
          <VoidInterior focus={focus} />
        </Suspense>
      </SceneBox>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-void/75 via-void/25 to-transparent" />
      <Page>
        <div className="relative grid items-center gap-8 lg:grid-cols-[minmax(320px,0.9fr)_1.1fr]">
          <div className="space-y-5">
            <Head index={index} active={active} title="What Exists Inside Nothing?" />
            <P active={active} delay={0.45}>
              Drift into the middle of a void and the sky goes quiet: a few distant galaxies, wisps of gas, an unseen halo of dark matter, and the faint glow of the Big Bang. <strong>Very little — but not nothing.</strong>
            </P>
            <Reveal active={active} delay={0.7}>
              <Callout title="Common misconception" tone="amber">
                A void is <b>not a hole in spacetime</b>. Space is smooth and continuous there; the region is simply under-dense in matter. Nothing is torn, missing or "outside the universe".
              </Callout>
            </Reveal>
            <Reveal active={active} delay={0.9} className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink/45">
              Highlighting: <span className="text-cyan">{focus === "all" ? "all layers" : PARTS.find((p) => p.key === focus)?.title}</span> · hover or flip a card →
            </Reveal>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {PARTS.map((p, i) => (
              <Reveal key={p.key} active={active} delay={0.5 + i * 0.12} y={30} className="h-[min(25svh,190px)] min-h-[142px]">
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
        </div>
      </Page>
    </div>
  );
}
