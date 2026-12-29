import { useEffect, useMemo, useRef, useState } from "react";
import { animate } from "motion/react";
import { useCanvasLoop } from "@/lib/hooks";
import { buildZField, evolve, makeModes2D, TIER_SCALE } from "@/lib/zeldovich";
import { clamp, lerp, mulberry32, smooth } from "@/lib/rng";
import { aLCDM, growthEarlyNorm } from "@/lib/cosmo";
import { pointer } from "@/lib/pointer";
import { rt, settings } from "@/state/store";
import { cn } from "@/utils/cn";
import { Segmented, Slider, Tag, SourceNote } from "@/components/ui";

const wrap = (v: number) => v - Math.floor(v);

/* ======================================================================== */
/* 01 · Title that is made of stars and disintegrates into particles on scroll */
/* ======================================================================== */
export function ParticleTitle({ active }: { active: boolean }) {
  const tier = settings.use((s) => s.tier);
  const entered = settings.use((s) => s.entered);
  const born = useRef(0);
  useEffect(() => {
    if (entered) born.current = performance.now();
  }, [entered]);
  const st = useRef<{ w: number; h: number; hx: Float32Array; hy: Float32Array; sa: Float32Array; sb: Float32Array; n: number; fs: number; cx: number; cy: number } | null>(null);

  const build = (w: number, h: number) => {
    const fs = Math.min(w * 0.17, h * 0.245);
    const cx = w / 2;
    const cy = h * 0.4;
    const off = document.createElement("canvas");
    off.width = Math.round(w);
    off.height = Math.round(h);
    const o = off.getContext("2d", { willReadFrequently: true })!;
    o.font = `700 ${fs}px "Space Grotesk", "Inter", sans-serif`;
    o.textAlign = "center";
    o.textBaseline = "middle";
    o.fillStyle = "#fff";
    o.fillText("HOLES", cx, cy - fs * 0.47);
    o.fillText("IN SPACE", cx, cy + fs * 0.5);
    const img = o.getImageData(0, 0, off.width, off.height).data;
    const cap = Math.round(7500 * TIER_SCALE[tier]);
    let step = Math.max(3, Math.round(fs / 42));
    let xs: number[] = [];
    let ys: number[] = [];
    for (let tries = 0; tries < 4; tries++) {
      xs = [];
      ys = [];
      for (let y = 0; y < off.height; y += step)
        for (let x = 0; x < off.width; x += step) if (img[(y * off.width + x) * 4 + 3] > 140) (xs.push(x), ys.push(y));
      if (xs.length <= cap) break;
      step++;
    }
    const r = mulberry32(2);
    const n = xs.length;
    const sa = new Float32Array(n);
    const sb = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      sa[i] = r();
      sb[i] = r();
    }
    st.current = { w, h, hx: Float32Array.from(xs), hy: Float32Array.from(ys), sa, sb, n, fs, cx, cy };
  };

  const ref = useCanvasLoop(({ ctx, w, h, t }) => {
    if (!st.current || Math.abs(st.current.w - w) > 2 || Math.abs(st.current.h - h) > 2) build(w, h);
    const s = st.current!;
    const reduced = settings.get().reducedMotion;
    ctx.clearRect(0, 0, w, h);
    const dis = clamp(rt.p * 1.75, 0, 1);
    if (dis >= 1) return;
    const sinceBorn = (performance.now() - born.current) / 1000;
    const asmRaw = entered ? clamp(sinceBorn / 2.8, 0, 1) : 0;
    const asm = 1 - Math.pow(1 - asmRaw, 3);
    const solid = (1 - smooth(0, 0.05, dis)) * smooth(0.6, 1, asm);

    if (solid > 0.01) {
      ctx.save();
      ctx.globalAlpha = solid;
      ctx.font = `700 ${s.fs}px "Space Grotesk", "Inter", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const g = ctx.createLinearGradient(s.cx - s.fs * 2, 0, s.cx + s.fs * 2, 0);
      g.addColorStop(0, "#f5f7ff");
      g.addColorStop(0.55, "#bfeeff");
      g.addColorStop(1, "#c7b2ff");
      ctx.fillStyle = g;
      ctx.shadowColor = "rgba(131,232,255,0.35)";
      ctx.shadowBlur = 40;
      ctx.fillText("HOLES", s.cx, s.cy - s.fs * 0.47);
      ctx.fillText("IN SPACE", s.cx, s.cy + s.fs * 0.5);
      ctx.restore();
    }
    if (reduced) return;
    const f = Math.max(1 - asm, Math.pow(dis, 1.35));
    if (f < 0.004) return;
    const fade = (1 - smooth(0.55, 1, dis)) * (0.35 + 0.65 * asm) * smooth(0, 0.05, f);
    ctx.globalCompositeOperation = "lighter";
    const reach = 0.35 + w / 1400;
    for (let i = 0; i < s.n; i++) {
      const a = s.sa[i] * Math.PI * 2;
      const d = (60 + s.sb[i] * 460) * reach * f;
      const wob = Math.sin(t * 0.9 + s.sa[i] * 31) * f * 10;
      const x = s.hx[i] + (Math.cos(a) * 0.7 + 0.55) * d + wob;
      const y = s.hy[i] + (Math.sin(a) * 0.7 - 0.35) * d + wob * 0.6;
      const k = (s.hx[i] - (s.cx - s.fs * 2)) / (s.fs * 4);
      ctx.fillStyle = `rgba(${Math.round(lerp(245, 199, k))},${Math.round(lerp(247, 178, k))},255,${fade * (0.45 + s.sb[i] * 0.55)})`;
      const sz = 1.2 + s.sb[i] * 1.6;
      ctx.fillRect(x, y, sz, sz);
    }
    ctx.globalCompositeOperation = "source-over";
  }, active);
  return <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />;
}

/* ======================================================================== */
/* 02 · Uniform universe vs. cosmic web (drag divider)                        */
/* ======================================================================== */
export function UniformVsWeb({ active }: { active: boolean }) {
  const tier = settings.use((s) => s.tier);
  const data = useMemo(() => {
    const m = Math.max(28, Math.round(64 * Math.sqrt(TIER_SCALE[tier] * 1.4 > 1 ? 1 : TIER_SCALE[tier] * 1.4)));
    const z = buildZField(makeModes2D(14, 5, 5, 1.0), [m, m, 1], [1, 1, 0], [0.5, 0.5, 0], 3, 0.9);
    const { pos, rho } = evolve(z, 1.05);
    const n = z.count;
    const web = new Float32Array(n * 2);
    const cls = new Uint8Array(n);
    const uni = new Float32Array(n * 2);
    const r = mulberry32(99);
    for (let i = 0; i < n; i++) {
      web[i * 2] = wrap(pos[i * 3]);
      web[i * 2 + 1] = wrap(pos[i * 3 + 1]);
      uni[i * 2] = r();
      uni[i * 2 + 1] = r();
      cls[i] = rho[i] < 0.75 ? 0 : rho[i] < 2 ? 1 : 2;
    }
    return { n, web, uni, cls };
  }, [tier]);
  const split = useRef(0.5);
  const dragging = useRef(false);
  const entry = useRef(0);
  const [hint, setHint] = useState(true);
  useEffect(() => {
    if (!active) {
      entry.current = settings.get().reducedMotion ? 1 : 0;
      return;
    }
    if (settings.get().reducedMotion) {
      entry.current = 1;
      return;
    }
    const c = animate(0, 1, { duration: 3.4, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => (entry.current = v) });
    return () => c.stop();
  }, [active]);

  const ref = useCanvasLoop(({ ctx, w, h }) => {
    ctx.clearRect(0, 0, w, h);
    const S = Math.min(w, h) * 0.96;
    const Z = lerp(0.14, 1, entry.current);
    const unit = S * Z;
    const sx = w * split.current;
    const halfX = w / 2 / unit + 1;
    const halfY = h / 2 / unit + 1;
    const copies = Math.ceil(halfX) * 2 * Math.ceil(halfY) * 2;
    const stride = Math.max(1, Math.ceil((copies * data.n) / 16000));
    const x0 = Math.floor(-halfX);
    const y0 = Math.floor(-halfY);
    const draw = (web: boolean) => {
      const arr = web ? data.web : data.uni;
      for (let ty = y0; ty <= -y0; ty++)
        for (let tx = x0; tx <= -x0; tx++) {
          for (let i = (tx * 7 + ty * 3 + 100) % stride; i < data.n; i += stride) {
            const px = w / 2 + (arr[i * 2] - 0.5 + tx) * unit;
            const py = h / 2 + (arr[i * 2 + 1] - 0.5 + ty) * unit;
            if (px < -2 || px > w + 2 || py < -2 || py > h + 2) continue;
            if (web) {
              const c = data.cls[i];
              ctx.fillStyle = c === 0 ? "rgba(70,100,220,0.45)" : c === 1 ? "rgba(131,232,255,0.8)" : "rgba(255,236,200,0.95)";
              const sz = c === 2 ? 2.2 : 1.5;
              ctx.fillRect(px, py, sz, sz);
            } else {
              ctx.fillStyle = "rgba(150,165,205,0.6)";
              ctx.fillRect(px, py, 1.6, 1.6);
            }
          }
        }
    };
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, sx, h);
    ctx.clip();
    draw(false);
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.rect(sx, 0, w - sx, h);
    ctx.clip();
    draw(true);
    ctx.restore();
    // divider
    ctx.strokeStyle = "rgba(245,247,255,0.8)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx, h);
    ctx.stroke();
    ctx.fillStyle = "rgba(3,4,10,0.9)";
    ctx.strokeStyle = "#83e8ff";
    ctx.beginPath();
    ctx.arc(sx, h / 2, 15, 0, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#83e8ff";
    ctx.beginPath();
    ctx.moveTo(sx - 7, h / 2);
    ctx.lineTo(sx - 3, h / 2 - 4);
    ctx.lineTo(sx - 3, h / 2 + 4);
    ctx.moveTo(sx + 7, h / 2);
    ctx.lineTo(sx + 3, h / 2 - 4);
    ctx.lineTo(sx + 3, h / 2 + 4);
    ctx.fill();
  }, active);

  const setFrom = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    split.current = clamp((e.clientX - r.left) / r.width, 0.04, 0.96);
  };
  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border hairline bg-void/40" data-liquid="strong">
      <canvas
        ref={ref}
        tabIndex={0}
        aria-label="Comparison slider: uniform universe on the left, simulated cosmic web on the right. Use left and right arrow keys."
        className="h-full w-full cursor-ew-resize touch-pan-y outline-none"
        onPointerDown={(e) => {
          dragging.current = true;
          setHint(false);
          (e.currentTarget as HTMLCanvasElement).setPointerCapture(e.pointerId);
          setFrom(e);
        }}
        onPointerMove={(e) => dragging.current && setFrom(e)}
        onPointerUp={() => (dragging.current = false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") split.current = clamp(split.current - 0.05, 0.04, 0.96);
          if (e.key === "ArrowRight") split.current = clamp(split.current + 0.05, 0.04, 0.96);
        }}
      />
      <div className="pointer-events-none absolute left-4 top-4 max-w-[42%]">
        <Tag kind="illustrative">Naïve expectation</Tag>
        <div className="mt-2 text-[12px] leading-snug text-ink/70">Matter spread evenly at random.</div>
      </div>
      <div className="pointer-events-none absolute right-4 top-4 max-w-[42%] text-right">
        <Tag kind="model">Simulated cosmic web</Tag>
        <div className="mt-2 text-[12px] leading-snug text-ink/70">Clusters, filaments, and empty voids.</div>
      </div>
      {hint && <div className="pointer-events-none absolute bottom-10 left-1/2 -translate-x-1/2 rounded-full border border-cyan/30 bg-void/70 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-cyan">← drag the divider →</div>}
      <SourceNote className="absolute bottom-2 left-4 right-4">Illustrative Zel'dovich-approximation model (Zel'dovich 1970), not survey data.</SourceNote>
    </div>
  );
}

/* ======================================================================== */
/* 06 · Visible galaxies vs dark matter, gravitational links, "DM lens"       */
/* ======================================================================== */
export function DarkMatterView({ active }: { active: boolean }) {
  const tier = settings.use((s) => s.tier);
  const [layers, setLayers] = useState({ galaxies: true, dark: false, links: false });
  const L = useRef(layers);
  L.current = layers;
  const ptr = useRef({ x: -999, y: -999 });
  const data = useMemo(() => {
    const m = Math.max(40, Math.round(80 * Math.sqrt(Math.min(1, TIER_SCALE[tier] * 1.6))));
    const z = buildZField(makeModes2D(13, 9, 5, 1.0), [m, m, 1], [1, 1, 0], [0.5, 0.5, 0], 6, 0.9);
    const { pos, rho } = evolve(z, 1.0);
    const n = z.count;
    const xy = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      xy[i * 2] = wrap(pos[i * 3]);
      xy[i * 2 + 1] = wrap(pos[i * 3 + 1]);
    }
    const sorted = Array.from(rho).sort((a, b) => b - a);
    const thr = sorted[Math.floor(n * 0.085)];
    const gal: number[] = [];
    for (let i = 0; i < n; i++) if (rho[i] >= thr) gal.push(i);
    const links: [number, number][] = [];
    for (let a = 0; a < gal.length; a++)
      for (let b = a + 1; b < gal.length; b++) {
        const dx = xy[gal[a] * 2] - xy[gal[b] * 2];
        const dy = xy[gal[a] * 2 + 1] - xy[gal[b] * 2 + 1];
        if (dx * dx + dy * dy < 0.045 * 0.045) links.push([gal[a], gal[b]]);
      }
    // labels: densest galaxy = cluster; emptiest coarse cell = void
    let best = gal[0];
    gal.forEach((g) => (rho[g] > rho[best] ? (best = g) : 0));
    const G = 14;
    const grid = new Float32Array(G * G);
    for (let i = 0; i < n; i++) grid[Math.floor(xy[i * 2 + 1] * G) * G + Math.floor(xy[i * 2] * G)]++;
    let vc = 0;
    let vmin = 1e9;
    for (let cy = 0; cy < G; cy++)
      for (let cx = 0; cx < G; cx++) {
        let s = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s += grid[((cy + dy + G) % G) * G + ((cx + dx + G) % G)];
        if (s < vmin) {
          vmin = s;
          vc = cy * G + cx;
        }
      }
    const lk = links[Math.floor(links.length * 0.41)] ?? links[0];
    return {
      n,
      xy,
      rho,
      gal,
      links,
      cluster: [xy[best * 2], xy[best * 2 + 1]] as [number, number],
      voidPt: [((vc % G) + 0.5) / G, (Math.floor(vc / G) + 0.5) / G] as [number, number],
      fil: lk ? ([(xy[lk[0] * 2] + xy[lk[1] * 2]) / 2, (xy[lk[0] * 2 + 1] + xy[lk[1] * 2 + 1]) / 2] as [number, number]) : ([0.5, 0.5] as [number, number]),
    };
  }, [tier]);

  const ref = useCanvasLoop(({ ctx, w, h }) => {
    ctx.clearRect(0, 0, w, h);
    const S = Math.min(w, h) * 0.97;
    const ox = (w - S) / 2;
    const oy = (h - S) / 2;
    const l = L.current;
    ctx.globalCompositeOperation = "lighter";
    const R = S * 0.2;
    for (let i = 0; i < data.n; i++) {
      const x = ox + data.xy[i * 2] * S;
      const y = oy + data.xy[i * 2 + 1] * S;
      let a = 0;
      if (l.dark) a = 0.42;
      else {
        const dx = x - ptr.current.x;
        const dy = y - ptr.current.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < R * R) a = 0.6 * Math.pow(1 - Math.sqrt(d2) / R, 1.5);
      }
      if (a <= 0.01) continue;
      ctx.fillStyle = `rgba(140,98,245,${a})`;
      ctx.fillRect(x - 1, y - 1, 2.6, 2.6);
    }
    if (l.links) {
      ctx.strokeStyle = "rgba(131,232,255,0.22)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const [a, b] of data.links) {
        ctx.moveTo(ox + data.xy[a * 2] * S, oy + data.xy[a * 2 + 1] * S);
        ctx.lineTo(ox + data.xy[b * 2] * S, oy + data.xy[b * 2 + 1] * S);
      }
      ctx.stroke();
    }
    if (l.galaxies) {
      for (const g of data.gal) {
        const x = ox + data.xy[g * 2] * S;
        const y = oy + data.xy[g * 2 + 1] * S;
        const r = clamp(1 + Math.log(data.rho[g]) * 0.5, 1, 3.4);
        ctx.fillStyle = "rgba(255,238,205,0.95)";
        ctx.fillRect(x - r / 2, y - r / 2, r, r);
        if (r > 2) {
          ctx.fillStyle = "rgba(255,210,150,0.12)";
          ctx.beginPath();
          ctx.arc(x, y, r * 3.2, 0, 7);
          ctx.fill();
        }
      }
    }
    ctx.globalCompositeOperation = "source-over";
    // flashlight ring
    if (!l.dark && ptr.current.x > -500) {
      ctx.strokeStyle = "rgba(179,155,255,0.35)";
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      ctx.arc(ptr.current.x, ptr.current.y, R, 0, 7);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    const lab = (p: [number, number], text: string, dx: number, dy: number, col: string) => {
      const x = ox + p[0] * S;
      const y = oy + p[1] * S;
      if (x > ox + S * 0.62) dx = -Math.abs(dx);
      else if (x < ox + S * 0.3) dx = Math.abs(dx);
      if (y > oy + S * 0.78) dy = -Math.abs(dy);
      else if (y < oy + S * 0.2) dy = Math.abs(dy);
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, 3.5, 0, 7);
      ctx.moveTo(x + Math.sign(dx) * 3.5, y + Math.sign(dy) * 3.5);
      ctx.lineTo(x + dx, y + dy);
      ctx.lineTo(x + dx + (dx > 0 ? 18 : -18), y + dy);
      ctx.stroke();
      ctx.font = "10px 'IBM Plex Mono', monospace";
      ctx.textAlign = dx > 0 ? "left" : "right";
      ctx.fillText(text.toUpperCase(), x + dx + (dx > 0 ? 22 : -22), y + dy + 3.5);
    };
    if (l.galaxies) lab(data.cluster, "Galaxy cluster · visible", 36, -30, "#ffe2b0");
    if (l.dark) lab([data.cluster[0] + 0.01, data.cluster[1] + 0.01], "Dark-matter halo · unseen", 38, 34, "#b79bff");
    if (l.links) lab(data.fil, "Filament", -36, -26, "#83e8ff");
    lab(data.voidPt, "Void · under-dense", 0 > 1 ? 1 : -34, 30, "rgba(245,247,255,0.8)");
  }, active);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border hairline bg-void/40" data-liquid="strong">
      <canvas
        ref={ref}
        className="h-full w-full cursor-crosshair touch-pan-y"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          ptr.current = { x: e.clientX - r.left, y: e.clientY - r.top };
        }}
        onPointerLeave={() => (ptr.current = { x: -999, y: -999 })}
      />
      <div className="absolute left-3 top-3 flex flex-wrap gap-2">
        {(
          [
            ["galaxies", "Visible galaxies", "#ffe2b0"],
            ["dark", "Dark matter", "#b79bff"],
            ["links", "Gravitational links", "#83e8ff"],
          ] as const
        ).map(([k, label, c]) => (
          <button
            key={k}
            aria-pressed={layers[k]}
            onClick={() => setLayers((s) => ({ ...s, [k]: !s[k] }))}
            className={cn("flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-all", layers[k] ? "border-white/40 bg-white/10 text-ink" : "border-white/10 bg-void/60 text-ink/45 hover:text-ink/80")}
          >
            <span className="h-2 w-2 rounded-full" style={{ background: layers[k] ? c : "transparent", boxShadow: layers[k] ? `0 0 8px ${c}` : "none", border: `1px solid ${c}` }} />
            {label}
          </button>
        ))}
      </div>
      <div className="pointer-events-none absolute bottom-12 left-3 rounded-full border border-nebula/50 bg-void/70 px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#cdb8ff]">{layers.dark ? "Showing the full dark-matter field" : "Move your cursor: a 'lens' reveals dark matter"}</div>
      <SourceNote className="absolute bottom-2 left-3 right-3">Illustrative 2-D simulation: galaxies placed in the densest ≈8.5% of matter. Dark matter ≈ 84% of all matter (Planck 2018).</SourceNote>
    </div>
  );
}

/* ======================================================================== */
/* 07 · Expansion of space: voids dilate, clusters stay bound                 */
/* ======================================================================== */
export function ExpansionView({ active, tGyr }: { active: boolean; tGyr: number }) {
  const tRef = useRef(tGyr);
  tRef.current = tGyr;
  const [meters, setMeters] = useState({ v: 1, c: 1, a: 1 });
  const data = useMemo(() => {
    const m = 62;
    const z = buildZField(makeModes2D(11, 4, 4, 1.0), [m, m, 1], [1, 1, 0], [0.5, 0.5, 0], 2, 0.9);
    const rho = evolve(z, 1.0).rho;
    // coarse density to find the emptiest / densest places (in Lagrangian space)
    const G = 10;
    const grid = new Float32Array(G * G);
    const cnt = new Float32Array(G * G);
    for (let i = 0; i < z.count; i++) {
      const gi = Math.floor(wrap(z.q[i * 3 + 1]) * G) * G + Math.floor(wrap(z.q[i * 3]) * G);
      grid[gi] += rho[i];
      cnt[gi]++;
    }
    let vi = 0;
    let ci = 0;
    for (let i = 0; i < G * G; i++) {
      grid[i] /= Math.max(cnt[i], 1);
      if (grid[i] < grid[vi]) vi = i;
      if (grid[i] > grid[ci]) ci = i;
    }
    const centre = (gi: number): [number, number] => [((gi % G) + 0.5) / G, (Math.floor(gi / G) + 0.5) / G];
    const pick = (c: [number, number]) => {
      const idx: number[] = [];
      for (let i = 0; i < z.count; i++) {
        const dx = z.q[i * 3] - c[0];
        const dy = z.q[i * 3 + 1] - c[1];
        if (dx * dx + dy * dy < 0.07 * 0.07) idx.push(i);
      }
      return idx;
    };
    return { z, rho, vset: pick(centre(vi)), cset: pick(centre(ci)) };
  }, []);

  const meanRadius = (set: number[], D: number) => {
    let cx = 0;
    let cy = 0;
    for (const i of set) {
      cx += data.z.q[i * 3] + D * data.z.psi[i * 3];
      cy += data.z.q[i * 3 + 1] + D * data.z.psi[i * 3 + 1];
    }
    cx /= set.length;
    cy /= set.length;
    let s = 0;
    for (const i of set) s += Math.hypot(data.z.q[i * 3] + D * data.z.psi[i * 3] - cx, data.z.q[i * 3 + 1] + D * data.z.psi[i * 3 + 1] - cy);
    return s / set.length;
  };
  const r0 = useMemo(() => ({ v: meanRadius(data.vset, 0), c: meanRadius(data.cset, 0) }), [data]);
  const lastMeter = useRef(0);

  const ref = useCanvasLoop(({ ctx, w, h, t }) => {
    const tg = tRef.current;
    const a = aLCDM(tg);
    const D = 1.05 * clamp(growthEarlyNorm(a) / growthEarlyNorm(1), 0, 2);
    ctx.clearRect(0, 0, w, h);
    const S = Math.min(w, h) * 0.4;
    const px = (q: number, off: number) => off + (q - 0.5) * 2 * S * a;
    // comoving grid stretches with a
    ctx.strokeStyle = "rgba(131,232,255,0.07)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let g = -6; g <= 6; g++) {
      const gx = w / 2 + g * 0.12 * 2 * S * a;
      const gy = h / 2 + g * 0.12 * 2 * S * a;
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
    }
    ctx.stroke();
    // box edge
    ctx.strokeStyle = "rgba(131,232,255,0.3)";
    ctx.strokeRect(px(0, w / 2), px(0, h / 2), 2 * S * a, 2 * S * a);
    const z = data.z;
    for (let i = 0; i < z.count; i++) {
      const x = px(z.q[i * 3] + D * z.psi[i * 3], w / 2);
      const y = px(z.q[i * 3 + 1] + D * z.psi[i * 3 + 1], h / 2);
      if (x < 0 || x > w || y < 0 || y > h) continue;
      const d = data.rho[i];
      ctx.fillStyle = d < 0.75 ? "rgba(90,110,230,0.5)" : d < 2 ? "rgba(131,232,255,0.75)" : "rgba(255,226,176,0.95)";
      ctx.fillRect(x, y, d > 2 ? 2.2 : 1.5, d > 2 ? 2.2 : 1.5);
    }
    // tracked regions
    const ring = (set: number[], col: string, key: "v" | "c") => {
      let cx = 0;
      let cy = 0;
      for (const i of set) {
        cx += px(z.q[i * 3] + D * z.psi[i * 3], w / 2);
        cy += px(z.q[i * 3 + 1] + D * z.psi[i * 3 + 1], h / 2);
      }
      cx /= set.length;
      cy /= set.length;
      const rad = meanRadius(set, D) * 2 * S * a * 1.6;
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(rad, 4), 0, 7);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = col;
      ctx.font = "10px 'IBM Plex Mono', monospace";
      ctx.fillText(key === "v" ? "VOID REGION" : "CLUSTER REGION", cx + Math.max(rad, 4) + 6, cy + 3);
    };
    ring(data.vset, "#b79bff", "v");
    ring(data.cset, "#ffd9a0", "c");
    if (t - lastMeter.current > 0.12) {
      lastMeter.current = t;
      setMeters({ v: meanRadius(data.vset, D) / r0.v, c: meanRadius(data.cset, D) / r0.c, a });
    }
  }, active);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border hairline bg-void/40" data-liquid="strong">
      <canvas ref={ref} className="h-full w-full" />
      <div className="absolute left-3 top-3 flex flex-col gap-1.5 rounded-xl border hairline bg-void/70 px-3.5 py-2.5 font-mono text-[10.5px]">
        <div className="text-ink/50">
          t = <span className="text-ink">{tGyr.toFixed(1)} Gyr</span> · a = <span className="text-ink">{meters.a.toFixed(2)}</span>
        </div>
        <div style={{ color: "#c9b4ff" }}>void region: ×{meters.v.toFixed(2)} comoving size</div>
        <div style={{ color: "#ffd9a0" }}>cluster region: ×{meters.c.toFixed(2)} comoving size</div>
      </div>
      <div className="absolute right-3 top-3"><Tag kind="model">Toy model · ΛCDM a(t)</Tag></div>
      <SourceNote className="absolute bottom-2 left-3 right-3">Zel'dovich growth + ΛCDM expansion (Planck 2018 parameters). Illustrative: tracked regions are re-measured every frame, not data.</SourceNote>
    </div>
  );
}

/* ======================================================================== */
/* 09 · Illustrative CMB patch with a Cold Spot (Mexican-hat profile)         */
/* ======================================================================== */
export function CMBPatch({ active }: { active: boolean }) {
  const [frac, setFrac] = useState(0.15);
  const [sub, setSub] = useState(false);
  const ref = useRef<HTMLCanvasElement>(null);
  const N = 180;
  const field = useMemo(() => {
    const r = mulberry32(31);
    const waves = Array.from({ length: 90 }, () => {
      const k = 8 + Math.pow(r(), 1.7) * 60;
      const a = r() * Math.PI * 2;
      return { kx: Math.cos(a) * k, ky: Math.sin(a) * k, ph: r() * 6.283, amp: Math.pow(k / 8, -0.65) };
    });
    const base = new Float32Array(N * N);
    const spot = new Float32Array(N * N);
    let ss = 0;
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        let v = 0;
        for (const w of waves) v += w.amp * Math.cos(w.kx * (x / N) + w.ky * (y / N) + w.ph);
        base[y * N + x] = v;
        ss += v * v;
        const rx = (x / N - 0.5) / 0.115;
        const ry = (y / N - 0.5) / 0.115;
        const rr = rx * rx + ry * ry;
        spot[y * N + x] = -(1 - rr / 2) * Math.exp(-rr / 2) * 2.2;
      }
    const sd = Math.sqrt(ss / (N * N));
    for (let i = 0; i < base.length; i++) base[i] /= sd;
    return { base, spot };
  }, []);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    cv.width = N;
    cv.height = N;
    const ctx = cv.getContext("2d")!;
    const img = ctx.createImageData(N, N);
    const amp = sub ? 1 - frac : 1;
    for (let i = 0; i < N * N; i++) {
      const v = clamp((field.base[i] + field.spot[i] * 1.55 * amp) / 3.4, -1, 1);
      let r: number, g: number, b: number;
      if (v < 0) {
        const k = -v;
        r = lerp(236, 22, Math.pow(k, 0.8));
        g = lerp(232, 40, Math.pow(k, 0.8));
        b = lerp(250, 118, Math.pow(k, 0.7));
      } else {
        r = lerp(236, 255, v);
        g = lerp(232, 160, v);
        b = lerp(250, 110, v);
      }
      img.data[i * 4] = r;
      img.data[i * 4 + 1] = g;
      img.data[i * 4 + 2] = b;
      img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }, [frac, sub, field, active]);
  return (
    <div className="flex h-full w-full flex-col gap-3">
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-2xl border hairline" data-liquid="strong">
        <canvas ref={ref} className="h-full w-full object-cover" style={{ imageRendering: "auto" }} aria-label="Illustrative cosmic microwave background patch with a cold spot" />
        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
          <circle cx="50" cy="50" r="11.5" fill="none" stroke="#83e8ff" strokeWidth="0.35" strokeDasharray="1.6 1.4" />
          <line x1="50" y1="50" x2="61.5" y2="50" stroke="#83e8ff" strokeWidth="0.25" />
          <text x="62.5" y="49.6" fill="#83e8ff" fontSize="2.6" fontFamily="IBM Plex Mono">≈5° radius</text>
        </svg>
        <div className="absolute left-3 top-3"><Tag kind="illustrative">Illustrative map · not Planck data</Tag></div>
        <div className="absolute bottom-3 left-3 flex gap-3 font-mono text-[9.5px] text-ink/70">
          <span className="flex items-center gap-1.5"><i className="h-2 w-5 rounded-sm" style={{ background: "linear-gradient(90deg,#162876,#ece8fa,#ffa06e)" }} /> colder → hotter</span>
        </div>
      </div>
      <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-[1fr_auto]">
        <Slider
          label="Share of the decrement from supervoid ISW (what-if)"
          value={frac}
          min={0}
          max={1}
          step={0.01}
          onChange={setFrac}
          display={`${Math.round(frac * 100)}%`}
          color="#7fa8ff"
        />
        <Segmented value={sub ? "res" : "obs"} onChange={(v) => setSub(v === "res")} options={[{ value: "obs", label: "As observed" }, { value: "res", label: "Minus ISW" }]} />
      </div>
      <SourceNote>Standard-ΛCDM ISW from the proposed supervoid is estimated to explain only ≈10–20% of the temperature depression (Kovács et al. 2022; Szapudi et al. 2015). The slider is exploratory.</SourceNote>
    </div>
  );
}

/* ======================================================================== */
/* 12 · A galaxy's look depends on its environment                            */
/* ======================================================================== */
export function GalaxyEnvironment({ active }: { active: boolean }) {
  const tier = settings.use((s) => s.tier);
  const [env, setEnv] = useState(0.0);
  const target = useRef(0);
  target.current = env;
  const cur = useRef(0);
  const stars = useMemo(() => {
    const r = mulberry32(14);
    const n = Math.round(3200 * Math.max(0.35, TIER_SCALE[tier]));
    return Array.from({ length: n }, (_, i) => ({ u: r(), arm: i % 2, rnd: r() * Math.PI * 2, j: (r() - 0.5), c: r(), e: r() }));
  }, [tier]);
  const neigh = useMemo(() => {
    const r = mulberry32(55);
    return Array.from({ length: 70 }, () => ({ a: r() * 6.283, d: 1.25 + r() * 1.9, s: 1 + r() * 1.6 }));
  }, []);
  const [label, setLabel] = useState(0);
  const lastSet = useRef(0);
  const ref = useCanvasLoop(({ ctx, w, h, dt, t }) => {
    cur.current += (target.current - cur.current) * (1 - Math.exp(-dt * 4));
    const e = cur.current;
    if (Math.abs(e - lastSet.current) > 0.01) {
      lastSet.current = e;
      setLabel(e);
    }
    ctx.clearRect(0, 0, w, h);
    const R = Math.min(w, h) * 0.22;
    const cx = w / 2;
    const cy = h / 2;
    // neighbours
    const nn = Math.round(2 + e * 60);
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < nn; i++) {
      const n = neigh[i];
      const x = cx + Math.cos(n.a + t * 0.03) * n.d * R * (1 - 0.35 * e);
      const y = cy + Math.sin(n.a + t * 0.03) * n.d * R * 0.78 * (1 - 0.35 * e);
      ctx.fillStyle = e > 0.55 ? "rgba(255,170,120,0.8)" : "rgba(160,200,255,0.75)";
      ctx.beginPath();
      ctx.arc(x, y, n.s, 0, 7);
      ctx.fill();
    }
    // galaxy
    const spiral = Math.pow(1 - e, 0.9);
    const squash = lerp(0.5, 0.92, e);
    const tilt = -0.5;
    const ct = Math.cos(tilt);
    const stl = Math.sin(tilt);
    for (const s of stars) {
      const rr = Math.pow(s.u, lerp(0.62, 1.7, e));
      const bulge = s.e < lerp(0.18, 0.7, e);
      const rad = bulge ? rr * 0.45 : rr;
      const wind = 5.4 * rr + s.arm * Math.PI;
      const ang = lerp(s.rnd, wind + s.j * (0.5 + rr), bulge ? spiral * 0.3 : spiral) + t * 0.12 / (0.3 + rr);
      let x = Math.cos(ang) * rad * R;
      let y = Math.sin(ang) * rad * R * squash;
      const xr = x * ct - y * stl;
      const yr = x * stl + y * ct;
      x = cx + xr;
      y = cy + yr;
      const young = (1 - e) * (bulge ? 0.25 : 0.85) * (0.4 + 0.6 * s.c);
      const rC = lerp(255, 130, young);
      const gC = lerp(170 + 40 * (1 - e), 190, young);
      const bC = lerp(120, 255, young);
      ctx.fillStyle = `rgba(${rC | 0},${gC | 0},${bC | 0},${0.55 + 0.35 * (1 - rr)})`;
      const sz = bulge ? 1.6 : 1.3;
      ctx.fillRect(x, y, sz, sz);
    }
    // star-forming knots
    for (let k = 0; k < 14 * (1 - e) * (1 - e); k++) {
      const a = k * 2.4 + t * 0.1;
      const rr = 0.35 + ((k * 0.137) % 0.6);
      const x = cx + (Math.cos(a) * rr * R * 0.98) * ct - Math.sin(a) * rr * R * squash * stl;
      const y = cy + (Math.cos(a) * rr * R * 0.98) * stl + Math.sin(a) * rr * R * squash * ct;
      ctx.fillStyle = "rgba(170,220,255,0.35)";
      ctx.beginPath();
      ctx.arc(x, y, 5 + (k % 3), 0, 7);
      ctx.fill();
    }
    // core
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.35);
    g.addColorStop(0, `rgba(255,${lerp(230, 190, e) | 0},${lerp(180, 140, e) | 0},0.55)`);
    g.addColorStop(1, "rgba(255,200,140,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.35, 0, 7);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
  }, active);

  const rows = [
    ["Typical colour", label < 0.33 ? "Blue (young stars)" : label < 0.66 ? "Green valley" : "Red (old stars)"],
    ["Star formation", label < 0.33 ? "Ongoing, comparatively high" : label < 0.66 ? "Slowing" : "Largely quenched"],
    ["Cold gas", label < 0.33 ? "Gas-rich" : label < 0.66 ? "Being depleted" : "Stripped / heated"],
    ["Morphology", label < 0.33 ? "Disc / irregular" : label < 0.66 ? "Mixed" : "Elliptical / lenticular"],
    ["Close neighbours", label < 0.33 ? "Few" : label < 0.66 ? "Several" : "Hundreds–thousands"],
  ];
  return (
    <div className="grid h-full w-full gap-3 lg:grid-cols-[1.35fr_1fr]">
      <div className="relative min-h-[260px] overflow-hidden rounded-2xl border hairline bg-void/40" data-liquid="strong">
        <canvas ref={ref} className="h-full w-full" />
        <div className="absolute left-3 top-3"><Tag kind="illustrative">Schematic</Tag></div>
        <div className="absolute bottom-3 left-4 right-4">
          <Slider label="Environment" value={env} min={0} max={1} step={0.005} onChange={setEnv} display={env < 0.2 ? "void" : env < 0.5 ? "field" : env < 0.8 ? "group" : "cluster core"} color="#8FF0D0" />
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <div className="glass divide-y divide-white/5 p-1">
          {rows.map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-4 px-4 py-2.5">
              <span className="mono-label !text-ink/45">{k}</span>
              <span className="text-right text-[13px] text-ink">{v}</span>
            </div>
          ))}
        </div>
        <SourceNote>Trends are statistical: Dressler 1980 (morphology–density); Rojas et al. 2004/2005, Kreckel et al. 2012 (void galaxies are bluer, more gas-rich, more actively star-forming at fixed mass). Individual galaxies vary.</SourceNote>
      </div>
    </div>
  );
}

// cursor-driven tilt helper used by sections (kept here to share tier-agnostic maths)
export const tiltFromPointer = () => ({ rx: pointer.ny * 6, ry: pointer.nx * 8 });
