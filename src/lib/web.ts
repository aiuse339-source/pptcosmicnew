/**
 * Explicit, selectable cosmic-web model: clusters (nodes) joined by filaments, with the
 * emptiest regions between them identified as voids. Illustrative geometry — not survey data.
 */
import { gauss, mulberry32 } from "./rng";
import type { V3 } from "./zeldovich";

export interface WebNode {
  pos: V3;
  mass: number;
}
export interface WebEdge {
  a: number;
  b: number;
  ctrl: V3;
  length: number;
  pts: V3[];
}
export interface WebVoid {
  pos: V3;
  radius: number;
}
export interface WebData {
  nodes: WebNode[];
  edges: WebEdge[];
  voids: WebVoid[];
  count: number;
  pos: Float32Array;
  kind: Float32Array; // 0 field, 1 filament, 2 cluster
  gid: Float32Array; // edge / node index, -1 for field
}

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const bez = (a: V3, c: V3, b: V3, t: number): V3 => {
  const u = 1 - t;
  return [
    u * u * a[0] + 2 * u * t * c[0] + t * t * b[0],
    u * u * a[1] + 2 * u * t * c[1] + t * t * b[1],
    u * u * a[2] + 2 * u * t * c[2] + t * t * b[2],
  ];
};

export function buildWeb(seed = 11, budget = 1): WebData {
  const r = mulberry32(seed);
  const R = 9;
  const nodes: WebNode[] = [];
  let tries = 0;
  while (nodes.length < 15 && tries++ < 4000) {
    const u = r() * 2 - 1;
    const t = r() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const rad = R * Math.cbrt(r());
    const p: V3 = [rad * s * Math.cos(t), rad * u * 0.85, rad * s * Math.sin(t)];
    if (nodes.every((n) => dist(n.pos, p) > 3.7)) nodes.push({ pos: p, mass: 0.55 + r() * 0.85 });
  }

  const edges: WebEdge[] = [];
  const seen = new Set<string>();
  nodes.forEach((n, i) => {
    const ds = nodes
      .map((m, j) => ({ j, d: j === i ? Infinity : dist(n.pos, m.pos) }))
      .sort((x, y) => x.d - y.d);
    ds.slice(0, 3).forEach((o, k) => {
      if (k === 2 && o.d > 7.6) return;
      const a = Math.min(i, o.j);
      const b = Math.max(i, o.j);
      const key = `${a}-${b}`;
      if (seen.has(key)) return;
      seen.add(key);
      const pa = nodes[a].pos;
      const pb = nodes[b].pos;
      const ctrl: V3 = [
        (pa[0] + pb[0]) / 2 + gauss(r) * 0.8,
        (pa[1] + pb[1]) / 2 + gauss(r) * 0.8,
        (pa[2] + pb[2]) / 2 + gauss(r) * 0.8,
      ];
      const pts: V3[] = [];
      for (let s = 0; s <= 24; s++) pts.push(bez(pa, ctrl, pb, s / 24));
      edges.push({ a, b, ctrl, length: dist(pa, pb), pts });
    });
  });

  // voids = largest empty spheres away from every filament sample and cluster
  const samples: V3[] = [];
  edges.forEach((e) => e.pts.forEach((p) => samples.push(p)));
  nodes.forEach((n) => samples.push(n.pos));
  const cands: { p: V3; md: number }[] = [];
  for (let i = 0; i < 1800; i++) {
    const u = r() * 2 - 1;
    const t = r() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const rad = R * 0.95 * Math.cbrt(r());
    const p: V3 = [rad * s * Math.cos(t), rad * u * 0.85, rad * s * Math.sin(t)];
    let md = Infinity;
    for (let j = 0; j < samples.length; j++) {
      const d = dist(p, samples[j]);
      if (d < md) md = d;
    }
    cands.push({ p, md });
  }
  cands.sort((a, b) => b.md - a.md);
  const voids: WebVoid[] = [];
  for (const c of cands) {
    if (voids.length >= 6 || c.md < 1.7) break;
    const rad = c.md * 0.92;
    if (voids.every((v) => dist(v.pos, c.p) > (v.radius + rad) * 0.85)) voids.push({ pos: c.p, radius: rad });
  }

  const P: number[] = [];
  const K: number[] = [];
  const G: number[] = [];
  edges.forEach((e, ei) => {
    const n = Math.round(e.length * 58 * budget);
    for (let i = 0; i < n; i++) {
      const t = r();
      const c = bez(nodes[e.a].pos, e.ctrl, nodes[e.b].pos, t);
      const sig = 0.1 + 0.12 * Math.sin(Math.PI * t);
      P.push(c[0] + gauss(r) * sig, c[1] + gauss(r) * sig, c[2] + gauss(r) * sig);
      K.push(1);
      G.push(ei);
    }
  });
  nodes.forEach((nd, ni) => {
    const n = Math.round(115 * nd.mass * budget);
    const s = 0.42 * Math.sqrt(nd.mass);
    for (let i = 0; i < n; i++) {
      P.push(nd.pos[0] + gauss(r) * s, nd.pos[1] + gauss(r) * s, nd.pos[2] + gauss(r) * s);
      K.push(2);
      G.push(ni);
    }
  });
  const nField = Math.round(560 * budget);
  let placed = 0;
  let guard = 0;
  while (placed < nField && guard++ < nField * 20) {
    const u = r() * 2 - 1;
    const t = r() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const rad = R * 1.12 * Math.cbrt(r());
    const p: V3 = [rad * s * Math.cos(t), rad * u * 0.85, rad * s * Math.sin(t)];
    const inVoid = voids.some((v) => dist(v.pos, p) < v.radius);
    if (inVoid && r() > 0.035) continue; // a few sparse void galaxies survive
    P.push(p[0], p[1], p[2]);
    K.push(0);
    G.push(-1);
    placed++;
  }

  return {
    nodes,
    edges,
    voids,
    count: K.length,
    pos: new Float32Array(P),
    kind: new Float32Array(K),
    gid: new Float32Array(G),
  };
}
