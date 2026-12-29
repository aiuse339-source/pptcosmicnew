/**
 * "Powers of ten" zoom-out. Four nested point layers (a spiral galaxy → the local galaxy
 * neighbourhood → a supercluster web → the large-scale web with its voids). A single log-scale
 * parameter t∈[0,1] sets the view radius from ~80,000 ly to ~60 billion ly; each layer is scaled
 * and cross-faded accordingly. Illustrative structure, not survey data.
 */
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { buildZField, evolve, makeModes, TIER_SCALE } from "@/lib/zeldovich";
import { clamp, gauss, mulberry32, smooth } from "@/lib/rng";
import { settings } from "@/state/store";
import { Cloud } from "./primitives";

export const LOG_START = 4.9;
export const LOG_END = 10.8;
/** Layer reference radii in light-years (log10) */
const LAYERS = [
  { name: "Milky Way", R: 5e4 },
  { name: "Local Group & neighbours", R: 1.5e7 },
  { name: "Supercluster web", R: 3e8 },
  { name: "Cosmic web & voids", R: 3e9 },
  { name: "Large-scale architecture", R: 4.6e10 },
];

function spiral(scale: number) {
  const r = mulberry32(5);
  const n = Math.round(6500 * scale);
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const size = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const bulge = i < n * 0.22;
    let x: number, y: number, z: number, rr: number;
    if (bulge) {
      rr = Math.abs(gauss(r)) * 0.11;
      const u = r() * 2 - 1;
      const t = r() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      x = rr * s * Math.cos(t);
      z = rr * s * Math.sin(t);
      y = rr * u * 0.8;
    } else {
      rr = Math.pow(r(), 0.65);
      const arm = i % 2;
      const th = 5.2 * rr + arm * Math.PI + gauss(r) * (0.2 + 0.25 * rr);
      x = Math.cos(th) * rr;
      z = Math.sin(th) * rr;
      y = gauss(r) * 0.018 * (1.1 - rr);
    }
    pos.set([x, y, z], i * 3);
    const k = clamp(rr / 0.9, 0, 1);
    const b = 0.5 + r() * 0.5;
    col.set([(1.0 - 0.45 * k) * b, (0.82 - 0.05 * k) * b, (0.55 + 0.45 * k) * b], i * 3);
    size[i] = bulge ? 1 + r() : 0.8 + r() * 1.4;
  }
  return { pos, col, size };
}

function neighbourhood(scale: number) {
  const r = mulberry32(12);
  const n = Math.round(1500 * scale);
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const size = new Float32Array(n);
  const groups = Array.from({ length: 9 }, () => ({ c: [gauss(r) * 0.45, gauss(r) * 0.3, gauss(r) * 0.45], s: 0.05 + r() * 0.14 }));
  for (let i = 0; i < n; i++) {
    const g = i < 8 ? { c: [0, 0, 0], s: 0.02 } : groups[Math.floor(r() * groups.length)];
    const f = i > n * 0.82;
    pos.set(f ? [gauss(r) * 0.8, gauss(r) * 0.5, gauss(r) * 0.8] : [g.c[0] + gauss(r) * g.s, g.c[1] + gauss(r) * g.s, g.c[2] + gauss(r) * g.s], i * 3);
    const b = 0.5 + r() * 0.5;
    col.set(i === 0 ? [0.5, 1, 1] : [0.85 * b, 0.9 * b, 1.0 * b], i * 3);
    size[i] = i === 0 ? 5 : 1 + r() * 1.6;
  }
  return { pos, col, size };
}

function web(seed: number, n: number, D: number, scale: number, spread: number) {
  const m = Math.max(8, Math.round(n * Math.cbrt(scale)));
  const z = buildZField(makeModes(18, seed, 0.5, 1.8, 0.95, 0.4), [m, m, m], [2.4, 2.4, 2.4], [0, 0, 0], seed + 1, 0.6);
  const { pos, rho } = evolve(z, D);
  const keep: number[] = [];
  for (let i = 0; i < z.count; i++) if (Math.hypot(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]) < spread) keep.push(i);
  const P = new Float32Array(keep.length * 3);
  const C = new Float32Array(keep.length * 3);
  const S = new Float32Array(keep.length);
  keep.forEach((i, k) => {
    P.set([pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], k * 3);
    const d = rho[i];
    const w = smooth(0.5, 2.4, d);
    const warm = smooth(3, 9, d);
    const br = 0.25 + 0.75 * smooth(0.3, 3, d);
    C.set([(0.35 + 0.5 * w + 0.15 * warm) * br + warm * 0.25, (0.55 + 0.38 * w) * br + warm * 0.12, 1.0 * br], k * 3);
    S[k] = clamp(0.6 + 0.4 * Math.log(1 + d), 0.5, 2.2);
  });
  return { pos: P, col: C, size: S };
}

export default function FinalZoom({ tRef }: { tRef: React.MutableRefObject<number> }) {
  const tier = settings.use((s) => s.tier);
  const sc = TIER_SCALE[tier];
  const data = useMemo(
    () => [spiral(sc), neighbourhood(sc), web(3, 14, 1.0, sc, 1.2), web(8, 20, 1.05, sc, 1.2), web(15, 24, 1.1, sc, 1.2)],
    [sc]
  );
  const groups = useRef<(THREE.Group | null)[]>([]);
  const ops = useMemo(() => LAYERS.map(() => ({ current: 0 })), []);
  const spin = useRef(0);
  useFrame((_, dt) => {
    const logV = LOG_START + (LOG_END - LOG_START) * clamp(tRef.current, 0, 1);
    const V = Math.pow(10, logV);
    spin.current += dt * 0.05;
    LAYERS.forEach((L, i) => {
      const g = groups.current[i];
      if (!g) return;
      const x = logV - Math.log10(L.R);
      const s = (4.6 * L.R) / V;
      g.scale.setScalar(s);
      g.rotation.y = spin.current * (i === 0 ? 1 : 0.5) + i;
      if (i === 0) g.rotation.x = 1.05;
      const fadeIn = smooth(-1.0, -0.15, x);
      const fadeOut = 1 - smooth(0.55 + (i === LAYERS.length - 1 ? 9 : 0), 1.45 + (i === LAYERS.length - 1 ? 9 : 0), x);
      ops[i].current = fadeIn * fadeOut * (i === 0 ? 1 : 0.9);
      g.visible = ops[i].current > 0.01;
    });
  });
  return (
    <>
      {data.map((d, i) => (
        <group key={i} ref={(n) => (groups.current[i] = n)}>
          <Cloud {...d} base={i === 0 ? 2.4 : i === 1 ? 2.4 : 2.0} fixed opacity={ops[i]} />
        </group>
      ))}
    </>
  );
}

export { LAYERS as ZOOM_LAYERS };
