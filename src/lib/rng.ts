/** Seeded RNG + small math helpers shared across scenes. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gauss(r: () => number) {
  let u = 0;
  let v = 0;
  while (u === 0) u = r();
  while (v === 0) v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
/** Frame-rate independent exponential smoothing. */
export const damp = (cur: number, target: number, lambda: number, dt: number) =>
  lerp(cur, target, 1 - Math.exp(-lambda * dt));

/** Critically-tunable damped spring used for click momentum / inertia. */
export class Spring {
  value: number;
  vel = 0;
  target: number;
  constructor(value = 0, public k = 90, public c = 11) {
    this.value = value;
    this.target = value;
  }
  impulse(v: number) {
    this.vel += v;
  }
  step(dt: number) {
    const d = Math.min(dt, 0.033);
    const f = -this.k * (this.value - this.target) - this.c * this.vel;
    this.vel += f * d;
    this.value += this.vel * d;
    return this.value;
  }
}

export const fmt = (n: number, d = 0) =>
  n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
