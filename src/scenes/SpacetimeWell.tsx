/**
 * Interactive explanatory visualization of spacetime curvature around a compact mass.
 * Uses a Flamm's-paraboloid-inspired potential funnel w(r) = −α / sqrt(r² + ε²) with a
 * glowing radial/azimuthal coordinate grid and orbiting test particles.
 * Clearly labelled as an explanatory analogy — spacetime is 4D, not a literal rubber sheet.
 */
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { damp } from "@/lib/rng";
import { OrbitRig, type OrbitState } from "./orbit";

const GRID_V = /* glsl */ `
uniform float uMass;
uniform float uTime;
varying float vDepth;
varying vec2 vPos;
varying float vRadius;

void main() {
  vec2 p = position.xz;
  float r = length(p);
  float eps = 1.65;
  float well = -uMass * 5.2 / sqrt(r * r + eps * eps);
  // Subtle propagating wave ripple at large radii to show dynamic field continuity
  float ripple = sin(r * 0.65 - uTime * 0.9) * 0.045 * uMass * exp(-r * 0.08);
  vec3 displaced = vec3(p.x, well + ripple, p.y);
  vDepth = clamp(-well / 4.2, 0.0, 1.0);
  vPos = p;
  vRadius = r;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
}
`;

const GRID_F = /* glsl */ `
precision highp float;
uniform float uOpacity;
varying float vDepth;
varying vec2 vPos;
varying float vRadius;

void main() {
  // Cartesian coordinate grid with crisp anti-aliased lines
  vec2 grid = abs(fract(vPos * 0.45 - 0.5) - 0.5) / max(fwidth(vPos * 0.45), vec2(0.001));
  float cart = 1.0 - min(min(grid.x, grid.y), 1.0);

  // Subtle concentric rings
  float ringCoord = abs(fract(vRadius * 0.35 - 0.5) - 0.5) / max(fwidth(vRadius * 0.35), 0.001);
  float rings = (1.0 - min(ringCoord, 1.0)) * 0.42;

  float lines = max(cart * 0.85, rings);

  // Colour shifts from cool ice-blue in weak-field outer region to warm amber near horizon
  vec3 outerCol = vec3(0.45, 0.82, 1.0);
  vec3 midCol   = vec3(0.62, 0.52, 0.98);
  vec3 innerCol = vec3(1.0, 0.72, 0.34);
  vec3 col = mix(outerCol, midCol, smoothstep(0.08, 0.52, vDepth));
  col = mix(col, innerCol, smoothstep(0.45, 0.95, vDepth));

  float edgeFade = 1.0 - smoothstep(11.5, 16.0, vRadius);
  float surface = (0.04 + 0.16 * vDepth) * edgeFade;
  float lineAlpha = lines * (0.28 + 0.72 * vDepth) * edgeFade;

  float alpha = clamp(surface + lineAlpha, 0.0, 0.95) * uOpacity;
  gl_FragColor = vec4(col * (0.55 + lineAlpha * 1.15), alpha);
}
`;

const ORBITER_COUNT = 5;

export default function SpacetimeWell({
  mass = 1,
  orbit,
  active,
}: {
  mass: number;
  orbit: OrbitState;
  active: boolean;
}) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(34, 34, 128, 128);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);

  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: GRID_V,
        fragmentShader: GRID_F,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uMass: { value: mass },
          uTime: { value: 0 },
          uOpacity: { value: 0.95 },
        },
      }),
    []
  );

  const coreGeo = useMemo(() => new THREE.SphereGeometry(1, 32, 24), []);
  const coreMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#020308"),
      }),
    []
  );
  const rimGeo = useMemo(() => new THREE.RingGeometry(1.02, 1.32, 64), []);
  const rimMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#ffc16b"),
        transparent: true,
        opacity: 0.7,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  );

  const orbiterRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const orbiterGeo = useMemo(() => new THREE.SphereGeometry(0.18, 16, 12), []);
  const orbiterMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#a8ecff"),
      }),
    []
  );

  const orbits = useMemo(
    () => [
      { r: 4.4, phase: 0.4, speed: 1.0, ecc: 0.08 },
      { r: 6.2, phase: 2.1, speed: 0.68, ecc: 0.14 },
      { r: 8.1, phase: 3.8, speed: 0.48, ecc: 0.05 },
      { r: 10.2, phase: 5.0, speed: 0.34, ecc: 0.12 },
      { r: 12.1, phase: 1.2, speed: 0.25, ecc: 0.06 },
    ],
    []
  );

  const massSm = useRef(mass);
  const coreRef = useRef<THREE.Group>(null);
  const rimRef = useRef<THREE.Mesh>(null);
  const tRef = useRef(0);

  useEffect(() => {
    return () => {
      geo.dispose();
      mat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      rimGeo.dispose();
      rimMat.dispose();
      orbiterGeo.dispose();
      orbiterMat.dispose();
    };
  }, [geo, mat, coreGeo, coreMat, rimGeo, rimMat, orbiterGeo, orbiterMat]);

  useFrame(({ camera }, dt) => {
    massSm.current = damp(massSm.current, mass, 5, dt);
    const m = massSm.current;
    tRef.current += dt;
    mat.uniforms.uMass.value = m;
    mat.uniforms.uTime.value = tRef.current;

    const coreY = -m * 1.45;
    const coreScale = 0.65 + m * 0.45;
    if (coreRef.current) {
      coreRef.current.position.set(0, coreY, 0);
      coreRef.current.scale.setScalar(coreScale);
    }
    if (rimRef.current) {
      rimRef.current.quaternion.copy(camera.quaternion);
    }

    if (orbiterRef.current) {
      const eps = 1.65;
      for (let i = 0; i < ORBITER_COUNT; i++) {
        const o = orbits[i];
        const ang = o.phase + tRef.current * o.speed * Math.sqrt(Math.max(0.25, m));
        const rad = o.r * (1 + o.ecc * Math.cos(ang));
        const x = Math.cos(ang) * rad;
        const z = Math.sin(ang) * rad;
        const y = (-m * 5.2) / Math.sqrt(rad * rad + eps * eps) + 0.22;
        dummy.position.set(x, y, z);
        dummy.scale.setScalar(0.85 + 0.35 * (1 - i / ORBITER_COUNT));
        dummy.updateMatrix();
        orbiterRef.current.setMatrixAt(i, dummy.matrix);
      }
      orbiterRef.current.instanceMatrix.needsUpdate = true;
      orbiterRef.current.computeBoundingSphere();
    }
  });

  return (
    <group>
      <OrbitRig state={orbit} active={active} />
      <mesh geometry={geo} material={mat} raycast={() => null} />
      <group ref={coreRef} raycast={() => null}>
        <mesh geometry={coreGeo} material={coreMat} />
        <mesh ref={rimRef} geometry={rimGeo} material={rimMat} />
      </group>
      <instancedMesh
        ref={orbiterRef}
        args={[orbiterGeo, orbiterMat, ORBITER_COUNT]}
        frustumCulled={false}
        raycast={() => null}
      />
    </group>
  );
}
