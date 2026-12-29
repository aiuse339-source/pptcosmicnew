import { useSyncExternalStore } from "react";

export function createStore<T extends object>(initial: T) {
  let state = initial;
  const subs = new Set<() => void>();
  const get = () => state;
  const set = (patch: Partial<T>) => {
    let changed = false;
    for (const k in patch) {
      if (!Object.is(patch[k], state[k])) {
        changed = true;
        break;
      }
    }
    if (!changed) return;
    state = { ...state, ...patch };
    subs.forEach((f) => f());
  };
  const subscribe = (f: () => void) => {
    subs.add(f);
    return () => {
      subs.delete(f);
    };
  };
  function use<S>(sel: (s: T) => S): S {
    return useSyncExternalStore(
      subscribe,
      () => sel(state),
      () => sel(state)
    );
  }
  return { get, set, subscribe, use };
}

export type Quality = "auto" | "high" | "medium" | "low" | "2d";
export type Tier = "high" | "medium" | "low" | "2d";

function detectWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

const hasWebGL = typeof document !== "undefined" ? detectWebGL() : false;

export const settings = createStore({
  quality: "auto" as Quality,
  tier: (hasWebGL ? "medium" : "2d") as Tier,
  reducedMotion: typeof matchMedia !== "undefined" ? matchMedia("(prefers-reduced-motion: reduce)").matches : false,
  sound: false,
  entered: false,
  webgl: hasWebGL,
  fullscreen: false,
  presentationMode: false,
  paused: false,
  glossaryTerm: null as string | null,
  overlay: null as null | "chapters" | "settings" | "help" | "audio" | "quiz",
});

export function setQuality(q: Quality) {
  const webgl = settings.get().webgl;
  if (q === "auto") settings.set({ quality: q, tier: webgl ? "medium" : "2d" });
  else settings.set({ quality: q, tier: !webgl ? "2d" : q });
}

export const tierParams = (t: Tier) =>
  ({
    high: { dpr: Math.min(1.5, typeof devicePixelRatio !== "undefined" ? devicePixelRatio : 1), fps: 60, scale: 1 },
    medium: { dpr: 1, fps: 60, scale: 0.62 },
    low: { dpr: 0.75, fps: 30, scale: 0.36 },
    "2d": { dpr: 1, fps: 30, scale: 0.3 },
  })[t];

/** Section navigation. `index` is the nearest section, `pq` is progress quantised to 0.1. */
export const nav = createStore({ index: 0, pq: 0 });

/** Mutable runtime values read inside render loops (no React re-render). */
export const rt = {
  p: 0,
  goTo: (_i: number) => {},
  next: () => {},
  prev: () => {},
};

export type SectionState = "active" | "near" | "far";
export function useSectionState(i: number): SectionState {
  return nav.use((s) => {
    const d = Math.abs(s.pq - i);
    return d < 0.4 ? "active" : d < 1.0 ? "near" : "far";
  });
}
export const useActive = (i: number) => useSectionState(i) === "active";
