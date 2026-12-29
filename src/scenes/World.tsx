/**
 * Persistent 3D world behind the whole presentation. One camera flies along a Catmull-Rom path
 * through a Zel'dovich-generated cosmic web; scroll progress (rt.p) positions the camera.
 * Galaxies are rendered as a single GPU Points draw call with a fake depth-of-field (near
 * points become larger + softer) and a pointer-driven background distortion.
 */
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SECTIONS } from "@/data/sections";
import { buildZField, evolve, makeModes, type V3 } from "@/lib/zeldovich";
import { clamp, damp, mulberry32, smooth } from "@/lib/rng";
import { pointer } from "@/lib/pointer";
import { rt, settings, tierParams } from "@/state/store";
import { TIER_SCALE } from "@/lib/zeldovich";

export const PATH: V3[] = [
  [0, 0, 80],
  [0, 0, -40],
  [10, 6, -170],
  [-26, 12, -300],
  [-8, -14, -420],
  [30, -6, -540],
  [16, 18, -650],
  [-14, 6, -770],
  [-22, -8, -880],
  [8, -10, -990],
  [24, 6, -1100],
  [6, 14, -1220],
  [-20, 2, -1330],
  [-6, -12, -1450],
  [18, -4, -1580],
  [0, 6, -1700],
  [26, 10, -1880],
  [-14, -8, -2060],
  [-24, 6, -2260],
  [6, -6, -2460],
];

const segDist = (p: V3, a: V3, b: V3) => {
  const abx = b[0] - a[0];
  const aby = b[1] - a[1];
  const abz = b[2] - a[2];
  const t = clamp(((p[0] - a[0]) * abx + (p[1] - a[1]) * aby + (p[2] - a[2]) * abz) / (abx * abx + aby * aby + abz * abz), 0, 1);
  return Math.hypot(p[0] - (a[0] + abx * t), p[1] - (a[1] + aby * t), p[2] - (a[2] + abz * t));
};

const HERO_VOID = { c: [0, 0, -110] as V3, r: 105 };
const GIANTS = [
  { c: [-18, -2, -830] as V3, r: 66 },
  { c: [-4, -9, -935] as V3, r: 78 },
  { c: [14, -2, -1050] as V3, r: 88 },
];

function carved(p: V3) {
  if (Math.hypot(p[0] - HERO_VOID.c[0], p[1] - HERO_VOID.c[1], p[2] - HERO_VOID.c[2]) < HERO_VOID.r) return true;
  for (let i = 7; i < 10; i++) if (segDist(p, PATH[i], PATH[i + 1]) < 80) return true;
  return false;
}

function buildWorld(scale: number) {
  const size: V3 = [480, 300, 3050];
  const center: V3 = [0, 0, -1050];
  const N = 16000 * scale;
  const s = Math.cbrt((size[0] * size[1] * size[2]) / N);
  const n: V3 = [Math.max(4, Math.round(size[0] / s)), Math.max(4, Math.round(size[1] / s)), Math.max(8, Math.round(size[2] / s))];
  const z = buildZField(makeModes(24, 91, 150, 560, 0.95, 0.35), n, size, center, 5, 0.6);
  const { pos, rho } = evolve(z, 1.0);
  const r = mulberry32(3);
  const keep: number[] = [];
  for (let i = 0; i < z.count; i++) {
    const p: V3 = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
    if (Math.abs(p[0]) > 330 || Math.abs(p[1]) > 230) continue;
    if (carved(p) && r() > 0.06) continue;
    keep.push(i);
  }
  const m = keep.length;
  const P = new Float32Array(m * 3);
  const C = new Float32Array(m * 3);
  const S = new Float32Array(m);
  keep.forEach((i, k) => {
    P[k * 3] = pos[i * 3];
    P[k * 3 + 1] = pos[i * 3 + 1];
    P[k * 3 + 2] = pos[i * 3 + 2];
    const d = rho[i];
    const w = smooth(0.5, 2.2, d);
    const warm = smooth(2.6, 9, d);
    const br = 0.32 + 0.68 * smooth(0.3, 3, d);
    C[k * 3] = (0.3 + 0.55 * w + 0.15 * warm) * br + warm * 0.35;
    C[k * 3 + 1] = (0.5 + 0.42 * w - 0.06 * warm) * br + warm * 0.2;
    C[k * 3 + 2] = (1.0 - 0.0 * w - 0.2 * warm) * br;
    S[k] = clamp(0.7 + 0.45 * Math.log(1 + d), 0.6, 2.6);
  });

  // far background stars (huge shell, follows camera for parallax)
  const ns = Math.round(2600 * Math.max(scale, 0.5));
  const SP = new Float32Array(ns * 3);
  const SC = new Float32Array(ns * 3);
  const SS = new Float32Array(ns);
  for (let i = 0; i < ns; i++) {
    const u = r() * 2 - 1;
    const t = r() * Math.PI * 2;
    const q = Math.sqrt(1 - u * u);
    const R = 1500 + r() * 300;
    SP[i * 3] = q * Math.cos(t) * R;
    SP[i * 3 + 1] = q * Math.sin(t) * R;
    SP[i * 3 + 2] = u * R;
    const k = r();
    const b = 0.42 + Math.pow(r(), 1.3) * 0.58;
    // Spectral distribution: O/B blue-white, A pure white, G pale gold, K/M warm amber
    if (k < 0.14) {
      SC[i * 3] = 0.68 * b;
      SC[i * 3 + 1] = 0.82 * b;
      SC[i * 3 + 2] = 1.0 * b;
    } else if (k < 0.52) {
      SC[i * 3] = 0.94 * b;
      SC[i * 3 + 1] = 0.95 * b;
      SC[i * 3 + 2] = 0.98 * b;
    } else if (k < 0.8) {
      SC[i * 3] = 1.0 * b;
      SC[i * 3 + 1] = 0.9 * b;
      SC[i * 3 + 2] = 0.72 * b;
    } else {
      SC[i * 3] = 1.0 * b;
      SC[i * 3 + 1] = 0.72 * b;
      SC[i * 3 + 2] = 0.48 * b;
    }
    SS[i] = 0.75 + Math.pow(r(), 3) * 2.25;
  }

  // foreground dust along the flight path
  const nd = Math.round(2400 * scale);
  const curve = new THREE.CatmullRomCurve3(PATH.map((p) => new THREE.Vector3(...p)));
  const DP = new Float32Array(nd * 3);
  const DC = new Float32Array(nd * 3);
  const DS = new Float32Array(nd);
  const v = new THREE.Vector3();
  for (let i = 0; i < nd; i++) {
    curve.getPoint(r(), v);
    const rad = 10 + Math.pow(r(), 0.8) * 90;
    const a = r() * Math.PI * 2;
    DP[i * 3] = v.x + Math.cos(a) * rad;
    DP[i * 3 + 1] = v.y + Math.sin(a) * rad * 0.7;
    DP[i * 3 + 2] = v.z + (r() - 0.5) * 60;
    const b = 0.35 + r() * 0.5;
    DC[i * 3] = 0.7 * b;
    DC[i * 3 + 1] = 0.85 * b;
    DC[i * 3 + 2] = b;
    DS[i] = 0.5 + r() * 0.8;
  }
  return { P, C, S, SP, SC, SS, DP, DC, DS, count: m, ns, nd };
}

const VERT = /* glsl */ `
uniform float uSize; uniform float uPx; uniform float uTime;
uniform vec3 uTint; uniform float uTintAmt;
uniform vec2 uMouse; uniform float uMouseAmt; uniform float uAspect;
attribute vec3 aColor; attribute float aSize;
uniform float uFadeNear; uniform float uFadeFar; uniform float uDof; uniform float uGlobal;
varying vec3 vColor; varying float vAlpha; varying float vBlur;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float dist = -mv.z;
  vec4 clip = projectionMatrix * mv;
  vec2 ndc = clip.xy / clip.w;
  vec2 d = ndc - uMouse; d.x *= uAspect;
  float f = exp(-dot(d, d) * 7.0) * uMouseAmt;
  vec2 dir = d / (length(d) + 1e-4);
  clip.xy += vec2(dir.x / uAspect, dir.y) * f * 0.08 * clip.w;
  gl_Position = clip;
  float tw = 0.88 + 0.12 * sin(uTime * 1.4 + position.x * 0.37 + position.y * 0.91);
  vBlur = uDof * (1.0 - smoothstep(8.0, 120.0, dist));
  float sz = uSize * aSize * (260.0 / max(dist, 1.0)) * (1.0 + vBlur * 0.7);
  gl_PointSize = clamp(sz * uPx, 1.0, 10.0 * uPx);
  vColor = mix(aColor, uTint, uTintAmt);
  vAlpha = (1.0 - smoothstep(uFadeNear, uFadeFar, dist)) * smoothstep(16.0, 80.0, dist) * tw * (1.0 - vBlur * 0.5) * uGlobal;
}`;
const FRAG = /* glsl */ `
varying vec3 vColor; varying float vAlpha; varying float vBlur;
void main(){
  vec2 c = gl_PointCoord - 0.5; float r2 = dot(c, c) * 4.0;
  float k = mix(3.4, 1.1, vBlur);
  float a = exp(-r2 * k);
  gl_FragColor = vec4(vColor * vAlpha * 1.25, a);
}`;

const SHELL_V = /* glsl */ `
varying vec3 vN; varying vec3 vV;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
const SHELL_F = /* glsl */ `
uniform vec3 uColor; uniform float uStrength; varying vec3 vN; varying vec3 vV;
void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.8);
  gl_FragColor = vec4(uColor * f * uStrength, f * uStrength); }`;

function makeNebulaTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const r = mulberry32(8);
  for (let i = 0; i < 26; i++) {
    const x = 128 + (r() - 0.5) * 120;
    const y = 128 + (r() - 0.5) * 120;
    const rad = 30 + r() * 70;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, `rgba(255,255,255,${0.05 + r() * 0.07})`);
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function Layer({
  data,
  uniforms,
  size,
  fade,
  follow,
  dof,
  mul,
}: {
  data: { pos: Float32Array; col: Float32Array; size: Float32Array };
  uniforms: Record<string, THREE.IUniform>;
  size: number;
  fade: [number, number];
  follow?: number;
  dof?: number;
  mul?: () => number;
}) {
  const group = useRef<THREE.Points>(null);
  const { camera } = useThree();
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(data.pos, 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(data.col, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(data.size, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, -800), 6000);
    return g;
  }, [data]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          ...uniforms,
          uSize: { value: size },
          uFadeNear: { value: fade[0] },
          uFadeFar: { value: fade[1] },
          uDof: { value: dof ?? 0 },
          uGlobal: { value: 1 },
        },
      }),
    [uniforms, size, fade, dof]
  );
  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat]
  );
  useFrame(() => {
    if (follow && group.current) group.current.position.copy(camera.position).multiplyScalar(follow);
    mat.uniforms.uGlobal.value = mul ? mul() : 1;
  });
  return <points ref={group} geometry={geo} material={mat} frustumCulled={false} raycast={() => null} />;
}

function Scene() {
  const tier = settings.use((s) => s.tier);
  const scale = TIER_SCALE[tier];
  const world = useMemo(() => buildWorld(scale), [scale]);
  const { camera, size, gl } = useThree();
  const uniforms = useMemo(
    () => ({
      uPx: { value: 1 },
      uTime: { value: 0 },
      uTint: { value: new THREE.Color("#83E8FF") },
      uTintAmt: { value: 0.0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uMouseAmt: { value: 0 },
      uAspect: { value: 1 },
    }),
    []
  );
  const accents = useMemo(() => SECTIONS.map((s) => new THREE.Color(s.accent)), []);
  const curve = useMemo(() => new THREE.CatmullRomCurve3(PATH.map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0.5), []);
  const nebTex = useMemo(() => makeNebulaTexture(), []);
  useEffect(() => () => nebTex.dispose(), [nebTex]);
  const sm = useRef({ s: 0, mx: 0, my: 0, amt: 0 });
  const abyss = useRef(0);
  const nebMats = useRef<(THREE.SpriteMaterial | null)[]>([]);
  // layer multipliers: the cosmic web fades out as we enter Act III (the abyss)
  const mulGalaxy = () => 1 - abyss.current * 0.94;
  const mulStar = () => 1 - abyss.current * 0.35;
  const mulDust = () => 1 - abyss.current * 0.97;
  const tmp = useMemo(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3(), col: new THREE.Color() }), []);
  const fovRef = useRef(55);

  const nebulae = useMemo(() => {
    const r = mulberry32(21);
    const cols = ["#242654", "#172d4d", "#3d2f63", "#18334e"];
    return Array.from({ length: 9 }, (_, i) => {
      const t = (i + 0.5) / 9;
      const v = curve.getPoint(t);
      return {
        pos: [v.x + (r() - 0.5) * 220, v.y + (r() - 0.5) * 120, v.z + (r() - 0.5) * 80] as V3,
        scale: 260 + r() * 260,
        color: cols[i % cols.length],
        op: 0.04 + r() * 0.06,
      };
    });
  }, [curve]);

  const shells = useMemo(
    () => [
      { c: HERO_VOID.c, r: HERO_VOID.r, col: "#83E8FF", st: 0.55 },
      { c: GIANTS[0].c, r: GIANTS[0].r, col: "#83E8FF", st: 0.35 },
      { c: GIANTS[1].c, r: GIANTS[1].r, col: "#7FA8FF", st: 0.35 },
      { c: GIANTS[2].c, r: GIANTS[2].r, col: "#B79BFF", st: 0.35 },
    ],
    []
  );

  useFrame((state, dt) => {
    const reduced = settings.get().reducedMotion;
    const m = sm.current;
    m.s = damp(m.s, rt.p, reduced ? 9 : 3.0, dt);
    const t = clamp(m.s / (SECTIONS.length - 1), 0, 1);
    curve.getPoint(t, tmp.pos);
    curve.getPoint(Math.min(1, t + 0.02), tmp.look);
    const time = state.clock.elapsedTime;
    m.mx = damp(m.mx, pointer.nx, 3, dt);
    m.my = damp(m.my, pointer.ny, 3, dt);
    const sway = reduced ? 0 : 1;
    tmp.pos.x += Math.sin(time * 0.15) * 1.6 * sway + m.mx * 2.4;
    tmp.pos.y += Math.cos(time * 0.12) * 1.1 * sway + m.my * 1.6;
    tmp.look.x += m.mx * 9;
    tmp.look.y += m.my * 6;
    camera.position.copy(tmp.pos);
    camera.lookAt(tmp.look);
    // "warp" FOV while travelling
    const travel = Math.min(Math.abs(rt.p - m.s), 1.4);
    const fov = 55 + (reduced ? 0 : travel * 7);
    fovRef.current = damp(fovRef.current, fov, 6, dt);
    const cam = camera as THREE.PerspectiveCamera;
    if (Math.abs(cam.fov - fovRef.current) > 0.02) {
      cam.fov = fovRef.current;
      cam.updateProjectionMatrix();
    }
    // chapter tint + void → abyss crossfade
    abyss.current = smooth(9, 11.5, rt.p);
    const i0 = Math.min(Math.floor(rt.p), SECTIONS.length - 2);
    const f = clamp(rt.p - i0, 0, 1);
    tmp.col.copy(accents[i0]).lerp(accents[i0 + 1], f);
    (uniforms.uTint.value as THREE.Color).copy(tmp.col);
    uniforms.uTintAmt.value = 0.22 + abyss.current * 0.18;
    uniforms.uTime.value = time;
    uniforms.uPx.value = gl.getPixelRatio();
    uniforms.uAspect.value = size.width / size.height;
    (uniforms.uMouse.value as THREE.Vector2).set(m.mx, m.my);
    // in the abyss the starfield bends more strongly around the pointer
    m.amt = damp(m.amt, pointer.inside * (0.55 + 0.45 * pointer.hot) * (1 + 1.7 * abyss.current), 5, dt);
    uniforms.uMouseAmt.value = reduced ? 0 : m.amt;
    nebMats.current.forEach((mm, i) => {
      if (mm) mm.opacity = nebulae[i].op * (1 - abyss.current * 0.96);
    });
  });

  const galaxies = useMemo(() => ({ pos: world.P, col: world.C, size: world.S }), [world]);
  const stars = useMemo(() => ({ pos: world.SP, col: world.SC, size: world.SS }), [world]);
  const dust = useMemo(() => ({ pos: world.DP, col: world.DC, size: world.DS }), [world]);
  const fadeG = useMemo<[number, number]>(() => [380, 760], []);
  const fadeS = useMemo<[number, number]>(() => [9000, 12000], []);
  const fadeD = useMemo<[number, number]>(() => [120, 240], []);

  return (
    <>
      <Layer data={stars} uniforms={uniforms} size={5.5} fade={fadeS} follow={0.94} mul={mulStar} />
      {nebulae.map((n, i) => (
        <sprite key={i} position={n.pos} scale={[n.scale, n.scale * 0.7, 1]} raycast={() => null}>
          <spriteMaterial
            ref={(m) => {
              nebMats.current[i] = m as THREE.SpriteMaterial | null;
            }}
            map={nebTex}
            color={n.color}
            transparent
            opacity={n.op}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      ))}
      {shells.map((s, i) => (
        <mesh key={i} position={s.c} raycast={() => null}>
          <sphereGeometry args={[s.r, 40, 28]} />
          <shaderMaterial
            vertexShader={SHELL_V}
            fragmentShader={SHELL_F}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            uniforms={{ uColor: { value: new THREE.Color(s.col) }, uStrength: { value: s.st } }}
          />
        </mesh>
      ))}
      <Layer data={galaxies} uniforms={uniforms} size={3.2} fade={fadeG} dof={tier === "low" ? 0 : 1} mul={mulGalaxy} />
      <Layer data={dust} uniforms={uniforms} size={2.2} fade={fadeD} dof={tier === "low" ? 0 : 1} mul={mulDust} />
    </>
  );
}

function FrameLimiter({ fps }: { fps: number }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    let id = 0;
    let last = 0;
    const loop = (t: number) => {
      id = requestAnimationFrame(loop);
      if (t - last >= 1000 / fps - 2) {
        last = t;
        invalidate();
      }
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [fps, invalidate]);
  return null;
}

export default function World() {
  const tier = settings.use((s) => s.tier);
  const tp = tierParams(tier);
  return (
    <Canvas
      className="!absolute inset-0"
      dpr={tp.dpr}
      frameloop={tp.fps < 60 ? "demand" : "always"}
      camera={{ fov: 55, near: 0.5, far: 4000, position: [0, 0, 80] }}
      gl={{ antialias: false, alpha: true, powerPreference: "default", stencil: false, depth: false }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
    >
      {tp.fps < 60 && <FrameLimiter fps={tp.fps} />}
      <Scene />
    </Canvas>
  );
}
