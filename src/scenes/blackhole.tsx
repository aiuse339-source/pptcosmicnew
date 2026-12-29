/**
 * Black-hole scene library.
 *
 * Components:
 *  – makeStarTexture()  procedural background star field on a canvas
 *  – LensBackdrop()     full-screen quad rendering the background through the POINT-MASS
 *                       lens equation  β = θ (1 − θE²/|θ|²)
 *  – AccretionDisk()    ring with radial temperature gradient, turbulence and Doppler beaming
 *  – LensedArch()       gravitationally warped upper/lower arcs representing the disk's far side
 *  – Shadow()           the black disk: radius √27 · GM/c² ≈ 2.6 Rs (non-spinning)
 *  – PhotonRing()       bright ring at the shadow edge (the lensed photon region image)
 *  – BlackHole()        composed, with optional relativistic jets and labels
 *  – PhotonPaths()      numerically integrated light rays (d²u/dφ² + u = 3GMu²/c²) with disposal
 */
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { mulberry32 } from "@/lib/rng";

/** Schwarzschild radius: Rs = 2GM/c² ≈ 2.95 km × (M / M☉). */
export const RS_KM_PER_MSUN = 2.953;
export const rsKm = (massSolar: number) => RS_KM_PER_MSUN * massSolar;

/* ------------------------------------------------------------------ textures */
export function makeStarTexture(size = 1024, seed = 3, count = 2600): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  g.fillStyle = "#000005";
  g.fillRect(0, 0, size, size);
  const r = mulberry32(seed);
  // Subtle nebula haze
  for (let i = 0; i < 14; i++) {
    const x = r() * size;
    const y = r() * size;
    const rad = 90 + r() * 260;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const hue = r() < 0.5 ? "70,90,200" : "140,80,190";
    gr.addColorStop(0, `rgba(${hue},${0.05 + r() * 0.05})`);
    gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, size, size);
  }
  for (let i = 0; i < count; i++) {
    const x = r() * size;
    const y = r() * size;
    const b = Math.pow(r(), 2.2);
    const rad = 0.5 + b * 2.4;
    const t = r();
    const col = t < 0.12 ? "255,214,170" : t < 0.3 ? "190,210,255" : "240,245,255";
    const gr = g.createRadialGradient(x, y, 0, x, y, rad * 3);
    gr.addColorStop(0, `rgba(${col},${0.55 + 0.45 * b})`);
    gr.addColorStop(0.35, `rgba(${col},${0.2 * b})`);
    gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, rad * 3, 0, 7);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ------------------------------------------------------------------ lensing */
const LENS_V = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }`;

const LENS_F = /* glsl */ `
precision highp float;
uniform sampler2D uTex; uniform vec2 uCenter; uniform float uR; uniform float uAspect;
uniform float uOpacity; uniform float uBoost;
varying vec2 vUv;
void main(){
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
  vec2 c = (uCenter - 0.5) * vec2(uAspect, 1.0);
  vec2 d = p - c;
  float r2 = dot(d, d);
  // thin-lens equation for a point mass: β = θ (1 − θE²/|θ|²)
  vec2 beta = d * (1.0 - (uR * uR) / max(r2, 1e-7));
  vec2 uv = (c + beta) / vec2(uAspect, 1.0) + 0.5;
  vec3 col = texture2D(uTex, fract(uv)).rgb;
  float r = sqrt(r2);
  float ring = exp(-pow((r - uR) / max(uR * 0.42, 1e-4), 2.0));
  col *= 1.0 + ring * uBoost;
  float inner = smoothstep(uR * 0.55, uR * 1.05, r);
  gl_FragColor = vec4(col * uOpacity * inner, 1.0) * uOpacity;
}`;

export function LensBackdrop({
  tex,
  center,
  einstein,
  opacity = 1,
  boost = 2.2,
}: {
  tex: THREE.Texture;
  center: React.MutableRefObject<{ x: number; y: number } | null>;
  einstein: React.MutableRefObject<number>;
  opacity?: number;
  boost?: number;
}) {
  const { camera } = useThree();
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
    return g;
  }, []);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: LENS_V,
        fragmentShader: LENS_F,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        uniforms: {
          uTex: { value: tex },
          uCenter: { value: new THREE.Vector2(0.5, 0.5) },
          uR: { value: 0.06 },
          uAspect: { value: 1.7 },
          uOpacity: { value: 1 },
          uBoost: { value: boost },
        },
      }),
    [tex, boost]
  );
  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat]
  );
  useFrame(() => {
    const u = mat.uniforms;
    const cam = camera as THREE.PerspectiveCamera;
    u.uAspect.value = cam.aspect || 1.7;
    const c = center.current;
    if (c) {
      (u.uCenter.value as THREE.Vector2).set(c.x, c.y);
      u.uR.value = einstein.current;
    } else {
      u.uR.value = 0;
    }
    u.uOpacity.value = opacity;
    u.uBoost.value = boost;
  });
  return <mesh geometry={geo} material={mat} frustumCulled={false} renderOrder={-10} raycast={() => null} />;
}

/* ------------------------------------------------------------------ disk */
const DISK_V = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

const DISK_F = /* glsl */ `
precision highp float;
uniform float uTime; uniform float uInner; uniform float uOuter;
uniform float uBoost; uniform float uOpacity; uniform float uSpeed;
varying vec2 vUv;

float hash21(vec2 p){
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float vnoise(vec2 p){
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p){
  float v = 0.0;
  float amp = 0.5;
  for(int i = 0; i < 4; i++){
    v += amp * vnoise(p);
    p *= 2.05;
    amp *= 0.5;
  }
  return v;
}

void main(){
  float t = clamp(vUv.y, 0.0, 1.0);
  // Differential Keplerian shear: inner plasma orbits noticeably faster than outer plasma
  float omega = uSpeed / pow(max(t + 0.14, 0.14), 0.72);
  float ang = vUv.x * 6.2831853 + uTime * omega;
  // Multi-octave swirling plasma filaments mapped periodically in angle
  vec2 flow1 = vec2(cos(ang) * 2.4, sin(ang) * 2.4) + vec2(t * 7.5, -uTime * 0.25);
  vec2 flow2 = vec2(cos(ang * 2.0 + t * 14.0) * 1.4, sin(ang * 2.0 + t * 14.0) * 1.4);
  float fil = fbm(flow1 * vec2(1.6, 2.2) + flow2 * 0.65);
  float streaks = 0.55 + 0.45 * sin(ang * 6.0 + t * 32.0 + fil * 6.5);
  float turb = mix(0.45, 1.25, fil) * streaks;

  // Blackbody-inspired radial temperature gradient: blue-white ISCO → gold → amber → deep crimson
  vec3 isco = vec3(0.95, 0.97, 1.0);
  vec3 hot  = vec3(1.0, 0.91, 0.72);
  vec3 mid  = vec3(1.0, 0.60, 0.22);
  vec3 cold = vec3(0.58, 0.14, 0.04);
  vec3 col = mix(isco, hot, smoothstep(0.0, 0.16, t));
  col = mix(col, mid, smoothstep(0.16, 0.54, t));
  col = mix(col, cold, smoothstep(0.54, 1.0, t));

  // Relativistic Doppler beaming (approaching side noticeably brighter & slightly bluer)
  float betaDot = sin(vUv.x * 6.2831853);
  float doppler = pow(clamp(0.72 + 0.46 * betaDot, 0.28, 1.35), 2.1);
  col = mix(col, vec3(0.92, 0.96, 1.0), clamp((doppler - 1.0) * 0.42, 0.0, 0.32));

  float radial = pow(max(uInner / max(t + 0.045, 0.045), 0.0), 1.18) * 0.055;
  float innerCut = smoothstep(0.0, 0.055, t);
  float outerCut = 1.0 - smoothstep(0.62, 1.0, t);
  float band = 0.7 + 0.3 * sin(t * 22.0 + fil * 3.2);
  float a = clamp((radial + 0.48 * innerCut * (1.0 - t)) * innerCut * outerCut * turb * band * doppler * uBoost * uOpacity, 0.0, 2.0);
  gl_FragColor = vec4(col * a * 1.15, a);
}`;

export function AccretionDisk({ inner, outer, opacity = 1, boost = 1, speed = 0.5, tilt = Math.PI / 2.35 }: { inner: number; outer: number; opacity?: number; boost?: number; speed?: number; tilt?: number }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: DISK_V,
        fragmentShader: DISK_F,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uInner: { value: inner },
          uOuter: { value: outer },
          uBoost: { value: boost },
          uOpacity: { value: opacity },
          uSpeed: { value: speed },
        },
      }),
    [inner, outer, boost, opacity, speed]
  );
  const geo = useMemo(() => new THREE.RingGeometry(inner, outer, 96, 4), [inner, outer]);
  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat]
  );
  useFrame(({ clock }) => {
    mat.uniforms.uTime.value = clock.elapsedTime;
    mat.uniforms.uOpacity.value = opacity;
    mat.uniforms.uBoost.value = boost;
  });
  return <mesh geometry={geo} material={mat} rotation={[tilt, 0, 0]} raycast={() => null} />;
}

/** Billboarded upper/lower lensed arch representing the far side of the accretion disk bent around the shadow. */
export function LensedArch({ rs, opacity = 1, boost = 1 }: { rs: number; opacity?: number; boost?: number }) {
  const grp = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const topGeo = useMemo(() => new THREE.RingGeometry(rs * 2.55, rs * 3.85, 80, 1, Math.PI * 0.04, Math.PI * 0.92), [rs]);
  const botGeo = useMemo(() => new THREE.RingGeometry(rs * 2.55, rs * 3.3, 80, 1, Math.PI * 1.08, Math.PI * 0.84), [rs]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `
          precision highp float;
          uniform float uOp;
          uniform float uTime;
          varying vec2 vUv;
          float h1(float n){ return fract(sin(n) * 43758.5453); }
          float n1(float x){ float i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f); return mix(h1(i), h1(i+1.0), f); }
          void main() {
            float r = vUv.y;
            float env = smoothstep(0.0, 0.14, r) * (1.0 - smoothstep(0.26, 1.0, r));
            float az = sin(vUv.x * 3.14159265);
            // Animated plasma striations across the lensed far-side image
            float flow = n1(vUv.x * 16.0 - uTime * 1.15 + r * 6.0) * 0.55 + n1(vUv.x * 32.0 - uTime * 1.9) * 0.45;
            float band = 0.65 + 0.35 * sin(r * 18.0 + flow * 3.5);
            // Slight asymmetric brightness matching Doppler beaming
            float beam = 0.72 + 0.38 * smoothstep(0.0, 1.0, vUv.x);
            vec3 col = mix(vec3(1.0, 0.93, 0.80), vec3(0.95, 0.45, 0.12), r);
            float a = env * (0.28 + 0.72 * az) * (0.62 + 0.55 * flow) * band * beam * uOp;
            gl_FragColor = vec4(col * a, a);
          }
        `,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: { uOp: { value: 0.7 }, uTime: { value: 0 } },
      }),
    []
  );
  useEffect(
    () => () => {
      topGeo.dispose();
      botGeo.dispose();
      mat.dispose();
    },
    [topGeo, botGeo, mat]
  );
  useFrame(({ clock }) => {
    mat.uniforms.uOp.value = Math.min(1, 0.7 * opacity * boost);
    mat.uniforms.uTime.value = clock.elapsedTime;
    if (grp.current) grp.current.quaternion.copy(camera.quaternion);
  });
  return (
    <group ref={grp} raycast={() => null}>
      <mesh geometry={topGeo} material={mat} raycast={() => null} />
      <mesh geometry={botGeo} material={mat} raycast={() => null} />
    </group>
  );
}

/* ------------------------------------------------------------------ shadow + ring */
export function Shadow({ rs, opacity = 1 }: { rs: number; opacity?: number }) {
  return (
    <mesh raycast={() => null}>
      <sphereGeometry args={[rs * 2.55, 44, 28]} />
      <meshBasicMaterial color="#000000" opacity={opacity} transparent={opacity < 1} />
    </mesh>
  );
}

export function PhotonRing({ rs, opacity = 1, boost = 1 }: { rs: number; opacity?: number; boost?: number }) {
  const self = useRef<THREE.Mesh>(null);
  const { camera } = useThree();
  const geo = useMemo(() => new THREE.RingGeometry(rs * 2.42, rs * 3.25, 128, 2), [rs]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `
          precision highp float;
          uniform float uOp;
          varying vec2 vUv;
          void main() {
            float r = vUv.y;
            // Razor-sharp critical photon ring + soft exponential halo
            float sharp = exp(-pow((r - 0.16) / 0.055, 2.0));
            float halo = exp(-pow((r - 0.22) / 0.28, 2.0)) * 0.35;
            // Slight relativistic asymmetry around the ring
            float asym = 0.8 + 0.35 * sin(vUv.x * 6.2831853 + 0.4);
            vec3 col = mix(vec3(1.0, 0.94, 0.82), vec3(1.0, 0.66, 0.30), smoothstep(0.08, 0.72, r));
            float a = clamp((sharp + halo) * asym * uOp, 0.0, 1.6);
            gl_FragColor = vec4(col * a, a);
          }
        `,
        transparent: true,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        uniforms: { uOp: { value: 0.95 } },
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
  useFrame(() => {
    mat.uniforms.uOp.value = Math.min(1.2, 0.95 * opacity * boost);
    if (self.current) self.current.quaternion.copy(camera.quaternion);
  });
  return <mesh ref={self} geometry={geo} material={mat} raycast={() => null} />;
}

/* ------------------------------------------------------------------ jets */
export function Jets({ rs, on, opacity = 1 }: { rs: number; on: boolean; opacity?: number }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: `varying float vY; varying vec2 vUv; void main(){ vY = position.y; vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `
          precision highp float;
          uniform float uOp;
          uniform float uTime;
          varying float vY;
          varying vec2 vUv;
          void main(){
            float h = abs(vY) / 17.0;
            float fade = (1.0 - smoothstep(0.0, 1.0, h)) * smoothstep(0.0, 0.08, h);
            float helix = 0.55 + 0.45 * sin(vUv.x * 18.8495 - h * 14.0 + uTime * 2.8);
            vec3 col = mix(vec3(0.75, 0.88, 1.0), vec3(0.45, 0.55, 1.0), h);
            float a = fade * helix * uOp;
            gl_FragColor = vec4(col * a * 1.15, a * 0.72);
          }
        `,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: { uOp: { value: 0.5 }, uTime: { value: 0 } },
      }),
    []
  );
  useEffect(() => () => mat.dispose(), [mat]);
  useFrame(({ clock }, dt) => {
    mat.uniforms.uTime.value = clock.elapsedTime;
    mat.uniforms.uOp.value += ((on ? 0.65 : 0) * opacity - (mat.uniforms.uOp.value as number)) * Math.min(1, dt * 3);
  });
  if (!on) return null;
  const L = rs * 34;
  return (
    <group raycast={() => null}>
      <mesh material={mat} position={[0, L / 2, 0]}>
        <coneGeometry args={[rs * 2.4, L, 20, 1, true]} />
      </mesh>
      <mesh material={mat} position={[0, -L / 2, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[rs * 2.4, L, 20, 1, true]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ labels */
export function BHLabel({ position, children, tone = "amber" }: { position: [number, number, number]; children: ReactNode; tone?: "amber" | "cyan" | "violet" }) {
  const c = tone === "cyan" ? "border-cyan/40 text-cyan" : tone === "violet" ? "border-nebula/60 text-[#cdb8ff]" : "border-amber/50 text-amber";
  return (
    <Html position={position} center zIndexRange={[6, 0]} style={{ pointerEvents: "none" }}>
      <div className={`whitespace-nowrap rounded-full border bg-void/85 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] ${c}`}>{children}</div>
    </Html>
  );
}

/* ------------------------------------------------------------------ photon paths */
export function photonPath(rs: number, b: number, steps = 420, dir = 1): { pos: Float32Array } {
  const u0 = 1 / (Math.max(b, rs * 3) * 14);
  const f = (s: [number, number]): [number, number] => [s[1], 1.5 * rs * s[0] * s[0] - s[0]];
  let s: [number, number] = [u0, -Math.sqrt(Math.max(0, 1 / (b * b) - u0 * u0 + 1.5 * rs * u0 * u0 * u0))];
  const out: number[] = [];
  const dphi = 0.012 * dir;
  for (let i = 0; i < steps; i++) {
    const k1 = f(s);
    const s2: [number, number] = [s[0] + (dphi / 2) * k1[0], s[1] + (dphi / 2) * k1[1]];
    const k2 = f(s2);
    const s3: [number, number] = [s[0] + (dphi / 2) * k2[0], s[1] + (dphi / 2) * k2[1]];
    const k3 = f(s3);
    const s4: [number, number] = [s[0] + dphi * k3[0], s[1] + dphi * k3[1]];
    const k4 = f(s4);
    s = [s[0] + (dphi / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), s[1] + (dphi / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
    if (s[0] <= 0 || s[0] > 1 / (rs * 2)) break;
    const r = 1 / s[0];
    const phi = i * dphi;
    out.push(Math.cos(phi) * r, 0, Math.sin(phi) * r);
    if (s[0] > u0 * 1.05) break;
  }
  return { pos: new Float32Array(out) };
}

export function PhotonPaths({ rs, show, opacity = 1 }: { rs: number; show: boolean; opacity?: number }) {
  // Memoize AND properly dispose BufferGeometries (fixes memory leak from creating geometries during render)
  const geos = useMemo(() => {
    const bs = [3.6, 4.4, 5.4, 6.8, 8.6, 11, 14];
    return bs.map((b) => {
      const l = photonPath(rs, b * rs, 900);
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(l.pos, 3));
      return g;
    });
  }, [rs]);

  useEffect(() => {
    return () => {
      geos.forEach((g) => g.dispose());
    };
  }, [geos]);

  const group = useRef<THREE.Group>(null);
  const op = useRef(0);
  useFrame((_, dt) => {
    op.current += ((show ? 1 : 0) * opacity - op.current) * Math.min(1, dt * 4);
    group.current?.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | undefined;
      if (m) (m as THREE.LineBasicMaterial).opacity = op.current * 0.85;
    });
    if (group.current) group.current.visible = op.current > 0.01;
  });
  return (
    <group ref={group} visible={false} raycast={() => null}>
      {geos.map((g, i) => (
        <lineSegments key={i} geometry={g} raycast={() => null}>
          <lineBasicMaterial color={i % 2 ? "#83E8FF" : "#FFD9A0"} transparent opacity={0} depthWrite={false} />
        </lineSegments>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ composed hole */
export interface BlackHoleProps {
  rs: number;
  jet?: boolean;
  diskOpacity?: number;
  diskBoost?: number;
  lensTex: THREE.Texture;
  lensCenter: React.MutableRefObject<{ x: number; y: number } | null>;
  lensEinstein: React.MutableRefObject<number>;
  lensOpacity?: number;
  children?: ReactNode;
}

/** Full black hole: lensed backdrop, shadow, photon ring, relativistic far-side arch, accretion disk, optional jets. */
export function BlackHole({ rs, jet = false, diskOpacity = 1, diskBoost = 1, lensTex, lensCenter, lensEinstein, lensOpacity = 1, children }: BlackHoleProps) {
  return (
    <group>
      <LensBackdrop tex={lensTex} center={lensCenter} einstein={lensEinstein} opacity={lensOpacity} />
      <LensedArch rs={rs} opacity={diskOpacity} boost={diskBoost} />
      <Shadow rs={rs} />
      <PhotonRing rs={rs} opacity={diskOpacity} boost={diskBoost} />
      <AccretionDisk inner={rs * 2.65} outer={rs * 13} opacity={diskOpacity} boost={diskBoost} />
      <AccretionDisk inner={rs * 4} outer={rs * 22} opacity={diskOpacity * 0.34} boost={diskBoost * 0.8} speed={0.32} tilt={Math.PI / 2.6} />
      <Jets rs={rs} on={jet} opacity={diskOpacity} />
      {children}
    </group>
  );
}

const _v = new THREE.Vector3();
export function useScreenAnchor(target: { x: number; y: number; z: number }, radiusWorld: number) {
  const { camera } = useThree();
  const anchor = useRef<{ x: number; y: number } | null>(null);
  const einstein = useRef(0.06);
  useFrame(() => {
    _v.set(target.x, target.y, target.z).project(camera);
    if (_v.z > 1) {
      anchor.current = null;
      return;
    }
    anchor.current = { x: _v.x * 0.5 + 0.5, y: _v.y * 0.5 + 0.5 };
    const cam = camera as THREE.PerspectiveCamera;
    const dist = camera.position.distanceTo(_v.set(target.x, target.y, target.z));
    const halfH = Math.tan((cam.fov * Math.PI) / 360) * Math.max(dist, 0.001);
    einstein.current = Math.min(0.4, (radiusWorld * 2.4) / (2 * halfH));
  });
  return { anchor, einstein };
}

export type { ThreeEvent };
