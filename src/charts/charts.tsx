import { useMemo } from "react";
import { EChart, axis, baseOption, tooltip, TXT, FONT, type EOption } from "./EChart";
import { KIND_COLOR, STRUCTURES } from "@/data/structures";
import {
  AGE_GYR,
  aEdS,
  aLCDM,
  comovingDistanceGly,
  growthEarlyNorm,
  lookbackGyr,
  voidProfile,
} from "@/lib/cosmo";

const fmtLy = (v: number) =>
  v >= 1e9 ? `${+(v / 1e9).toPrecision(3)} Gly` : v >= 1e6 ? `${+(v / 1e6).toPrecision(3)} Mly` : v >= 1e3 ? `${+(v / 1e3).toPrecision(3)} kly` : `${v} ly`;

const SHORT_C: Record<string, string> = {
  "Milky Way (disc)": "Milky Way",
  "Laniakea Supercluster": "Laniakea",
  "Observable Universe": "Observable Univ.",
  "Local Group": "Local Group",
  "Boötes Void": "Boötes Void",
};
const SHORT_F: Record<string, string> = {
  "Hercules–Corona Borealis Great Wall (disputed)": "Hercules–CrB Wall†",
  "Eridanus Supervoid (proposed)": "Eridanus Supervoid*",
  "KBC Void (proposed)": "KBC Void*",
};

/* ---------- 14 / 08: structure scale comparison (log or linear) ---------- */
export function ScaleChart({ active, linear = false, compact = false, highlight }: { active: boolean; linear?: boolean; compact?: boolean; highlight?: string }) {
  const items = useMemo(
    () => (compact ? STRUCTURES.filter((s) => ["Milky Way (disc)", "Local Group", "Boötes Void", "Laniakea Supercluster", "Observable Universe"].includes(s.name)) : STRUCTURES),
    [compact]
  );
  const option = useMemo<EOption>(
    () => ({
      ...baseOption,
      grid: { left: compact ? 118 : 205, right: 74, top: 8, bottom: 26 },
      tooltip: {
        ...tooltip,
        trigger: "item",
        formatter: (p: { dataIndex: number }) => {
          const s = items[p.dataIndex];
          return `<b>${s.name}</b><br/>${fmtLy(s.ly)} &nbsp;·&nbsp; ${(s.ly / 1e5).toLocaleString("en-US", { maximumFractionDigits: 0 })}× Milky Way<br/><span style="opacity:.65">${s.note}</span><br/><span style="opacity:.45">Source: ${s.source}</span>`;
        },
      },
      xAxis: linear
        ? { ...axis, type: "value", min: 0, max: 1e11, axisLabel: { ...axis.axisLabel, show: !compact, formatter: (v: number) => (v === 0 ? "0" : fmtLy(v)) } }
        : { ...axis, type: "log", min: 1e4, max: 2e11, axisLabel: { ...axis.axisLabel, show: !compact, formatter: (v: number) => fmtLy(v) } },
      yAxis: {
        type: "category",
        data: items.map((s) => (compact ? SHORT_C[s.name] : SHORT_F[s.name]) ?? s.name),
        axisLine: axis.axisLine,
        axisTick: { show: false },
        axisLabel: { color: "rgba(245,247,255,0.85)", fontFamily: FONT, fontSize: 10.5, width: compact ? 110 : 195, overflow: "truncate" },
      },
      series: [
        {
          type: "bar",
          barWidth: compact ? 11 : 13,
          data: items.map((s) => ({
            value: s.ly,
            itemStyle: {
              color: KIND_COLOR[s.kind],
              opacity: highlight && highlight !== s.name ? 0.35 : 0.92,
              borderRadius: [0, 6, 6, 0],
              shadowBlur: highlight === s.name ? 18 : 6,
              shadowColor: KIND_COLOR[s.kind],
            },
          })),
          label: { show: true, position: "right", color: "rgba(245,247,255,0.8)", fontFamily: FONT, fontSize: 10, formatter: (p: { value: number }) => fmtLy(p.value) },
          animationDuration: 1200,
        },
      ],
    }),
    [items, linear, compact, highlight]
  );
  return <EChart option={option} active={active} className="h-full w-full" />;
}

/* ---------- 07: a(t) for ΛCDM vs matter-only ---------- */
export function ExpansionChart({ active, tGyr }: { active: boolean; tGyr: number }) {
  const data = useMemo(() => {
    const L: [number, number][] = [];
    const E: [number, number][] = [];
    for (let t = 0.3; t <= 40; t += 0.5) {
      L.push([t, +aLCDM(t).toFixed(4)]);
      E.push([t, +aEdS(t).toFixed(4)]);
    }
    return { L, E };
  }, []);
  const option = useMemo<EOption>(
    () => ({
      ...baseOption,
      grid: { left: 44, right: 14, top: 28, bottom: 36 },
      tooltip: {
        ...tooltip,
        trigger: "axis",
        valueFormatter: (v: number) => `a = ${Number(v).toFixed(3)}`,
      },
      legend: { top: 0, right: 0, itemWidth: 14, itemHeight: 2, textStyle: { color: TXT, fontFamily: FONT, fontSize: 10 }, data: ["ΛCDM (with dark energy)", "Matter-only (no dark energy)"] },
      xAxis: { ...axis, type: "value", name: "cosmic time (Gyr)", nameLocation: "middle", nameGap: 24, min: 0, max: 40 },
      yAxis: { ...axis, type: "value", name: "scale factor a(t)", min: 0 },
      series: [
        {
          name: "ΛCDM (with dark energy)",
          type: "line",
          showSymbol: false,
          data: data.L,
          lineStyle: { color: "#FFB27A", width: 2.4 },
          animationDuration: 1200,
          markLine: {
            symbol: "none",
            silent: true,
            label: { show: true, formatter: `${tGyr.toFixed(1)} Gyr`, color: "#83e8ff", fontFamily: FONT, fontSize: 9.5, position: "insideEndTop" },
            lineStyle: { color: "#83e8ff", type: "dashed", opacity: 0.85 },
            data: [{ xAxis: +tGyr.toFixed(2) }],
          },
        },
        { name: "Matter-only (no dark energy)", type: "line", showSymbol: false, data: data.E, lineStyle: { color: "#9A72F5", width: 2, type: "dashed" }, animationDuration: 1200 },
        {
          type: "line",
          data: [],
          markPoint: {
            symbol: "circle",
            symbolSize: 9,
            itemStyle: { color: "#fff", borderColor: "#83e8ff", borderWidth: 1.5 },
            label: { show: true, formatter: "today", color: "rgba(245,247,255,0.7)", fontFamily: FONT, fontSize: 9, position: "top" },
            data: [{ coord: [+AGE_GYR.toFixed(2), 1] }],
          },
        },
      ],
    }),
    [data, tGyr]
  );
  return <EChart option={option} active={active} className="h-full w-full" />;
}

/* ---------- universal void density profile (illustrative parameters) ---------- */
export function DensityProfileChart({ active }: { active: boolean }) {
  const option = useMemo<EOption>(() => {
    const pts: [number, number][] = [];
    for (let x = 0; x <= 2.5; x += 0.02) pts.push([+x.toFixed(2), +voidProfile(x).toFixed(3)]);
    return {
      ...baseOption,
      grid: { left: 46, right: 14, top: 22, bottom: 38 },
      tooltip: { ...tooltip, trigger: "axis", valueFormatter: (v: number) => `ρ/ρ̄ = ${Number(v).toFixed(2)}` },
      xAxis: { ...axis, type: "value", name: "distance from void centre  (r / r_v)", nameLocation: "middle", nameGap: 24, min: 0, max: 2.5 },
      yAxis: { ...axis, type: "value", name: "ρ / ρ̄", min: 0, max: 1.3 },
      series: [
        {
          type: "line",
          showSymbol: false,
          smooth: true,
          data: pts,
          lineStyle: { color: "#83e8ff", width: 2.6, shadowBlur: 12, shadowColor: "#83e8ff" },
          areaStyle: { color: { type: "linear", x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: "rgba(131,232,255,0.25)" }, { offset: 1, color: "rgba(131,232,255,0)" }] } },
          markLine: {
            symbol: "none",
            silent: true,
            label: { color: TXT, fontFamily: FONT, fontSize: 9.5 },
            lineStyle: { color: "rgba(255,255,255,0.4)", type: "dashed" },
            data: [{ yAxis: 1, name: "cosmic mean density", label: { position: "insideEndTop" } }, { xAxis: 1, name: "void edge", label: { position: "insideEndTop" } }],
          },
        },
      ],
    };
  }, []);
  return <EChart option={option} active={active} className="h-full w-full" />;
}

/* ---------- generic error-bar chart (used strictly with ONE physical unit per chart) ---------- */
export interface ErrItem {
  name: string;
  value: number;
  lo: number;
  hi: number;
  color: string;
  group?: string;
  note: string;
}

export function ErrorBarChart({
  active,
  items,
  min,
  max,
  unit,
  log = false,
  leftPad = 186,
  refBand,
  precision = 2,
}: {
  active: boolean;
  items: ErrItem[];
  min: number;
  max: number;
  unit: string;
  log?: boolean;
  leftPad?: number;
  refBand?: { lo: number; hi: number; color: string; label?: string };
  precision?: number;
}) {
  const option = useMemo<EOption>(
    () => ({
      ...baseOption,
      animationDuration: 1000,
      grid: { left: leftPad, right: 26, top: 18, bottom: 38 },
      tooltip: {
        ...tooltip,
        trigger: "item",
        formatter: (p: { dataIndex: number }) => {
          const it = items[p.dataIndex];
          const grp = it.group ? `<span style="color:${it.color};text-transform:uppercase;font-size:9px;letter-spacing:.1em">${it.group}</span><br/>` : "";
          const fmt = (n: number) => (log ? n.toExponential(2) : n.toFixed(precision));
          return `${grp}<b>${it.name}</b><br/>${fmt(it.value)} (${fmt(it.lo)} – ${fmt(it.hi)}) ${unit}<br/><span style="opacity:.68">${it.note}</span>`;
        },
      },
      xAxis: log
        ? { ...axis, type: "log", min, max, name: unit, nameLocation: "middle", nameGap: 24, axisLabel: { ...axis.axisLabel, formatter: (v: number) => `10^${Math.round(Math.log10(v))}` } }
        : { ...axis, type: "value", min, max, name: unit, nameLocation: "middle", nameGap: 24 },
      yAxis: {
        type: "category",
        inverse: true,
        data: items.map((i) => i.name),
        axisLine: axis.axisLine,
        axisTick: { show: false },
        axisLabel: { color: "rgba(245,247,255,0.88)", fontFamily: FONT, fontSize: 10.5, width: leftPad - 16, overflow: "truncate" },
      },
      series: [
        {
          type: "custom",
          data: items.map((it, i) => ({ value: [i, it.value, it.lo, it.hi], itemStyle: { color: it.color } })),
          markArea: refBand
            ? {
                silent: true,
                itemStyle: { color: refBand.color },
                label: { show: !!refBand.label, position: "top", color: TXT, fontFamily: FONT, fontSize: 9 },
                data: [[{ xAxis: refBand.lo, name: refBand.label ?? "" }, { xAxis: refBand.hi }]],
              }
            : undefined,
          renderItem: (_p: unknown, api: { value: (i: number) => number; coord: (v: number[]) => number[]; visual: (k: string) => string }) => {
            const i = api.value(0);
            const c = api.visual("color");
            const v = api.coord([api.value(1), i]);
            const lo = api.coord([api.value(2), i]);
            const hi = api.coord([api.value(3), i]);
            const st = { stroke: c, lineWidth: 2.2 };
            return {
              type: "group",
              children: [
                { type: "line", shape: { x1: lo[0], y1: lo[1], x2: hi[0], y2: hi[1] }, style: st },
                { type: "line", shape: { x1: lo[0], y1: lo[1] - 8, x2: lo[0], y2: lo[1] + 8 }, style: st },
                { type: "line", shape: { x1: hi[0], y1: hi[1] - 8, x2: hi[0], y2: hi[1] + 8 }, style: st },
                { type: "circle", shape: { cx: v[0], cy: v[1], r: 5.5 }, style: { fill: c, shadowBlur: 12, shadowColor: c } },
              ],
            };
          },
        },
      ],
    }),
    [items, min, max, unit, log, leftPad, refBand, precision]
  );
  return <EChart option={option} active={active} className="h-full w-full" />;
}

/* ---------- 18 · CHART A: Hubble constant H₀ (km/s/Mpc) ---------- */
export const H0_ITEMS: ErrItem[] = [
  {
    name: "Planck 2018 (CMB + ΛCDM)",
    value: 67.4,
    lo: 66.9,
    hi: 67.9,
    color: "#83E8FF",
    group: "Early-universe inference",
    note: "Aghanim et al. 2020 (arXiv:1807.06209): 67.4 ± 0.5 km/s/Mpc",
  },
  {
    name: "SH0ES 2022 (Cepheids + SNe Ia)",
    value: 73.04,
    lo: 72.0,
    hi: 74.08,
    color: "#FFB27A",
    group: "Late-universe measurement",
    note: "Riess et al. 2022 (arXiv:2112.04510): 73.04 ± 1.04 km/s/Mpc",
  },
  {
    name: "H0LiCOW 2020 (lensed quasars)",
    value: 73.3,
    lo: 71.5,
    hi: 75.0,
    color: "#B79BFF",
    group: "Late-universe measurement",
    note: "Wong et al. 2020 (arXiv:1907.04869): 73.3 +1.7/−1.8 km/s/Mpc",
  },
];

export function H0Chart({ active }: { active: boolean }) {
  return (
    <div className="flex h-full flex-col gap-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink/80">
          Chart A · Hubble Constant H₀ <span className="text-cyan">(km/s/Mpc)</span>
        </span>
        <div className="flex items-center gap-3 font-mono text-[9.5px] text-ink/60">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-cyan" /> Early-universe (CMB)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber" /> Late-universe (local)
          </span>
        </div>
      </div>
      <div className="min-h-[145px] flex-1">
        <ErrorBarChart
          active={active}
          items={H0_ITEMS}
          min={64}
          max={77}
          unit="H₀ (km / s / Mpc)"
          precision={2}
          leftPad={188}
          refBand={{ lo: 66.9, hi: 67.9, color: "rgba(131,232,255,0.08)", label: "Planck ±1σ" }}
        />
      </div>
    </div>
  );
}

/* ---------- 18 · CHART B: S₈ clustering amplitude (dimensionless) ---------- */
export const S8_ITEMS: ErrItem[] = [
  {
    name: "Planck 2018 (CMB, base ΛCDM)",
    value: 0.832,
    lo: 0.819,
    hi: 0.845,
    color: "#83E8FF",
    group: "Early-universe CMB",
    note: "Aghanim et al. 2020 (arXiv:1807.06209): 0.832 ± 0.013 (dimensionless)",
  },
  {
    name: "KiDS-1000 (3×2pt lensing)",
    value: 0.766,
    lo: 0.752,
    hi: 0.786,
    color: "#B79BFF",
    group: "Late-universe weak lensing",
    note: "Heymans et al. 2021 (arXiv:2007.15632): 0.766 +0.020/−0.014 (dimensionless)",
  },
  {
    name: "DES Year 3 (3×2pt lensing)",
    value: 0.776,
    lo: 0.759,
    hi: 0.793,
    color: "#FFB27A",
    group: "Late-universe weak lensing",
    note: "Abbott et al. 2022 (arXiv:2105.13549): 0.776 ± 0.017 (dimensionless)",
  },
];

export function S8Chart({ active }: { active: boolean }) {
  return (
    <div className="flex h-full flex-col gap-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink/80">
          Chart B · Structure Growth S₈ <span className="text-[#c9b4ff]">(dimensionless)</span>
        </span>
        <span className="font-mono text-[9.5px] text-ink/50">S₈ ≡ σ₈ √(Ωₘ / 0.3)</span>
      </div>
      <div className="min-h-[145px] flex-1">
        <ErrorBarChart
          active={active}
          items={S8_ITEMS}
          min={0.72}
          max={0.87}
          unit="S₈ (dimensionless)"
          precision={3}
          leftPad={188}
          refBand={{ lo: 0.819, hi: 0.845, color: "rgba(131,232,255,0.08)", label: "Planck ±1σ" }}
        />
      </div>
    </div>
  );
}

/* ---------- 15: black-hole mass scale (log) ---------- */
export const MASS_ITEMS: ErrItem[] = [
  { name: "Cygnus X-1 (stellar)", value: 21.2, lo: 19.0, hi: 23.4, color: "#FFB27A", note: "Miller-Jones et al. 2021: 21.2 ± 2.2 M☉" },
  { name: "GW150914 remnant (stellar)", value: 62, lo: 58, hi: 66, color: "#FFD9A0", note: "LIGO/Virgo 2016: 62 ± 4 M☉ from a 36 + 29 M☉ merger" },
  { name: "HLX-1 (IMBH candidate)", value: 20000, lo: 9000, hi: 90000, color: "#B79BFF", note: "Candidate intermediate-mass range (~9×10³–9×10⁴ M☉, Webb et al. 2012)" },
  { name: "Sagittarius A* (galactic centre)", value: 4.297e6, lo: 4.245e6, hi: 4.349e6, color: "#83E8FF", note: "GRAVITY Collaboration 2022: (4.297 ± 0.012 stat ± 0.040 sys) × 10⁶ M☉" },
  { name: "M87* (giant elliptical)", value: 6.5e9, lo: 5.8e9, hi: 7.2e9, color: "#8AA2FF", note: "EHT Collaboration 2019: (6.5 ± 0.7) × 10⁹ M☉" },
];

export function MassChart({ active, unit = "M☉" }: { active: boolean; unit?: string }) {
  return <ErrorBarChart active={active} items={MASS_ITEMS} min={3} max={3e10} unit={unit} log leftPad={195} />;
}

/* ---------- 16: Hawking evaporation (theory) ---------- */
export function HawkingChart({ active }: { active: boolean }) {
  const option = useMemo<EOption>(() => {
    const life: [number, number][] = [];
    const temp: [number, number][] = [];
    // Exact SI constants:
    // t = 5120πG²M³/(ħc⁴) ≈ 2.10e67 yr × (M/M☉)³
    // T = ħc³/(8πGMk_B)  ≈ 6.17e-8 K × (M☉/M)
    const MSUN = 1.98847e30;
    for (let e = 12; e <= 41; e += 0.25) {
      const m = Math.pow(10, e);
      const msun = m / MSUN;
      const yr = 2.097e67 * Math.pow(msun, 3);
      const K = 6.17e-8 / msun;
      if (yr > 1e-6 && yr < 1e120) life.push([+m.toPrecision(4), +yr.toPrecision(4)]);
      if (K > 1e-18 && K < 1e16) temp.push([+m.toPrecision(4), +K.toPrecision(4)]);
    }
    return {
      ...baseOption,
      grid: { left: 56, right: 56, top: 32, bottom: 40 },
      tooltip: {
        ...tooltip,
        trigger: "axis",
        valueFormatter: (v: number) => Number(v).toExponential(2),
      },
      legend: { top: 0, right: 0, itemWidth: 14, itemHeight: 2, textStyle: { color: TXT, fontFamily: FONT, fontSize: 10 } },
      xAxis: { ...axis, type: "log", name: "black-hole mass (kg)", nameLocation: "middle", nameGap: 26, axisLabel: { ...axis.axisLabel, formatter: (v: number) => `10^${Math.round(Math.log10(v))}` } },
      yAxis: [
        { ...axis, type: "log", name: "evaporation time (yr)", axisLabel: { ...axis.axisLabel, formatter: (v: number) => `10^${Math.round(Math.log10(v))}` } },
        { ...axis, type: "log", name: "Hawking temp. (K)", splitLine: { show: false }, axisLabel: { ...axis.axisLabel, formatter: (v: number) => `10^${Math.round(Math.log10(v))}` } },
      ],
      series: [
        {
          name: "Evaporation time (theory)",
          type: "line",
          showSymbol: false,
          data: life,
          lineStyle: { color: "#B79BFF", width: 2.4 },
          markLine: {
            symbol: "none",
            silent: true,
            label: { color: TXT, fontFamily: FONT, fontSize: 9.5, formatter: "age of Universe ≈ 1.38×10¹⁰ yr", position: "insideStartTop" },
            lineStyle: { color: "#83e8ff", type: "dashed" },
            data: [{ yAxis: 1.38e10 }],
          },
        },
        { name: "Hawking temperature (theory)", type: "line", yAxisIndex: 1, showSymbol: false, data: temp, lineStyle: { color: "#FFB27A", width: 2, type: "dashed" } },
      ],
    };
  }, []);
  return <EChart option={option} active={active} className="h-full w-full" />;
}

/* ---------- energy budget donut (Planck 2018) ---------- */
export function EnergyDonut({ active }: { active: boolean }) {
  const option = useMemo<EOption>(
    () => ({
      ...baseOption,
      tooltip: { ...tooltip, trigger: "item", formatter: "{b}: {c}%" },
      series: [
        {
          type: "pie",
          radius: ["52%", "76%"],
          center: ["50%", "52%"],
          avoidLabelOverlap: true,
          itemStyle: { borderColor: "#03040a", borderWidth: 3, borderRadius: 6 },
          label: { color: "rgba(245,247,255,0.85)", fontFamily: FONT, fontSize: 10.5, formatter: "{b}\n{c}%" },
          labelLine: { lineStyle: { color: "rgba(255,255,255,0.3)" } },
          data: [
            { value: 68.9, name: "Dark energy", itemStyle: { color: "#7050B8" } },
            { value: 26.1, name: "Dark matter", itemStyle: { color: "#254B82" } },
            { value: 4.9, name: "Ordinary matter", itemStyle: { color: "#83E8FF" } },
          ],
        },
      ],
      graphic: [{ type: "text", left: "center", top: "44%", style: { text: "Today's\nenergy budget", fill: "rgba(245,247,255,0.6)", font: `11px ${FONT}`, textAlign: "center" } }],
    }),
    []
  );
  return <EChart option={option} active={active} className="h-full w-full" />;
}

/* ---------- 18: linear growth factor ---------- */
export function GrowthChart({ active }: { active: boolean }) {
  const option = useMemo<EOption>(() => {
    const L: [number, number][] = [];
    const E: [number, number][] = [];
    for (let a = 0.02; a <= 3.0; a += 0.04) {
      L.push([+a.toFixed(2), +growthEarlyNorm(a).toFixed(4)]);
      E.push([+a.toFixed(2), +a.toFixed(2)]);
    }
    return {
      ...baseOption,
      grid: { left: 46, right: 14, top: 28, bottom: 38 },
      tooltip: { ...tooltip, trigger: "axis", valueFormatter: (v: number) => `D = ${Number(v).toFixed(3)}` },
      legend: { top: 0, right: 0, itemWidth: 14, itemHeight: 2, textStyle: { color: TXT, fontFamily: FONT, fontSize: 10 } },
      xAxis: { ...axis, type: "value", name: "scale factor a  (a = 1 today)", nameLocation: "middle", nameGap: 24, min: 0, max: 3 },
      yAxis: { ...axis, type: "value", name: "growth D(a)", min: 0 },
      series: [
        {
          name: "ΛCDM (Planck 2018)",
          type: "line",
          showSymbol: false,
          data: L,
          lineStyle: { color: "#FFB27A", width: 2.4 },
          markLine: { symbol: "none", silent: true, label: { color: "#83e8ff", fontFamily: FONT, fontSize: 10, formatter: "today" }, lineStyle: { color: "#83e8ff", type: "dashed" }, data: [{ xAxis: 1 }] },
        },
        { name: "Matter-only (D = a)", type: "line", showSymbol: false, data: E, lineStyle: { color: "#9A72F5", width: 2, type: "dashed" } },
      ],
    };
  }, []);
  return <EChart option={option} active={active} className="h-full w-full" />;
}

/* ---------- distance ladder — redshift → comoving distance & lookback time ---------- */
export function DistanceChart({ active, z }: { active: boolean; z: number }) {
  const data = useMemo(() => {
    const D: [number, number][] = [];
    const T: [number, number][] = [];
    for (let i = 0; i <= 120; i++) {
      const zz = (i / 120) * 8;
      D.push([+zz.toFixed(3), +comovingDistanceGly(zz).toFixed(3)]);
      T.push([+zz.toFixed(3), +lookbackGyr(zz).toFixed(3)]);
    }
    return { D, T };
  }, []);
  const option = useMemo<EOption>(
    () => ({
      ...baseOption,
      grid: { left: 46, right: 46, top: 28, bottom: 36 },
      tooltip: { ...tooltip, trigger: "axis" },
      legend: { top: 0, right: 0, itemWidth: 14, itemHeight: 2, textStyle: { color: TXT, fontFamily: FONT, fontSize: 10 } },
      xAxis: { ...axis, type: "value", name: "redshift z", nameLocation: "middle", nameGap: 24, min: 0, max: 8 },
      yAxis: [
        { ...axis, type: "value", name: "Gly", min: 0 },
        { ...axis, type: "value", name: "Gyr", min: 0, max: 14, splitLine: { show: false } },
      ],
      series: [
        {
          name: "Comoving distance (Gly)",
          type: "line",
          showSymbol: false,
          data: data.D,
          lineStyle: { color: "#83E8FF", width: 2.4 },
          markLine: { symbol: "none", silent: true, label: { show: false }, lineStyle: { color: "rgba(255,255,255,0.6)", type: "dashed" }, data: [{ xAxis: +z.toFixed(3) }] },
        },
        { name: "Lookback time (Gyr)", type: "line", yAxisIndex: 1, showSymbol: false, data: data.T, lineStyle: { color: "#B79BFF", width: 2.2 } },
      ],
    }),
    [data, z]
  );
  return <EChart option={option} active={active} className="h-full w-full" />;
}

/* ---------- 06: 1-D Zel'dovich density-contrast evolution ---------- */
export function CollapseChart({ active, D }: { active: boolean; D: number }) {
  const option = useMemo<EOption>(() => {
    const over: [number, number][] = [];
    const mild: [number, number][] = [];
    const under: [number, number][] = [];
    const lin: [number, number][] = [];
    for (let d = 0; d <= 2.5; d += 0.02) {
      const x = +d.toFixed(2);
      if (1 - d > 0.02) over.push([x, +(1 / (1 - d) - 1).toFixed(3)]);
      if (1 - 0.5 * d > 0.02) mild.push([x, +(1 / (1 - 0.5 * d) - 1).toFixed(3)]);
      under.push([x, +(1 / (1 + d) - 1).toFixed(3)]);
      lin.push([x, -x]);
    }
    return {
      ...baseOption,
      grid: { left: 38, right: 10, top: 40, bottom: 34 },
      tooltip: { ...tooltip, trigger: "axis" },
      legend: { top: 0, left: 0, itemWidth: 12, itemHeight: 2, itemGap: 10, textStyle: { color: TXT, fontFamily: FONT, fontSize: 9 } },
      xAxis: { ...axis, type: "value", min: 0, max: 2.5, name: "growth D →", nameLocation: "middle", nameGap: 20 },
      yAxis: { ...axis, type: "value", min: -1.4, max: 4, name: "δ" },
      series: [
        {
          name: "Overdense",
          type: "line",
          showSymbol: false,
          data: over,
          clip: true,
          lineStyle: { color: "#FFD9A0", width: 2.2 },
          markLine: {
            symbol: "none",
            silent: true,
            label: { color: TXT, fontFamily: FONT, fontSize: 9, position: "insideEndTop" },
            lineStyle: { color: "rgba(255,255,255,0.35)", type: "dashed" },
            data: [{ yAxis: -1, name: "δ = −1 (empty floor)" }, { yAxis: 0, name: "mean" }, { xAxis: +D.toFixed(2), lineStyle: { color: "#83e8ff", type: "solid" }, name: "" }],
          },
        },
        { name: "Mildly overdense", type: "line", showSymbol: false, data: mild, clip: true, lineStyle: { color: "#83E8FF", width: 2 } },
        { name: "Underdense (void)", type: "line", showSymbol: false, data: under, lineStyle: { color: "#B79BFF", width: 2.6 } },
        { name: "Linear theory (void)", type: "line", showSymbol: false, data: lin, clip: true, lineStyle: { color: "#B79BFF", width: 1.2, type: "dotted", opacity: 0.7 } },
      ],
    };
  }, [D]);
  return <EChart option={option} active={active} className="h-full w-full" />;
}
