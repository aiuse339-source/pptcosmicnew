/** Interactive cosmic-web exhibit used by sections 03 (identify regions) and 04 (explore). */
import { lazy, useCallback, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SceneBox } from "@/scenes/SceneBox";
import { useOrbit } from "@/scenes/orbit";
import type { WebHi, WebLayers, WebSel } from "@/scenes/CosmicWebModel";
import { clusterName, filamentName, voidName } from "@/scenes/CosmicWebModel";
import { buildWeb, type WebData } from "@/lib/web";
import { TIER_SCALE } from "@/lib/zeldovich";
import { useEscape } from "@/lib/hooks";
import { settings, useSectionState } from "@/state/store";
import { Icon, MagButton, Segmented, SourceNote, Tag } from "@/components/ui";
import { cn } from "@/utils/cn";

const CosmicWebModel = lazy(() => import("@/scenes/CosmicWebModel"));

const cache = new Map<number, WebData>();
const getWeb = (scale: number) => {
  const k = Math.round(scale * 100);
  if (!cache.has(k)) cache.set(k, buildWeb(11, scale));
  return cache.get(k)!;
};

function describe(sel: WebSel, web: WebData) {
  if (!sel) return null;
  if (sel.type === "cluster") {
    const n = web.nodes[sel.id];
    let members = 0;
    for (let i = 0; i < web.count; i++) if (web.kind[i] === 2 && web.gid[i] === sel.id) members++;
    const links = web.edges.filter((e) => e.a === sel.id || e.b === sel.id).length;
    return {
      tag: "Galaxy cluster · node",
      color: "#ffd9a0",
      title: clusterName(sel.id),
      facts: [`${members} member galaxies drawn`, `${links} filaments feed into it`, `relative mass ×${n.mass.toFixed(2)}`],
      body: "Clusters sit at the intersections of filaments — the densest knots of the web. Real clusters (Virgo, Coma) hold hundreds to thousands of galaxies bound by 10¹⁴–10¹⁵ solar masses, mostly dark matter, plus hot X-ray gas.",
    };
  }
  if (sel.type === "filament") {
    const e = web.edges[sel.id];
    let members = 0;
    for (let i = 0; i < web.count; i++) if (web.kind[i] === 1 && web.gid[i] === sel.id) members++;
    return {
      tag: "Filament · bridge",
      color: "#83e8ff",
      title: filamentName(sel.id),
      facts: [`links ${clusterName(e.a)} ↔ ${clusterName(e.b)}`, `${members} galaxies along its length`],
      body: "Filaments are the cosmic web's long threads. Real ones stretch tens to over a hundred megaparsecs; they hold roughly half of all matter in only a few percent of the volume (Cautun et al. 2014) and channel gas and galaxies toward clusters.",
    };
  }
  const v = web.voids[sel.id];
  let inside = 0;
  for (let i = 0; i < web.count; i++) {
    const d = Math.hypot(web.pos[i * 3] - v.pos[0], web.pos[i * 3 + 1] - v.pos[1], web.pos[i * 3 + 2] - v.pos[2]);
    if (d < v.radius) inside++;
  }
  return {
    tag: "Cosmic void · under-density",
    color: "#c3a9ff",
    title: voidName(sel.id),
    facts: [`${inside} of ${web.count} galaxies inside`, "interior ≲ 20% of mean density", "not empty — sparse dwarfs, gas, dark matter"],
    body: "Voids are the web's vast, low-density bubbles — real ones span tens of megaparsecs. They are NOT holes in spacetime: they contain a few faint galaxies, diffuse gas, dark matter and the cosmic background radiation.",
  };
}

export default function WebExhibit({ index, mode }: { index: number; mode: "identify" | "explore" }) {
  const st = useSectionState(index);
  const active = st === "active";
  const tier = settings.use((s) => s.tier);
  const web = useMemo(() => getWeb(TIER_SCALE[tier]), [tier]);
  const { state: orbit, ref } = useOrbit({ dist: 26, goalDist: 26, minDist: 11, maxDist: 42, auto: 0.06 });
  const [sel, setSel] = useState<WebSel>(null);
  const [hi, setHi] = useState<WebHi>("none");
  const [layers, setLayers] = useState<WebLayers>({ galaxies: true, filaments: true, clusters: true, voids: true });
  const [view, setView] = useState<"volume" | "slice">("volume");
  const [zoom, setZoom] = useState(1);
  const info = useMemo(() => describe(sel, web), [sel, web]);
  const clear = useCallback(() => setSel(null), []);
  useEscape(!!sel, clear);

  const setZ = (z: number) => {
    const v = Math.min(2.4, Math.max(0.6, z));
    setZoom(v);
    orbit.goalDist = 26 / v;
    orbit.lastTouch = performance.now();
  };
  const sample = (t: "cluster" | "filament" | "void") => {
    if (tier !== "2d") return;
    setSel({ type: t, id: 0 });
  };

  const chip = (k: WebHi, label: string, color: string) => (
    <button
      key={k}
      data-no-orbit
      aria-pressed={hi === k}
      onClick={() => {
        setHi(hi === k ? "none" : k);
        sample(k as "cluster");
      }}
      className={cn(
        "flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-all",
        hi === k ? "border-white/40 bg-white/10 text-ink" : "border-white/10 bg-void/60 text-ink/55 hover:border-white/25 hover:text-ink"
      )}
    >
      <span className="h-2 w-2 rounded-full" style={{ background: color, boxShadow: `0 0 8px ${color}` }} />
      {label}
    </button>
  );

  const layerBtn = (k: keyof WebLayers, label: string) => (
    <button
      key={k}
      data-no-orbit
      aria-pressed={layers[k]}
      onClick={() => setLayers((l) => ({ ...l, [k]: !l[k] }))}
      className={cn(
        "rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-all",
        layers[k] ? "border-cyan/60 bg-cyan/10 text-cyan" : "border-white/10 bg-void/60 text-ink/40 hover:text-ink/80"
      )}
    >
      {label}
    </button>
  );

  return (
    <div ref={ref} className="relative h-full min-h-[320px] w-full overflow-hidden rounded-2xl border hairline bg-gradient-to-b from-navy/35 to-void/40" data-liquid="strong">
      <SceneBox index={index} className="absolute inset-0" caption="2D schematic of the cosmic web · pick regions with the buttons below.">
        <CosmicWebModel web={web} orbit={orbit} layers={layers} hi={hi} sel={sel} onSelect={setSel} view={view} active={active} />
      </SceneBox>

      {/* top-left */}
      <div className="absolute left-3 top-3 flex max-w-[78%] flex-wrap gap-2">
        {mode === "identify" ? (
          <>
            {chip("filament", "Filaments", "#83e8ff")}
            {chip("cluster", "Clusters", "#ffd9a0")}
            {chip("void", "Voids", "#a98bff")}
          </>
        ) : (
          <>
            {layerBtn("galaxies", "Galaxies")}
            {layerBtn("filaments", "Filaments")}
            {layerBtn("clusters", "Clusters")}
            {layerBtn("voids", "Voids")}
          </>
        )}
      </div>

      {/* top-right controls (explore) */}
      {mode === "explore" && (
        <div className="absolute right-3 top-3 flex flex-col items-end gap-2" data-no-orbit>
          <Segmented<"volume" | "slice"> value={view} onChange={setView} options={[{ value: "volume", label: "3D volume" }, { value: "slice", label: "2D slice" }]} />
          <div className="flex items-center gap-1.5 rounded-full border border-cyan/20 bg-void/60 p-1">
            <MagButton variant="icon" title="Zoom out" onClick={() => setZ(zoom - 0.25)} className="!h-7 !w-7">
              <Icon name="minus" size={13} />
            </MagButton>
            <span className="w-10 text-center font-mono text-[10px] text-ink/70">{zoom.toFixed(2)}×</span>
            <MagButton variant="icon" title="Zoom in" onClick={() => setZ(zoom + 0.25)} className="!h-7 !w-7">
              <Icon name="plus" size={13} />
            </MagButton>
            <MagButton
              variant="icon"
              title="Reset view"
              onClick={() => {
                setZ(1);
                setSel(null);
                setView("volume");
                orbit.goalYaw = 0.6;
                orbit.goalPitch = 0.25;
                setTimeout(() => {
                  orbit.goalYaw = null;
                  orbit.goalPitch = null;
                }, 900);
              }}
              className="!h-7 !w-7"
            >
              <Icon name="reset" size={13} />
            </MagButton>
          </div>
        </div>
      )}

      {/* hint */}
      {tier !== "2d" && (
        <div className="pointer-events-none absolute bottom-3 left-4 font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink/40">
          Drag to rotate · click objects · Ctrl+scroll or ± to zoom
        </div>
      )}

      {/* info panel */}
      <AnimatePresence>
        {info && (
          <motion.div
            key={info.title}
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ type: "spring", stiffness: 160, damping: 18 }}
            data-no-orbit
            data-scroll-lock
            className="glass absolute bottom-9 right-3 w-[min(340px,calc(100%-1.5rem))] p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="mono-label !text-[9.5px]" style={{ color: info.color }}>{info.tag}</div>
                <div className="display mt-1 text-[22px] text-ink">{info.title}</div>
              </div>
              <button onClick={clear} aria-label="Close" className="mt-1 text-ink/45 hover:text-cyan">
                <Icon name="close" size={14} />
              </button>
            </div>
            <ul className="mt-2.5 space-y-1 font-mono text-[10.5px] text-ink/65">
              {info.facts.map((f) => (
                <li key={f} className="flex gap-2"><span style={{ color: info.color }}>›</span>{f}</li>
              ))}
            </ul>
            <p className="mt-3 text-[12.5px] leading-relaxed text-ink/75">{info.body}</p>
            <div className="mt-3 flex items-center justify-between">
              <Tag kind="illustrative">Illustrative model</Tag>
              <span className="font-mono text-[9.5px] text-ink/35">Esc to close</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {!info && (
        <div className="pointer-events-none absolute bottom-9 right-3">
          <SourceNote className="text-right">Illustrative model · positions are not survey data</SourceNote>
        </div>
      )}
    </div>
  );
}
