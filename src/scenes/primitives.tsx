import { useEffect, useMemo, useRef, type MutableRefObject, type ReactNode } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { Spring, damp } from "@/lib/rng";

const CV = /* glsl */ `
attribute vec3 aColor; attribute float aSize;
uniform float uPx; uniform float uScale; uniform float uBase; uniform float uFixed;
varying vec3 vC;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float att = mix(uScale / max(-mv.z, 0.5), 1.0, uFixed);
  gl_PointSize = clamp(uBase * aSize * uPx * att, 1.0, 64.0 * uPx);
  vC = aColor;
}`;
const CF = /* glsl */ `
uniform float uOpacity; varying vec3 vC;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float a = exp(-dot(c, c) * 12.0);
  gl_FragColor = vec4(vC * uOpacity * 1.6, a);
}`;

export type NumRef = number | MutableRefObject<number>;

/** GPU point cloud: one draw call, soft sprites, per-point colour + size. */
export function Cloud({
  pos,
  col,
  size,
  base = 2,
  scale = 24,
  opacity = 1,
  fixed = false,
}: {
  pos: Float32Array;
  col: Float32Array;
  size: Float32Array;
  base?: number;
  scale?: number;
  opacity?: NumRef;
  fixed?: boolean;
}) {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    return g;
  }, [pos, col, size]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: CV,
        fragmentShader: CF,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uPx: { value: 1 }, uScale: { value: scale }, uBase: { value: base }, uOpacity: { value: 1 }, uFixed: { value: fixed ? 1 : 0 } },
      }),
    [base, scale, fixed]
  );
  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat]
  );
  useFrame(({ gl }) => {
    mat.uniforms.uPx.value = gl.getPixelRatio();
    mat.uniforms.uOpacity.value = typeof opacity === "number" ? opacity : opacity.current;
  });
  return <points geometry={geo} material={mat} frustumCulled={false} raycast={() => null} />;
}

const FV = /* glsl */ `
varying vec3 vN; varying vec3 vV;
void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
const FF = /* glsl */ `
uniform vec3 uColor; uniform float uStrength; uniform float uPower; uniform float uInner;
varying vec3 vN; varying vec3 vV;
void main(){
  float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), uPower);
  float a = f * uStrength + uInner * (1.0 - f);
  gl_FragColor = vec4(uColor * a, a);
}`;

/** Fresnel-rim sphere with a spring-driven scale (momentum on click). */
export function Fresnel({
  radius,
  color,
  strength = 0.6,
  power = 2.6,
  inner = 0,
  scaleTarget = 1,
  kick = 0,
  position,
  onClick,
  onPointerOver,
  onPointerOut,
}: {
  radius: number;
  color: string;
  strength?: number;
  power?: number;
  inner?: number;
  scaleTarget?: number;
  kick?: number;
  position?: [number, number, number];
  onClick?: (e: ThreeEvent<MouseEvent>) => void;
  onPointerOver?: (e: ThreeEvent<PointerEvent>) => void;
  onPointerOut?: (e: ThreeEvent<PointerEvent>) => void;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const sp = useRef(new Spring(1, 70, 8.5));
  const cur = useRef({ s: strength, i: inner });
  const uniforms = useMemo(
    () => ({ uColor: { value: new THREE.Color(color) }, uStrength: { value: strength }, uPower: { value: power }, uInner: { value: inner } }),
    [color, power] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    sp.current.impulse(6);
  }, [kick]);
  useFrame((_, dt) => {
    sp.current.target = scaleTarget;
    ref.current?.scale.setScalar(Math.max(0.05, sp.current.step(dt)));
    cur.current.s = damp(cur.current.s, strength, 8, dt);
    cur.current.i = damp(cur.current.i, inner, 8, dt);
    uniforms.uStrength.value = cur.current.s;
    uniforms.uInner.value = cur.current.i;
  });
  return (
    <mesh ref={ref} position={position} onClick={onClick} onPointerOver={onPointerOver} onPointerOut={onPointerOut}>
      <sphereGeometry args={[radius, 36, 24]} />
      <shaderMaterial
        vertexShader={FV}
        fragmentShader={FF}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

export function Label({ position, children, tone = "cyan" }: { position: [number, number, number]; children: ReactNode; tone?: "cyan" | "amber" | "violet" }) {
  const c = tone === "amber" ? "border-amber/40 text-amber" : tone === "violet" ? "border-nebula/60 text-[#cdb8ff]" : "border-cyan/35 text-ink/90";
  return (
    <Html position={position} center zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
      <div className={`whitespace-nowrap rounded-full border bg-void/75 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] ${c}`}>{children}</div>
    </Html>
  );
}

/** Seeded point on / in a sphere helper. */
export function sph(r: () => number, radius = 1, shell = false): [number, number, number] {
  const u = r() * 2 - 1;
  const t = r() * Math.PI * 2;
  const s = Math.sqrt(1 - u * u);
  const rad = shell ? radius : radius * Math.cbrt(r());
  return [rad * s * Math.cos(t), rad * u, rad * s * Math.sin(t)];
}
