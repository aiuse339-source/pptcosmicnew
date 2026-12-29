/**
 * Interactive cosmic-web model. Clusters, filaments and voids are separate selectable objects.
 * Clicking gives objects momentum: a damped spring "kick" on the object (scale + outward
 * depth push) and an angular impulse on the whole model, so everything coasts and settles.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import type { WebData } from "@/lib/web";
import { Spring, damp } from "@/lib/rng";
import { OrbitRig, type OrbitState } from "./orbit";
import { Fresnel, Label } from "./primitives";

export type WebSel = { type: "cluster" | "filament" | "void"; id: number } | null;
export type WebHi = "none" | "cluster" | "filament" | "void";
export interface WebLayers {
  galaxies: boolean;
  filaments: boolean;
  clusters: boolean;
  voids: boolean;
}

export const clusterName = (i: number) => `Cluster ${String.fromCharCode(65 + (i % 26))}`;
export const filamentName = (i: number) => `Filament ${i + 1}`;
export const voidName = (i: number) => `Void ${i + 1}`;

const GV = /* glsl */ `
attribute float aKind; attribute float aGid;
uniform float uPx; uniform float uSelKind; uniform float uSelId; uniform float uHiKind; uniform float uSlab; uniform float uShow; uniform float uTime;
varying vec3 vC; varying float vA;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  float sel = (abs(aKind - uSelKind) < 0.5 && abs(aGid - uSelId) < 0.5) ? 1.0 : 0.0;
  float hi = (abs(aKind - uHiKind) < 0.5) ? 1.0 : 0.0;
  float dim = (uSelKind > 0.5 && uSelKind < 2.5) ? mix(0.38, 1.0, sel) : 1.0;
  vec3 base = aKind > 1.5 ? vec3(1.0, 0.86, 0.6) : (aKind > 0.5 ? vec3(0.51, 0.91, 1.0) : vec3(0.5, 0.58, 0.82));
  float bright = aKind > 1.5 ? 0.9 : (aKind > 0.5 ? 0.75 : 0.42);
  float slab = smoothstep(uSlab, uSlab * 0.55, abs(position.z));
  vC = base * bright * dim * (1.0 + sel * 1.2 + hi * 0.7);
  vA = slab * uShow;
  float tw = 0.9 + 0.1 * sin(uTime * 2.0 + position.x * 5.0 + position.y * 3.0);
  float sz = (aKind > 1.5 ? 3.4 : (aKind > 0.5 ? 2.5 : 2.0)) * (1.0 + sel * 0.7 + hi * 0.45) * tw;
  gl_PointSize = clamp(sz * uPx * (26.0 / max(-mv.z, 1.0)), 1.0, 12.0 * uPx);
}`;
const GF = /* glsl */ `
varying vec3 vC; varying float vA;
void main(){ vec2 c = gl_PointCoord - 0.5; float a = exp(-dot(c, c) * 13.0);
  gl_FragColor = vec4(vC * vA * 1.5, a * vA); }`;

function Galaxies({ web, sel, hi, slabTarget, show }: { web: WebData; sel: WebSel; hi: WebHi; slabTarget: number; show: boolean }) {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(web.pos, 3));
    g.setAttribute("aKind", new THREE.BufferAttribute(web.kind, 1));
    g.setAttribute("aGid", new THREE.BufferAttribute(web.gid, 1));
    return g;
  }, [web]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: GV,
        fragmentShader: GF,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uPx: { value: 1 },
          uSelKind: { value: 0 },
          uSelId: { value: -1 },
          uHiKind: { value: -1 },
          uSlab: { value: 20 },
          uShow: { value: 1 },
          uTime: { value: 0 },
        },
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
  useFrame(({ gl, clock }, dt) => {
    const u = mat.uniforms;
    u.uPx.value = gl.getPixelRatio();
    u.uTime.value = clock.elapsedTime;
    u.uSelKind.value = sel ? (sel.type === "filament" ? 1 : sel.type === "cluster" ? 2 : 3) : 0;
    u.uSelId.value = sel ? sel.id : -1;
    u.uHiKind.value = hi === "filament" ? 1 : hi === "cluster" ? 2 : -1;
    u.uSlab.value = damp(u.uSlab.value, slabTarget, 3.5, dt);
    u.uShow.value = damp(u.uShow.value, show ? 1 : 0.0, 6, dt);
  });
  return <points geometry={geo} material={mat} frustumCulled={false} raycast={() => null} />;
}

function useCursor(hover: boolean) {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    if (!hover) return;
    const el = gl.domElement.parentElement?.parentElement ?? gl.domElement;
    const prev = el.style.cursor;
    el.style.cursor = "pointer";
    return () => {
      el.style.cursor = prev || "grab";
    };
  }, [hover, gl]);
}

function Filament({
  edge,
  selected,
  hi,
  onPick,
}: {
  edge: WebData["edges"][number];
  selected: boolean;
  hi: boolean;
  onPick: (e: ThreeEvent<MouseEvent>) => void;
}) {
  const geo = useMemo(
    () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge.pts.map((p) => new THREE.Vector3(...p))), 28, 0.3, 6, false),
    [edge]
  );
  useEffect(() => () => geo.dispose(), [geo]);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const [hov, setHov] = useState(false);
  useCursor(hov);
  const op = useRef(0.04);
  const pulse = useRef(new Spring(0, 60, 6));
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (selected) pulse.current.impulse(10);
  }, [selected]);
  useFrame((_, dt) => {
    const t = (selected ? 0.34 : hov ? 0.22 : hi ? 0.18 : 0.035) + Math.max(0, pulse.current.step(dt)) * 0.12;
    op.current = damp(op.current, t, 9, dt);
    if (mat.current) mat.current.opacity = op.current;
  });
  return (
    <mesh
      geometry={geo}
      onClick={(e) => {
        if (e.delta > 5) return;
        e.stopPropagation();
        onPick(e);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHov(true);
      }}
      onPointerOut={() => setHov(false)}
    >
      <meshBasicMaterial ref={mat} color="#83e8ff" transparent opacity={0.04} depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>
  );
}

function Cluster({
  node,
  selected,
  hi,
  onPick,
  name,
}: {
  node: WebData["nodes"][number];
  selected: boolean;
  hi: boolean;
  onPick: (e: ThreeEvent<MouseEvent>) => void;
  name: string;
}) {
  const g = useRef<THREE.Group>(null);
  const [hov, setHov] = useState(false);
  useCursor(hov);
  const sc = useRef(new Spring(1, 110, 8));
  const push = useRef(new Spring(0, 60, 7));
  const dir = useMemo(() => new THREE.Vector3(...node.pos).normalize(), [node]);
  const r = 0.5 * Math.sqrt(node.mass);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (selected) {
      sc.current.impulse(8);
      push.current.impulse(6);
    }
  }, [selected]);
  useFrame((_, dt) => {
    sc.current.target = selected ? 1.3 : hov ? 1.16 : hi ? 1.12 : 1;
    push.current.target = selected ? 0.3 : 0;
    const s = sc.current.step(dt);
    const p = push.current.step(dt);
    if (g.current) {
      g.current.scale.setScalar(Math.max(0.1, s));
      g.current.position.set(node.pos[0] + dir.x * p, node.pos[1] + dir.y * p, node.pos[2] + dir.z * p);
    }
  });
  return (
    <group ref={g} position={node.pos}>
      <mesh
        onClick={(e) => {
          if (e.delta > 5) return;
          e.stopPropagation();
          onPick(e);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHov(true);
        }}
        onPointerOut={() => setHov(false)}
      >
        <sphereGeometry args={[r * 1.7, 14, 10]} />
        <meshBasicMaterial color="#ffd9a0" transparent opacity={selected ? 0.22 : 0.09} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh raycast={() => null}>
        <sphereGeometry args={[r * 0.5, 14, 10]} />
        <meshBasicMaterial color={selected ? "#fff4dd" : "#ffe3b0"} />
      </mesh>
      {selected && <Label position={[0, r * 2.4, 0]} tone="amber">{name}</Label>}
    </group>
  );
}

function VoidBubble({
  v,
  selected,
  hi,
  onPick,
  name,
}: {
  v: WebData["voids"][number];
  selected: boolean;
  hi: boolean;
  onPick: (e: ThreeEvent<MouseEvent>) => void;
  name: string;
}) {
  const [hov, setHov] = useState(false);
  useCursor(hov);
  const [kick, setKick] = useState(0);
  const ripple = useRef<THREE.Mesh>(null);
  const rt = useRef(1);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (selected) {
      setKick((k) => k + 1);
      rt.current = 0;
    }
  }, [selected]);
  useFrame((_, dt) => {
    const m = ripple.current;
    if (!m) return;
    if (rt.current < 1) {
      rt.current = Math.min(1, rt.current + dt / 1.3);
      const e = 1 - Math.pow(1 - rt.current, 3);
      m.visible = true;
      m.scale.setScalar(1 + e * 0.85);
      (m.material as THREE.MeshBasicMaterial).opacity = (1 - rt.current) * 0.5;
    } else m.visible = false;
  });
  return (
    <group position={v.pos}>
      <Fresnel
        radius={v.radius}
        color={selected ? "#a98bff" : "#7050b8"}
        strength={selected ? 1.5 : hov ? 1.1 : hi ? 0.95 : 0.6}
        inner={selected ? 0.06 : hov ? 0.035 : hi ? 0.03 : 0.008}
        scaleTarget={selected ? 1.22 : hov ? 1.04 : 1}
        kick={kick}
        onClick={(e) => {
          if (e.delta > 5) return;
          e.stopPropagation();
          onPick(e);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHov(true);
        }}
        onPointerOut={() => setHov(false)}
      />
      <mesh ref={ripple} visible={false} raycast={() => null}>
        <sphereGeometry args={[v.radius, 18, 12]} />
        <meshBasicMaterial color="#b79bff" wireframe transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      {selected && <Label position={[0, v.radius * 1.15, 0]} tone="violet">{name}</Label>}
    </group>
  );
}

export interface CosmicWebModelProps {
  web: WebData;
  orbit: OrbitState;
  layers: WebLayers;
  hi: WebHi;
  sel: WebSel;
  onSelect: (s: WebSel) => void;
  view: "volume" | "slice";
  active: boolean;
}

export default function CosmicWebModel({ web, orbit, layers, hi, sel, onSelect, view, active }: CosmicWebModelProps) {
  useEffect(() => {
    if (view === "slice") {
      orbit.goalYaw = 0;
      orbit.goalPitch = 0;
      orbit.vyaw = 0;
      orbit.vpitch = 0;
    } else {
      orbit.goalYaw = null;
      orbit.goalPitch = null;
    }
  }, [view, orbit]);

  const kick = (e: ThreeEvent<MouseEvent>) => {
    // angular impulse from where the click landed — the model keeps drifting and slowly settles
    orbit.vyaw += (e.point.x >= 0 ? -1 : 1) * 0.9;
    orbit.vpitch += (e.point.y >= 0 ? 1 : -1) * 0.25;
    orbit.lastTouch = performance.now();
  };
  const pick = (s: NonNullable<WebSel>) => (e: ThreeEvent<MouseEvent>) => {
    kick(e);
    onSelect(sel && sel.type === s.type && sel.id === s.id ? null : s);
  };

  return (
    <group onPointerMissed={() => sel && onSelect(null)}>
      <OrbitRig state={orbit} active={active} />
      <Galaxies web={web} sel={sel} hi={hi} slabTarget={view === "slice" ? 1.4 : 24} show={layers.galaxies} />
      {layers.filaments &&
        web.edges.map((e, i) => (
          <Filament key={i} edge={e} selected={sel?.type === "filament" && sel.id === i} hi={hi === "filament"} onPick={pick({ type: "filament", id: i })} />
        ))}
      {layers.clusters &&
        web.nodes.map((n, i) => (
          <Cluster key={i} node={n} name={clusterName(i)} selected={sel?.type === "cluster" && sel.id === i} hi={hi === "cluster"} onPick={pick({ type: "cluster", id: i })} />
        ))}
      {layers.voids &&
        web.voids.map((v, i) => (
          <VoidBubble key={i} v={v} name={voidName(i)} selected={sel?.type === "void" && sel.id === i} hi={hi === "void"} onPick={pick({ type: "void", id: i })} />
        ))}
    </group>
  );
}
