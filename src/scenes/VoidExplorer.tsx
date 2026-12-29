/**
 * Scale-faithful void exhibits.
 *  – "bootes": a ~330-million-ly spherical hole in a clumpy galaxy field (1 unit = 10 Mly), with the
 *    ~60 galaxies found inside it drawn as gold points and the Milky Way ~700 Mly away.
 *  – "eridanus": Earth at the origin, the *proposed* supervoid (z≈0.22) on the line of sight to the
 *    CMB Cold Spot patch on a schematic (not-to-scale) last-scattering shell.
 * Click the void: spring-driven expansion + expanding scan grid + info callback.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { Spring, gauss, mulberry32 } from "@/lib/rng";
import { settings } from "@/state/store";
import { TIER_SCALE } from "@/lib/zeldovich";
import { OrbitRig, type OrbitState } from "./orbit";
import { Cloud, Fresnel, Label, sph } from "./primitives";

type V3 = [number, number, number];

function clumpyField(seed: number, count: number, extent: number, exclude: { c: V3; r: number }, keepInside: number) {
  const r = mulberry32(seed);
  const clumps = Array.from({ length: 70 }, () => ({ p: sph(r, extent) as V3, s: 0.05 * extent + r() * 0.12 * extent }));
  const P: number[] = [];
  const C: number[] = [];
  const S: number[] = [];
  let guard = 0;
  while (P.length / 3 < count && guard++ < count * 30) {
    const cl = clumps[Math.floor(r() * clumps.length)];
    const p: V3 = r() < 0.2 ? sph(r, extent) : [cl.p[0] + gauss(r) * cl.s, cl.p[1] + gauss(r) * cl.s, cl.p[2] + gauss(r) * cl.s];
    if (Math.hypot(p[0], p[1], p[2]) > extent) continue;
    const inside = Math.hypot(p[0] - exclude.c[0], p[1] - exclude.c[1], p[2] - exclude.c[2]) < exclude.r;
    if (inside && r() > keepInside) continue;
    P.push(...p);
    const b = 0.35 + r() * 0.55;
    C.push(0.62 * b, 0.78 * b, 1.0 * b);
    S.push(0.8 + r() * 1.1);
  }
  return { pos: new Float32Array(P), col: new Float32Array(C), size: new Float32Array(S) };
}

function Bootes({ orbit, expanded, onVoid, kick, scale }: { orbit: OrbitState; expanded: boolean; onVoid: () => void; kick: number; scale: number }) {
  const R = 16.5;
  const field = useMemo(() => clumpyField(7, Math.round(5200 * scale), 62, { c: [0, 0, 0], r: R }, 0.0), [scale]);
  const inside = useMemo(() => {
    const r = mulberry32(19);
    const n = 60;
    const P = new Float32Array(n * 3);
    const C = new Float32Array(n * 3);
    const S = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const p = sph(r, R * 0.95);
      P.set(p, i * 3);
      C.set([1.0, 0.82, 0.5], i * 3);
      S[i] = 2.6 + r() * 1.8;
    }
    return { pos: P, col: C, size: S };
  }, []);
  const ring = useRef<THREE.Mesh>(null);
  const t = useRef(1);
  const [last, setLast] = useState(kick);
  if (last !== kick) {
    setLast(kick);
    t.current = 0;
  }
  useFrame((_, dt) => {
    const m = ring.current;
    if (!m) return;
    if (t.current < 1) {
      t.current = Math.min(1, t.current + dt / 1.5);
      const e = 1 - Math.pow(1 - t.current, 3);
      m.visible = true;
      m.scale.setScalar(1 + e * 1.4);
      (m.material as THREE.MeshBasicMaterial).opacity = (1 - t.current) * 0.45;
    } else m.visible = false;
  });
  const lineGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-70, 0, 0, -R, 0, 0]), 3));
    return g;
  }, [R]);
  useEffect(() => () => lineGeo.dispose(), [lineGeo]);
  return (
    <>
      <OrbitRig state={orbit} />
      <Cloud {...field} base={2.0} scale={30} opacity={0.9} />
      <Cloud {...inside} base={3.2} scale={30} />
      <Fresnel radius={R} color="#83e8ff" strength={expanded ? 1.1 : 0.5} inner={expanded ? 0.03 : 0} scaleTarget={expanded ? 1.12 : 1} kick={kick} power={2.4} onClick={(e: ThreeEvent<MouseEvent>) => { if (e.delta > 5) return; e.stopPropagation(); orbit.vyaw += 0.7; onVoid(); }} />
      <mesh ref={ring} visible={false} raycast={() => null}>
        <sphereGeometry args={[R, 20, 14]} />
        <meshBasicMaterial color="#83e8ff" wireframe transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <Label position={[0, R + 2.2, 0]}>Boötes Void · ≈330 Mly across</Label>
      {/* Milky Way marker ~700 Mly away */}
      <group position={[-70, 0, 0]}>
        <mesh raycast={() => null}>
          <sphereGeometry args={[0.7, 14, 10]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh raycast={() => null}>
          <sphereGeometry args={[1.7, 14, 10]} />
          <meshBasicMaterial color="#83e8ff" transparent opacity={0.22} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
        <Label position={[0, 3.4, 0]}>Milky Way (you) · ≈700 Mly</Label>
      </group>
      <lineSegments geometry={lineGeo} raycast={() => null}>
        <lineBasicMaterial color="#83e8ff" transparent opacity={0.32} />
      </lineSegments>
    </>
  );
}

function Eridanus({ orbit, expanded, onVoid, kick, scale }: { orbit: OrbitState; expanded: boolean; onVoid: () => void; kick: number; scale: number }) {
  const dir = useMemo(() => new THREE.Vector3(0.78, 0.2, -0.6).normalize(), []);
  // 1 unit = 0.1 Gly: centre at z≈0.22 (≈2.9 Gly comoving), R = 220 h⁻¹ Mpc ≈ 1.05 Gly
  const c = useMemo<V3>(() => [dir.x * 28.7, dir.y * 28.7, dir.z * 28.7], [dir]);
  const R = 10.5;
  const field = useMemo(() => clumpyField(23, Math.round(3600 * scale), 52, { c, r: R }, 0.04), [scale, c]);
  const shell = useMemo(() => {
    const r = mulberry32(4);
    const n = Math.round(2400 * scale);
    const P = new Float32Array(n * 3);
    const C = new Float32Array(n * 3);
    const S = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const p = sph(r, 86, true);
      const v = new THREE.Vector3(...p);
      const ang = Math.acos(v.clone().normalize().dot(dir));
      P.set(p, i * 3);
      const cold = ang < 0.12 ? 1 : 0;
      const hot = ang > 0.12 && ang < 0.19 ? 1 : 0;
      const b = 0.14 + r() * 0.22;
      C.set([b * (cold ? 0.25 : hot ? 1.5 : 0.85), b * (cold ? 0.45 : 0.75), b * (cold ? 1.5 : 1.0)], i * 3);
      S[i] = 0.9 + r() * 0.7;
    }
    return { pos: P, col: C, size: S };
  }, [scale, dir]);
  const sp = useRef(new Spring(1, 70, 9));
  useFrame((_, dt) => {
    sp.current.target = 1;
    sp.current.step(dt);
  });
  const patch = useMemo<V3>(() => [dir.x * 86, dir.y * 86, dir.z * 86], [dir]);
  const cone = useMemo(() => {
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    return q;
  }, [dir]);
  return (
    <>
      <OrbitRig state={orbit} />
      <Cloud {...field} base={2.0} scale={30} opacity={0.85} />
      <Cloud {...shell} base={1.9} scale={30} opacity={0.9} />
      <Fresnel position={c} radius={R} color="#7fa8ff" strength={expanded ? 1.3 : 0.65} inner={expanded ? 0.05 : 0.012} scaleTarget={expanded ? 1.14 : 1} kick={kick} power={2.2} onClick={(e) => { if (e.delta > 5) return; e.stopPropagation(); orbit.vyaw += 0.7; onVoid(); }} />
      <Label position={[c[0], c[1] + R + 2.4, c[2]]} tone="violet">Proposed supervoid · z ≈ 0.22</Label>
      {/* line-of-sight cone from Earth to the Cold Spot patch (~5° radius; exaggerated for clarity) */}
      <mesh position={[dir.x * 43, dir.y * 43, dir.z * 43]} quaternion={cone} raycast={() => null}>
        <coneGeometry args={[7.5, 86, 24, 1, true]} />
        <meshBasicMaterial color="#7fa8ff" transparent opacity={0.05} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh position={[dir.x * 85.5, dir.y * 85.5, dir.z * 85.5]} quaternion={cone} raycast={() => null}>
        <circleGeometry args={[7.5, 40]} />
        <meshBasicMaterial color="#5a7dff" transparent opacity={0.2} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <Label position={patch}>CMB Cold Spot direction</Label>
      <mesh raycast={() => null}>
        <sphereGeometry args={[0.9, 14, 10]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh raycast={() => null}>
        <sphereGeometry args={[2.2, 14, 10]} />
        <meshBasicMaterial color="#83e8ff" transparent opacity={0.22} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <Label position={[0, -4, 0]}>Earth</Label>
      <Label position={[-44, -40, 30]} tone="amber">Schematic · not to scale</Label>
    </>
  );
}

export default function VoidExplorer({
  kind,
  orbit,
  expanded,
  kick,
  onVoid,
}: {
  kind: "bootes" | "eridanus";
  orbit: OrbitState;
  expanded: boolean;
  kick: number;
  onVoid: () => void;
}) {
  const tier = settings.use((s) => s.tier);
  const scale = TIER_SCALE[tier];
  return kind === "bootes" ? (
    <Bootes orbit={orbit} expanded={expanded} onVoid={onVoid} kick={kick} scale={scale} />
  ) : (
    <Eridanus orbit={orbit} expanded={expanded} onVoid={onVoid} kick={kick} scale={scale} />
  );
}
