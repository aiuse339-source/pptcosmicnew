/**
 * Inertial orbit controller shared by every interactive 3D exhibit.
 * Drag → angular velocity → damped coasting. Zoom is damped as well (buttons / slider /
 * Ctrl+wheel / pinch) so the page's own wheel navigation is never hijacked.
 */
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { clamp, damp } from "@/lib/rng";
import { settings } from "@/state/store";

export interface OrbitState {
  yaw: number;
  pitch: number;
  vyaw: number;
  vpitch: number;
  dist: number;
  goalDist: number;
  goalYaw: number | null;
  goalPitch: number | null;
  auto: number;
  lastTouch: number;
  dragging: boolean;
  target: [number, number, number];
  minDist: number;
  maxDist: number;
}

export function createOrbit(o: Partial<OrbitState> = {}): OrbitState {
  return {
    yaw: 0.6,
    pitch: 0.25,
    vyaw: 0,
    vpitch: 0,
    dist: 24,
    goalDist: 24,
    goalYaw: null,
    goalPitch: null,
    auto: 0.05,
    lastTouch: 0,
    dragging: false,
    target: [0, 0, 0],
    minDist: 8,
    maxDist: 44,
    ...o,
  };
}

export function useOrbit(opts: Partial<OrbitState> = {}) {
  const state = useMemo(() => createOrbit(opts), []); // eslint-disable-line react-hooks/exhaustive-deps
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let lx = 0;
    let ly = 0;
    let lt = 0;
    const move = (e: PointerEvent) => {
      const now = performance.now();
      const dx = e.clientX - lx;
      const dy = e.clientY - ly;
      const dtm = Math.max(1, now - lt) / 1000;
      lx = e.clientX;
      ly = e.clientY;
      lt = now;
      state.yaw -= dx * 0.0065;
      state.pitch = clamp(state.pitch + dy * 0.005, -1.45, 1.45);
      state.vyaw = clamp((-dx * 0.0065) / dtm, -5, 5);
      state.vpitch = clamp((dy * 0.005) / dtm, -3, 3);
      state.lastTouch = now;
    };
    const up = () => {
      state.dragging = false;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      el.style.cursor = "grab";
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      if ((e.target as HTMLElement).closest("button,input,[data-no-orbit]")) return;
      state.dragging = true;
      state.goalYaw = null;
      state.goalPitch = null;
      state.vyaw = 0;
      state.vpitch = 0;
      lx = e.clientX;
      ly = e.clientY;
      lt = performance.now();
      state.lastTouch = lt;
      el.style.cursor = "grabbing";
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
    };
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return; // plain wheel is reserved for page navigation
      e.preventDefault();
      state.goalDist = clamp(state.goalDist * (1 + e.deltaY * 0.004), state.minDist, state.maxDist);
      state.lastTouch = performance.now();
    };
    el.style.cursor = "grab";
    el.style.touchAction = "pan-y";
    el.addEventListener("pointerdown", down);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("wheel", wheel);
      up();
    };
  }, [state]);

  return { state, ref };
}

export function OrbitRig({ state, active = true }: { state: OrbitState; active?: boolean }) {
  const { camera } = useThree();
  useFrame((_, dt) => {
    const reduced = settings.get().reducedMotion;
    const s = state;
    if (!s.dragging) {
      s.yaw += s.vyaw * dt;
      s.pitch = clamp(s.pitch + s.vpitch * dt, -1.45, 1.45);
      const k = Math.exp(-dt * 2.2);
      s.vyaw *= k;
      s.vpitch *= k;
      if (active && s.auto && !reduced && performance.now() - s.lastTouch > 2500) s.yaw += s.auto * dt;
    }
    if (s.goalYaw !== null) {
      s.yaw = damp(s.yaw, s.goalYaw, 4, dt);
      s.vyaw = 0;
    }
    if (s.goalPitch !== null) {
      s.pitch = damp(s.pitch, s.goalPitch, 4, dt);
      s.vpitch = 0;
    }
    s.dist = damp(s.dist, s.goalDist, 5, dt);
    const [tx, ty, tz] = s.target;
    const cp = Math.cos(s.pitch);
    camera.position.set(tx + s.dist * cp * Math.sin(s.yaw), ty + s.dist * Math.sin(s.pitch), tz + s.dist * cp * Math.cos(s.yaw));
    camera.lookAt(tx, ty, tz);
  });
  return null;
}
