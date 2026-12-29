/**
 * Structure-formation simulation in the Zel'dovich approximation, evaluated entirely on the GPU.
 * Each particle moves x = q + D·Ψ(q); the vertex shader derives local density from the packed
 * Jacobian. Changing stage makes the particle field disintegrate and re-form at the new growth
 * state. ILLUSTRATIVE model — not an N-body simulation and not observational data.
 */
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { buildZField, makeModes, TIER_SCALE } from "@/lib/zeldovich";
import { damp } from "@/lib/rng";
import { settings } from "@/state/store";
import { OrbitRig, type OrbitState } from "./orbit";

export const STAGE_D = [0, 0.12, 0.4, 0.66, 0.92, 1.2];

const VS = /* glsl */ `
attribute vec3 aPsi; attribute vec3 aMa; attribute vec3 aMb;
uniform float uD; uniform float uScatter; uniform float uPx; uniform float uSize;
varying float vRho;
float h(float n){ return fract(sin(n) * 43758.5453); }
void main(){
  vec3 x = position + uD * aPsi;
  float a = 1.0 + uD * aMa.x, e = 1.0 + uD * aMa.y, i = 1.0 + uD * aMa.z;
  float b = uD * aMb.x, c = uD * aMb.y, d = uD * aMb.z;
  float det = a * (e * i - d * d) - b * (b * i - d * c) + c * (b * d - e * c);
  float rho = 1.0 / max(abs(det), 0.06);
  float seed = dot(position, vec3(12.9898, 78.233, 37.719));
  vec3 dir = normalize(vec3(h(seed) - 0.5, h(seed + 1.3) - 0.5, h(seed + 2.7) - 0.5));
  x += dir * uScatter * (1.2 + 2.6 * h(seed + 5.1));
  vRho = rho;
  vec4 mv = modelViewMatrix * vec4(x, 1.0);
  gl_Position = projectionMatrix * mv;
  float sz = uSize * (0.75 + 0.75 * clamp(log(1.0 + rho), 0.0, 2.2)) * (24.0 / max(-mv.z, 1.0));
  gl_PointSize = clamp(sz * uPx, 1.0, 14.0 * uPx);
}`;
const FS = /* glsl */ `
varying float vRho;
void main(){
  vec2 c = gl_PointCoord - 0.5; float a = exp(-dot(c, c) * 12.0);
  vec3 col = mix(vec3(0.22, 0.32, 0.85), vec3(0.62, 0.88, 1.0), smoothstep(0.5, 1.8, vRho));
  col = mix(col, vec3(1.0, 0.84, 0.58), smoothstep(2.8, 9.0, vRho));
  float br = mix(0.45, 1.0, smoothstep(0.3, 2.0, vRho));
  gl_FragColor = vec4(col * br * 1.5, a * 0.9);
}`;

export default function GrowthSim({ stage, orbit, active }: { stage: number; orbit: OrbitState; active: boolean }) {
  const tier = settings.use((s) => s.tier);
  const scale = TIER_SCALE[tier];
  const z = useMemo(() => {
    const n = Math.max(10, Math.round(23 * Math.cbrt(scale)));
    return buildZField(makeModes(16, 33, 5, 14, 1.0, 0.4), [n, n, n], [14, 14, 14], [0, 0, 0], 9, 0.5);
  }, [scale]);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(z.q, 3));
    g.setAttribute("aPsi", new THREE.BufferAttribute(z.psi, 3));
    g.setAttribute("aMa", new THREE.BufferAttribute(z.ma, 3));
    g.setAttribute("aMb", new THREE.BufferAttribute(z.mb, 3));
    return g;
  }, [z]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VS,
        fragmentShader: FS,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uD: { value: 0 }, uScatter: { value: 0 }, uPx: { value: 1 }, uSize: { value: 2.3 } },
      }),
    []
  );
  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat]
  );
  const t0 = useRef(-10);
  useEffect(() => {
    t0.current = performance.now() / 1000;
  }, [stage]);
  useFrame(({ gl }, dt) => {
    const u = mat.uniforms;
    u.uPx.value = gl.getPixelRatio();
    u.uD.value = damp(u.uD.value, STAGE_D[stage], 2.1, dt);
    const tt = (performance.now() / 1000 - t0.current) / 1.4;
    const reduced = settings.get().reducedMotion;
    u.uScatter.value = !reduced && tt >= 0 && tt < 1 ? Math.pow(Math.sin(Math.PI * tt), 1.6) * 0.9 : 0;
  });
  return (
    <>
      <OrbitRig state={orbit} active={active} />
      <points geometry={geo} material={mat} frustumCulled={false} raycast={() => null} />
    </>
  );
}
