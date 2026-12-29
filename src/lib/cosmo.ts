/**
 * Flat ΛCDM calculators. Parameters: Planck 2018 (Aghanim et al. 2020, A&A 641, A6),
 * TT,TE,EE+lowE+lensing+BAO column:  H0 = 67.66 km/s/Mpc, Ωm = 0.3111, ΩΛ = 0.6889.
 * Everything here is computed from theory — not observational data.
 */
export const H0 = 67.66;
export const OM = 0.3111;
export const OL = 0.6889;
const C_KMS = 299792.458;
const MPC_PER_GLY = 306.6014;
/** Hubble time 1/H0 in Gyr */
export const HUBBLE_GYR = 977.792 / H0;

const E = (z: number) => Math.sqrt(OM * Math.pow(1 + z, 3) + OL);

function simpson(f: (x: number) => number, a: number, b: number, n = 240) {
  if (b === a) return 0;
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}

export const comovingDistanceGly = (z: number) => ((C_KMS / H0) * simpson((x) => 1 / E(x), 0, z)) / MPC_PER_GLY;
export const lookbackGyr = (z: number) => HUBBLE_GYR * simpson((x) => 1 / ((1 + x) * E(x)), 0, z);
export const AGE_GYR = (2 / (3 * Math.sqrt(OL))) * Math.asinh(Math.sqrt(OL / OM)) * HUBBLE_GYR;

/** Scale factor a(t) for flat ΛCDM, a(today)=1. */
export const aLCDM = (tGyr: number) =>
  Math.pow(OM / OL, 1 / 3) * Math.pow(Math.sinh((1.5 * Math.sqrt(OL) * tGyr) / HUBBLE_GYR), 2 / 3);
/** Matter-only (Einstein–de Sitter) universe with the same H0 today, a(today)=1. */
export const aEdS = (tGyr: number) => Math.pow((1.5 * tGyr) / HUBBLE_GYR, 2 / 3);

const Ea = (a: number) => Math.sqrt(OM / (a * a * a) + OL);
/** Linear growth factor D(a), normalised to D(1)=1 (Heath 1977 integral). */
function growthRaw(a: number) {
  const integral = simpson((x) => 1 / Math.pow(x * Ea(x), 3), 1e-6, a, 400);
  return 2.5 * OM * Ea(a) * integral;
}
const D1 = growthRaw(1);
export const growthLCDM = (a: number) => growthRaw(a) / D1;
/** Normalised so that D → a in the matter-dominated past (directly comparable to D = a for matter-only). */
export const growthEarlyNorm = (a: number) => growthRaw(a);
/** In matter domination D ∝ a. */
export const growthEdS = (a: number) => a;

/** Redshift → scale factor. */
export const zToA = (z: number) => 1 / (1 + z);

/**
 * Universal void density profile functional form (Hamaus, Sutter & Wandelt 2014, PRL 112, 251302).
 * Parameter values here are ILLUSTRATIVE (typical orders of magnitude), x = r / r_v.
 */
export function voidProfile(x: number, dc = -0.8, rs = 0.9, alpha = 2.0, beta = 8.5) {
  return 1 + (dc * (1 - Math.pow(x / rs, alpha))) / (1 + Math.pow(x, beta));
}

export function fmtDistance(ly: number) {
  if (ly >= 1e9) return `${(ly / 1e9).toFixed(ly >= 1e10 ? 0 : 1)} billion ly`;
  if (ly >= 1e6) return `${(ly / 1e6).toFixed(ly >= 1e8 ? 0 : 1)} million ly`;
  if (ly >= 1e3) return `${(ly / 1e3).toFixed(0)},000 ly`.replace(/^(\d+),000/, (_m, n) => `${n},000`);
  return `${ly.toFixed(0)} ly`;
}
