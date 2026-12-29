/**
 * Lazy 3D host: mounts a <Canvas> only when its section is active or adjacent, pauses it when
 * merely adjacent, disposes it (GL context released) when far away, honours the quality tier
 * and falls back to a lightweight 2D schematic if WebGL is unavailable or disabled.
 */
import { Component, Suspense, useEffect, useMemo, type ReactNode } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { buildWeb } from "@/lib/web";
import { useCanvasLoop } from "@/lib/hooks";
import { pointer } from "@/lib/pointer";
import { mulberry32 } from "@/lib/rng";
import { rt, settings, tierParams, useSectionState } from "@/state/store";
import { cn } from "@/utils/cn";

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { err: boolean }> {
  state = { err: false };
  static getDerivedStateFromError() {
    return { err: true };
  }
  componentDidCatch(e: unknown) {
    console.warn("3D scene failed, using 2D fallback", e);
  }
  render() {
    return this.state.err ? this.props.fallback : this.props.children;
  }
}

function Limiter({ fps, active }: { fps: number; active: boolean }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    if (!active) return;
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
  }, [fps, active, invalidate]);
  return null;
}

/** Generic rotating 2D projection of the cosmic web (used when 3D is off / unsupported). */
export function Fallback2D({ caption = "Simplified 2D view — 3D rendering is disabled in the current quality mode." }: { caption?: string }) {
  const web = useMemo(() => buildWeb(11, 0.5), []);
  const rot = useMemo(() => ({ a: 0.6 }), []);
  const ref = useCanvasLoop(({ ctx, w, h, dt }) => {
    rot.a += dt * 0.12 + pointer.nx * dt * 0.2;
    ctx.clearRect(0, 0, w, h);
    const s = Math.min(w, h) / 24;
    const ca = Math.cos(rot.a);
    const sa = Math.sin(rot.a);
    ctx.fillStyle = "rgba(112,80,184,0.10)";
    ctx.strokeStyle = "rgba(179,155,255,0.35)";
    ctx.setLineDash([4, 5]);
    for (const v of web.voids) {
      const x = v.pos[0] * ca + v.pos[2] * sa;
      ctx.beginPath();
      ctx.arc(w / 2 + x * s, h / 2 + v.pos[1] * s, v.radius * s, 0, 7);
      ctx.fill();
      ctx.stroke();
    }
    ctx.setLineDash([]);
    for (let i = 0; i < web.count; i++) {
      const x = web.pos[i * 3] * ca + web.pos[i * 3 + 2] * sa;
      const z = -web.pos[i * 3] * sa + web.pos[i * 3 + 2] * ca;
      const k = web.kind[i];
      ctx.fillStyle = k === 2 ? "rgba(255,224,170,0.9)" : k === 1 ? "rgba(131,232,255,0.75)" : "rgba(160,170,210,0.45)";
      const sz = (k === 2 ? 1.8 : 1.1) * (1 + z * 0.02);
      ctx.fillRect(w / 2 + x * s, h / 2 + web.pos[i * 3 + 1] * s, sz, sz);
    }
  }, true);
  return (
    <div className="relative h-full w-full">
      <canvas ref={ref} className="h-full w-full" />
      <div className="absolute bottom-2 left-3 right-3 font-mono text-[9.5px] tracking-wide text-ink/45">{caption}</div>
    </div>
  );
}

/** Whole-page background when WebGL is not available. */
export function StarField2D() {
  const stars = useMemo(() => {
    const r = mulberry32(5);
    return Array.from({ length: 420 }, () => ({ x: r(), y: r(), z: 0.2 + r() * 0.8, b: 0.3 + r() * 0.7 }));
  }, []);
  const ref = useCanvasLoop(({ ctx, w, h }) => {
    ctx.clearRect(0, 0, w, h);
    const off = rt.p * 0.06;
    for (const s of stars) {
      const x = (s.x * w + pointer.nx * s.z * 18 + w) % w;
      const y = (((s.y - off * s.z) % 1) + 1) % 1 * h + pointer.ny * s.z * -12;
      ctx.fillStyle = `rgba(200,225,255,${s.b * 0.7})`;
      ctx.fillRect(x, y, s.z * 1.8, s.z * 1.8);
    }
  }, true);
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}

export function SceneBox({
  index,
  children,
  className,
  caption,
  fallback,
  camera = { fov: 45, position: [0, 0, 24] },
}: {
  index: number;
  children: ReactNode;
  className?: string;
  caption?: string;
  fallback?: ReactNode;
  camera?: { fov: number; position: [number, number, number] };
}) {
  const st = useSectionState(index);
  const tier = settings.use((s) => s.tier);
  const tp = tierParams(tier);
  const fb = fallback ?? <Fallback2D caption={caption} />;
  if (tier === "2d") {
    return (
      <div className={cn("relative", className)}>
        {fb}
      </div>
    );
  }
  return (
    <div className={cn("relative", className)}>
      {st !== "far" && (
        <Boundary fallback={<div className="relative h-full w-full">{fallback ?? <Fallback2D caption="3D scene unavailable on this device — showing a 2D schematic." />}</div>}>
          <Suspense fallback={<div className="absolute inset-0 grid place-items-center font-mono text-[10px] tracking-[0.2em] text-ink/40">LOADING SCENE…</div>}>
            <Canvas
              className="!absolute inset-0"
              dpr={tp.dpr}
              frameloop={st === "active" && tp.fps >= 60 ? "always" : "demand"}
              camera={camera}
              gl={{ antialias: tier === "high", alpha: true, powerPreference: "default" }}
              onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
            >
              {tp.fps < 60 && <Limiter fps={tp.fps} active={st === "active"} />}
              <Suspense fallback={null}>{children}</Suspense>
            </Canvas>
          </Suspense>
        </Boundary>
      )}
    </div>
  );
}
