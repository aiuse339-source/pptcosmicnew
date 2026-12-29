/**
 * First-person drift through the inside of a void: a handful of distant galaxies with faint
 * dark-matter halos, diffuse gas wisps and a haze of CMB photons. The layer in `focus`
 * is brought forward while the rest recede. Periodic in z so the journey never ends.
 */
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { clamp, damp, gauss, mulberry32 } from "@/lib/rng";
import { pointer } from "@/lib/pointer";
import { settings } from "@/state/store";
import { TIER_SCALE } from "@/lib/zeldovich";
import { Cloud } from "./primitives";

export type InteriorFocus = "all" | "galaxies" | "gas" | "dm" | "cmb";
const PERIOD = 300;

function layers(scale: number) {
  const r = mulberry32(77);
  const pt = (): [number, number, number] => [(r() - 0.5) * 220, (r() - 0.5) * 120, -r() * PERIOD];
  // galaxies
  const ng = 46;
  const G = { pos: new Float32Array(ng * 3), col: new Float32Array(ng * 3), size: new Float32Array(ng) };
  const H = { pos: new Float32Array(ng * 3), col: new Float32Array(ng * 3), size: new Float32Array(ng) };
  for (let i = 0; i < ng; i++) {
    const p = pt();
    G.pos.set(p, i * 3);
    H.pos.set(p, i * 3);
    const warm = r() < 0.4;
    G.col.set(warm ? [1.0, 0.84, 0.62] : [0.72, 0.85, 1.0], i * 3);
    G.size[i] = 3.5 + r() * 4.5;
    H.col.set([0.42, 0.28, 0.85], i * 3);
    H.size[i] = 26 + r() * 30;
  }
  // gas wisps
  const nw = Math.round(34 * Math.max(scale, 0.6));
  const W = { pos: new Float32Array(nw * 3), col: new Float32Array(nw * 3), size: new Float32Array(nw) };
  for (let i = 0; i < nw; i++) {
    W.pos.set(pt(), i * 3);
    const c = r() < 0.5 ? [0.1, 0.42, 0.55] : [0.2, 0.28, 0.6];
    W.col.set(c, i * 3);
    W.size[i] = 40 + r() * 70;
  }
  // gas filament strand (tiny dots along a wavy line)
  const ns = Math.round(420 * scale);
  const S = { pos: new Float32Array(ns * 3), col: new Float32Array(ns * 3), size: new Float32Array(ns) };
  for (let i = 0; i < ns; i++) {
    const t = r();
    const z = -t * PERIOD;
    S.pos.set([Math.sin(t * 9 + 1) * 45 + gauss(r) * 5, Math.cos(t * 7) * 18 + gauss(r) * 4, z], i * 3);
    S.col.set([0.25, 0.7, 0.8], i * 3);
    S.size[i] = 1 + r() * 1.5;
  }
  // CMB photons
  const nc = Math.round(700 * scale);
  const C = { pos: new Float32Array(nc * 3), col: new Float32Array(nc * 3), size: new Float32Array(nc) };
  for (let i = 0; i < nc; i++) {
    C.pos.set([(r() - 0.5) * 240, (r() - 0.5) * 140, -r() * PERIOD], i * 3);
    C.col.set([0.8, 0.9, 1.0], i * 3);
    C.size[i] = 0.7 + r();
  }
  return { G, H, W, S, C };
}

function Copy({ d, focus, op }: { d: ReturnType<typeof layers>; focus: InteriorFocus; op: React.MutableRefObject<Record<string, number>> }) {
  const refs = useMemo(
    () => ({
      g: { current: 1 },
      h: { current: 0.35 },
      w: { current: 0.5 },
      s: { current: 0.6 },
      c: { current: 0.7 },
    }),
    []
  );
  useFrame((_, dt) => {
    const want = (l: InteriorFocus, base: number) => (focus === "all" ? base : focus === l ? 1 : 0.1);
    op.current.g = damp(op.current.g ?? 1, want("galaxies", 1), 5, dt);
    op.current.h = damp(op.current.h ?? 0.3, focus === "dm" ? 1.1 : focus === "all" ? 0.35 : 0.05, 5, dt);
    op.current.w = damp(op.current.w ?? 0.5, focus === "gas" ? 1.2 : focus === "all" ? 0.45 : 0.07, 5, dt);
    op.current.s = damp(op.current.s ?? 0.5, want("gas", 0.6), 5, dt);
    op.current.c = damp(op.current.c ?? 0.6, want("cmb", 0.65), 5, dt);
    refs.g.current = op.current.g;
    refs.h.current = op.current.h * 0.9;
    refs.w.current = op.current.w * 0.8;
    refs.s.current = op.current.s;
    refs.c.current = op.current.c;
  });
  return (
    <>
      <Cloud {...d.H} base={1.6} scale={30} opacity={refs.h} />
      <Cloud {...d.W} base={1.6} scale={30} opacity={refs.w} />
      <Cloud {...d.S} base={1.8} scale={30} opacity={refs.s} />
      <Cloud {...d.C} base={1.4} scale={30} opacity={refs.c} />
      <Cloud {...d.G} base={3.4} scale={30} opacity={refs.g} />
    </>
  );
}

export default function VoidInterior({ focus }: { focus: InteriorFocus }) {
  const tier = settings.use((s) => s.tier);
  const d = useMemo(() => layers(TIER_SCALE[tier]), [tier]);
  const a = useRef<THREE.Group>(null);
  const b = useRef<THREE.Group>(null);
  const off = useRef(0);
  const op = useRef<Record<string, number>>({});
  const { camera } = useThree();
  const yaw = useRef({ x: 0, y: 0 });
  useEffect(() => {
    (camera as THREE.PerspectiveCamera).fov = 62;
    (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
    camera.position.set(0, 0, 0);
  }, [camera]);
  useFrame((_, dt) => {
    const reduced = settings.get().reducedMotion;
    off.current = (off.current + (reduced ? 0 : 5.5) * dt) % PERIOD;
    if (a.current) a.current.position.z = off.current;
    if (b.current) b.current.position.z = off.current - PERIOD;
    yaw.current.x = damp(yaw.current.x, pointer.nx, 2.5, dt);
    yaw.current.y = damp(yaw.current.y, pointer.ny, 2.5, dt);
    camera.rotation.set(clamp(yaw.current.y * 0.12, -0.2, 0.2), -yaw.current.x * 0.2, 0, "YXZ");
  });
  return (
    <>
      <group ref={a}>
        <Copy d={d} focus={focus} op={op} />
      </group>
      <group ref={b}>
        <Copy d={d} focus={focus} op={op} />
      </group>
    </>
  );
}
