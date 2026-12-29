/**
 * Zel'dovich approximation (Zel'dovich 1970, A&A 5, 84).
 *   x(q, D) = q + D · Ψ(q)
 * Ψ is built from a sum of plane waves with random phases. Density follows from the
 * Jacobian: ρ/ρ̄ = 1 / |det(I + D · ∂Ψ/∂q)|.  Overdense sheets → filaments → nodes form,
 * under-dense regions empty out into voids. This is an ILLUSTRATIVE model, not survey data.
 */
import { mulberry32 } from "./rng";

export type V3 = [number, number, number];

export interface Mode {
  kx: number;
  ky: number;
  kz: number;
  k: number;
  a: number;
  ph: number;
}

export function makeModes(count: number, seed: number, lamMin: number, lamMax: number, amp: number, tilt = 0.5): Mode[] {
  const r = mulberry32(seed);
  const out: Mode[] = [];
  for (let i = 0; i < count; i++) {
    const u = r() * 2 - 1;
    const t = r() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const lam = lamMin * Math.pow(lamMax / lamMin, r());
    const k = (2 * Math.PI) / lam;
    out.push({
      kx: s * Math.cos(t) * k,
      ky: s * Math.sin(t) * k,
      kz: u * k,
      k,
      a: amp * Math.sqrt(2 / count) * Math.pow(lam / lamMax, tilt),
      ph: r() * Math.PI * 2,
    });
  }
  return out;
}

/** 2-D periodic modes on the unit square (integer wave-numbers → seamless wrap). */
export function makeModes2D(count: number, seed: number, nMax: number, amp: number): Mode[] {
  const r = mulberry32(seed);
  const out: Mode[] = [];
  while (out.length < count) {
    const nx = Math.round((r() * 2 - 1) * nMax);
    const ny = Math.round((r() * 2 - 1) * nMax);
    const n = Math.hypot(nx, ny);
    if (n < 1 || n > nMax) continue;
    const k = 2 * Math.PI * n;
    out.push({
      kx: 2 * Math.PI * nx,
      ky: 2 * Math.PI * ny,
      kz: 0,
      k,
      a: amp * Math.sqrt(2 / count) * Math.pow(n, -0.4) * 1.6,
      ph: r() * Math.PI * 2,
    });
  }
  return out;
}

export interface FieldOut {
  px: number;
  py: number;
  pz: number;
  mxx: number;
  myy: number;
  mzz: number;
  mxy: number;
  mxz: number;
  myz: number;
}

export const newField = (): FieldOut => ({ px: 0, py: 0, pz: 0, mxx: 0, myy: 0, mzz: 0, mxy: 0, mxz: 0, myz: 0 });

export function evalField(modes: Mode[], x: number, y: number, z: number, o: FieldOut) {
  o.px = o.py = o.pz = o.mxx = o.myy = o.mzz = o.mxy = o.mxz = o.myz = 0;
  for (let i = 0; i < modes.length; i++) {
    const m = modes[i];
    const arg = m.kx * x + m.ky * y + m.kz * z + m.ph;
    const inv = m.a / (m.k * m.k);
    const s = Math.sin(arg) * inv;
    const c = Math.cos(arg) * inv;
    o.px += m.kx * s;
    o.py += m.ky * s;
    o.pz += m.kz * s;
    o.mxx += m.kx * m.kx * c;
    o.myy += m.ky * m.ky * c;
    o.mzz += m.kz * m.kz * c;
    o.mxy += m.kx * m.ky * c;
    o.mxz += m.kx * m.kz * c;
    o.myz += m.ky * m.kz * c;
  }
}

/** ρ/ρ̄ for displacement strength D, from the packed Jacobian entries. */
export function densityAt(f: FieldOut, D: number) {
  const a = 1 + D * f.mxx;
  const e = 1 + D * f.myy;
  const i = 1 + D * f.mzz;
  const b = D * f.mxy;
  const c = D * f.mxz;
  const d = D * f.myz;
  // symmetric 3x3 determinant
  const det = a * (e * i - d * d) - b * (b * i - d * c) + c * (b * d - e * c);
  return 1 / Math.max(Math.abs(det), 0.05);
}

export interface ZField {
  count: number;
  q: Float32Array;
  psi: Float32Array;
  ma: Float32Array; // mxx, myy, mzz
  mb: Float32Array; // mxy, mxz, myz
}

/** Jittered lattice of Lagrangian points with their displacement + Jacobian packed for GPU use. */
export function buildZField(modes: Mode[], n: V3, size: V3, center: V3, seed: number, jitter = 0.4): ZField {
  const r = mulberry32(seed);
  const count = n[0] * n[1] * n[2];
  const q = new Float32Array(count * 3);
  const psi = new Float32Array(count * 3);
  const ma = new Float32Array(count * 3);
  const mb = new Float32Array(count * 3);
  const f = newField();
  let i = 0;
  for (let ix = 0; ix < n[0]; ix++)
    for (let iy = 0; iy < n[1]; iy++)
      for (let iz = 0; iz < n[2]; iz++) {
        const x = center[0] + ((ix + 0.5 + jitter * (r() - 0.5)) / n[0] - 0.5) * size[0];
        const y = center[1] + ((iy + 0.5 + jitter * (r() - 0.5)) / n[1] - 0.5) * size[1];
        const z = center[2] + ((iz + 0.5 + jitter * (r() - 0.5)) / n[2] - 0.5) * size[2];
        evalField(modes, x, y, z, f);
        q[i * 3] = x;
        q[i * 3 + 1] = y;
        q[i * 3 + 2] = z;
        psi[i * 3] = f.px;
        psi[i * 3 + 1] = f.py;
        psi[i * 3 + 2] = f.pz;
        ma[i * 3] = f.mxx;
        ma[i * 3 + 1] = f.myy;
        ma[i * 3 + 2] = f.mzz;
        mb[i * 3] = f.mxy;
        mb[i * 3 + 1] = f.mxz;
        mb[i * 3 + 2] = f.myz;
        i++;
      }
  return { count, q, psi, ma, mb };
}

/** Evolved positions + density for CPU consumers (2D canvases, static 3D layers). */
export function evolve(z: ZField, D: number) {
  const pos = new Float32Array(z.count * 3);
  const rho = new Float32Array(z.count);
  const f = newField();
  for (let i = 0; i < z.count; i++) {
    pos[i * 3] = z.q[i * 3] + D * z.psi[i * 3];
    pos[i * 3 + 1] = z.q[i * 3 + 1] + D * z.psi[i * 3 + 1];
    pos[i * 3 + 2] = z.q[i * 3 + 2] + D * z.psi[i * 3 + 2];
    f.mxx = z.ma[i * 3];
    f.myy = z.ma[i * 3 + 1];
    f.mzz = z.ma[i * 3 + 2];
    f.mxy = z.mb[i * 3];
    f.mxz = z.mb[i * 3 + 1];
    f.myz = z.mb[i * 3 + 2];
    rho[i] = densityAt(f, D);
  }
  return { pos, rho };
}

/** Quality multipliers shared by every scene. */
export const TIER_SCALE = { high: 1, medium: 0.62, low: 0.36, "2d": 0.3 } as const;
