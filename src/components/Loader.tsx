/**
 * Cinematic documentary-style introduction sequence:
 * 1. Pure black screen
 * 2. Optional ambient soundtrack fades in on user start
 * 3. Distant stars gradually emerge
 * 4. A spiral galaxy forms in the deep field
 * 5. Camera pulls slowly backward
 * 6. Cosmic web filaments reveal across the sky
 * 7. Camera drifts toward a vast cosmic void
 * 8. Dramatic transition into a lensed black hole
 * 9. Title & subtitle reveal — skippable anytime
 */
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BeamButton } from "@/components/ui";
import { mulberry32 } from "@/lib/rng";
import { settings } from "@/state/store";
import { startAudio } from "@/audio/ambient";

const SCENES = [
  { id: "01 / 07", label: "THE VOID", line: "In the beginning, silence." },
  { id: "02 / 07", label: "THE FIRST LIGHT", line: "Stars emerge across the deep field." },
  { id: "03 / 07", label: "THE GALAXY", line: "A single spiral turns in isolation." },
  { id: "04 / 07", label: "THE COSMIC WEB", line: "Filaments of matter span millions of light-years." },
  { id: "05 / 07", label: "THE GREAT EMPTINESS", line: "Between them yawn the cosmic voids." },
  { id: "06 / 07", label: "THE ABYSS", line: "Where gravity bends even light into a ring." },
  { id: "07 / 07", label: "THE TITLE", line: "Holes in Space" },
] as const;

const SEQ_DURATION = 9.2; // concise, atmospheric documentary pacing

interface Star {
  x: number;
  y: number;
  z: number;
  s: number;
  b: number;
  warm: boolean;
}
interface WebNode {
  x: number;
  y: number;
  r: number;
  s: number;
}

export default function Loader({ onEnter }: { onEnter: (sound: boolean) => void }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const tRef = useRef(0);
  const [ready, setReady] = useState(false);
  const [started, setStarted] = useState(false);
  const [soundChosen, setSoundChosen] = useState(false);
  const [showTitle, setShowTitle] = useState(false);
  const [captionIdx, setCaptionIdx] = useState(0);
  const [exiting, setExiting] = useState(false);

  // Preload fonts & 3D World bundle
  useEffect(() => {
    let alive = true;
    const fonts = Promise.race([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise((r) => setTimeout(r, 1800)),
    ]);
    const world =
      settings.get().tier === "2d"
        ? Promise.resolve()
        : import("@/scenes/World").catch(() => null);
    Promise.all([fonts, world]).then(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);

  // Begin intro automatically if reduced-motion, or smoothly after brief black opening
  useEffect(() => {
    if (settings.get().reducedMotion) {
      tRef.current = SEQ_DURATION;
      setShowTitle(true);
      setCaptionIdx(SCENES.length - 1);
      setStarted(true);
    }
  }, []);

  const launchIntro = (withSound: boolean) => {
    setSoundChosen(withSound);
    setStarted(true);
    if (withSound) {
      settings.set({ sound: true });
      startAudio();
    }
  };

  const finishAndEnter = (withSound?: boolean) => {
    if (exiting) return;
    setExiting(true);
    const snd = withSound ?? soundChosen;
    setTimeout(() => onEnter(snd), 420);
  };

  // Cinematic 2D Canvas sequence (smooth on integrated GPUs & mobile)
  useEffect(() => {
    const canvas = cv.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const r = mulberry32(1337);
    const stars: Star[] = Array.from({ length: 460 }, () => ({
      x: (r() - 0.5) * 2.2,
      y: (r() - 0.5) * 2.2,
      z: 0.25 + r() * 0.75,
      s: 0.5 + Math.pow(r(), 2.2) * 2.0,
      b: 0.35 + r() * 0.65,
      warm: r() < 0.22,
    }));

    const spiral: { a: number; rad: number; s: number; warm: boolean }[] = Array.from(
      { length: 420 },
      (_, i) => {
        const arm = i % 2;
        const rad = Math.pow(r(), 0.75);
        const a = arm * Math.PI + rad * 4.4 + (r() - 0.5) * (0.45 + rad * 0.45);
        return { a, rad, s: 0.6 + r() * 1.4, warm: rad < 0.22 || r() < 0.2 };
      }
    );

    const nodes: WebNode[] = Array.from({ length: 95 }, () => {
      const a = r() * Math.PI * 2;
      const rad = 0.22 + Math.pow(r(), 0.75) * 0.68;
      return { x: Math.cos(a) * rad, y: Math.sin(a) * rad * 0.72, r: rad, s: 0.8 + r() * 1.9 };
    });
    const edges: [number, number][] = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if (Math.hypot(nodes[i].x - nodes[j].x, (nodes[i].y - nodes[j].y) / 0.72) < 0.21) {
          edges.push([i, j]);
        }
      }
    }

    let W = 0;
    let H = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const ss = (a: number, b: number, x: number) => {
      const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
      return k * k * (3 - 2 * k);
    };

    let id = 0;
    let last = performance.now();
    let titleShown = false;
    let lastCap = -1;

    const loop = (now: number) => {
      id = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      if (started && tRef.current < SEQ_DURATION) {
        tRef.current = Math.min(SEQ_DURATION, tRef.current + dt);
      }
      const T = tRef.current;

      // Update 7-scene index & title trigger sparingly
      const cap =
        T < 1.15 ? 0 : T < 2.45 ? 1 : T < 3.9 ? 2 : T < 5.35 ? 3 : T < 6.75 ? 4 : T < 8.15 ? 5 : 6;
      if (cap !== lastCap) {
        lastCap = cap;
        setCaptionIdx(cap);
      }
      if (T >= 8.2 && !titleShown) {
        titleShown = true;
        setShowTitle(true);
      }

      ctx.fillStyle = "#020308";
      ctx.fillRect(0, 0, W, H);
      const cx = W / 2;
      const cy = H / 2;
      const minD = Math.min(W, H);

      // Phase opacities across timeline (0..9.2s)
      const starOp = started ? ss(0.4, 2.2, T) * (1 - 0.35 * ss(7.2, 8.6, T)) : 0.14;
      const galOp = ss(1.6, 2.9, T) * (1 - ss(4.5, 5.7, T));
      const galScale = minD * (0.28 * (1 - 0.72 * ss(3.0, 5.5, T)));
      const webOp = ss(3.8, 5.3, T) * (1 - ss(7.0, 8.1, T));
      const voidPull = 1 + ss(5.2, 7.6, T) * 1.45;
      const bhOp = ss(6.8, 8.2, T);

      ctx.globalCompositeOperation = "lighter";

      // Distant stars (with subtle slow drift)
      for (const s of stars) {
        const px = cx + s.x * W * 0.55 * (1 + ss(3.0, 7.2, T) * 0.12 * s.z);
        const py = cy + s.y * H * 0.55 * (1 + ss(3.0, 7.2, T) * 0.12 * s.z);
        const a = s.b * starOp;
        if (a <= 0.01) continue;
        ctx.fillStyle = s.warm
          ? `rgba(255,222,180,${a})`
          : `rgba(210,230,255,${a})`;
        ctx.fillRect(px, py, s.s, s.s);
      }

      // Spiral galaxy
      if (galOp > 0.01) {
        const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, galScale * 0.55);
        glow.addColorStop(0, `rgba(255,245,225,${galOp * 0.55})`);
        glow.addColorStop(0.35, `rgba(131,200,255,${galOp * 0.22})`);
        glow.addColorStop(1, "rgba(112,80,184,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, galScale * 0.55, 0, Math.PI * 2);
        ctx.fill();

        const rot = now * 0.00018;
        for (const p of spiral) {
          const ang = p.a + rot;
          const x = cx + Math.cos(ang) * p.rad * galScale;
          const y = cy + Math.sin(ang) * p.rad * galScale * 0.42;
          ctx.fillStyle = p.warm
            ? `rgba(255,220,165,${galOp * (1 - p.rad * 0.5) * 0.9})`
            : `rgba(155,215,255,${galOp * (1 - p.rad * 0.45) * 0.78})`;
          ctx.beginPath();
          ctx.arc(x, y, p.s, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Cosmic web + central void
      if (webOp > 0.01) {
        const sc = minD * 0.95 * voidPull;
        ctx.lineWidth = 1;
        for (const [i, j] of edges) {
          const A = nodes[i];
          const B = nodes[j];
          ctx.strokeStyle = `rgba(131,232,255,${webOp * 0.25})`;
          ctx.beginPath();
          ctx.moveTo(cx + A.x * sc, cy + A.y * sc);
          ctx.lineTo(cx + B.x * sc, cy + B.y * sc);
          ctx.stroke();
        }
        for (const n of nodes) {
          ctx.fillStyle = `rgba(235,244,255,${webOp * 0.85})`;
          ctx.beginPath();
          ctx.arc(cx + n.x * sc, cy + n.y * sc, n.s, 0, Math.PI * 2);
          ctx.fill();
        }
        // Subtle void halo
        const vr = minD * 0.2 * voidPull;
        const vg = ctx.createRadialGradient(cx, cy, vr * 0.4, cx, cy, vr * 1.1);
        vg.addColorStop(0, "rgba(2,3,8,0)");
        vg.addColorStop(0.82, `rgba(131,232,255,${webOp * 0.14})`);
        vg.addColorStop(1, "rgba(112,80,184,0)");
        ctx.fillStyle = vg;
        ctx.beginPath();
        ctx.arc(cx, cy, vr * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Dramatic black-hole reveal (lensed halo + Doppler-brightened disk + shadow)
      if (bhOp > 0.01) {
        const R = minD * (0.095 + 0.025 * bhOp);
        const halo = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 4.2);
        halo.addColorStop(0, `rgba(255,180,95,${bhOp * 0.45})`);
        halo.addColorStop(0.32, `rgba(180,85,40,${bhOp * 0.18})`);
        halo.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, W, H);

        // Tilted accretion disk ellipse
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-0.14);
        ctx.scale(1, 0.26);
        const disk = ctx.createRadialGradient(0, 0, R * 1.15, 0, 0, R * 3.1);
        disk.addColorStop(0, `rgba(255,248,230,${bhOp * 0.85})`);
        disk.addColorStop(0.35, `rgba(255,175,85,${bhOp * 0.55})`);
        disk.addColorStop(1, "rgba(255,80,20,0)");
        ctx.fillStyle = disk;
        ctx.beginPath();
        ctx.arc(0, 0, R * 3.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Lensed far-side arc over top & under bottom
        ctx.strokeStyle = `rgba(255,220,165,${bhOp * 0.72})`;
        ctx.lineWidth = Math.max(1.8, R * 0.11);
        ctx.beginPath();
        ctx.arc(cx, cy, R * 1.18, Math.PI * 1.06, Math.PI * 1.94);
        ctx.stroke();

        ctx.strokeStyle = `rgba(255,190,120,${bhOp * 0.35})`;
        ctx.lineWidth = Math.max(1, R * 0.06);
        ctx.beginPath();
        ctx.arc(cx, cy, R * 1.14, Math.PI * 0.12, Math.PI * 0.88);
        ctx.stroke();

        // Event horizon shadow
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = "#000003";
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.fill();

        // Crisp photon ring
        ctx.strokeStyle = `rgba(255,238,210,${bhOp * 0.88})`;
        ctx.lineWidth = Math.max(1.2, R * 0.045);
        ctx.beginPath();
        ctx.arc(cx, cy, R * 1.03, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.globalCompositeOperation = "source-over";
    };

    id = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", resize);
    };
  }, [started]);

  return (
    <motion.div
      className="fixed inset-0 z-[60] bg-[#020307]"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.9, ease: "easeInOut" }}
    >
      <canvas ref={cv} className="absolute inset-0 h-full w-full" aria-hidden />
      {/* subtle cinematic letterbox framing */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[7svh] bg-gradient-to-b from-[#020307] to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[10svh] bg-gradient-to-t from-[#020307] to-transparent" />

      {/* Initial autoplay-safe start screen */}
      <AnimatePresence mode="wait">
        {!started && (
          <motion.div
            key="start"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
          >
            <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-ink/42">
              A Five-Act Scientific Documentary
            </div>
            <h1 className="display mt-5 text-[clamp(36px,7vw,92px)] text-ink">
              HOLES IN SPACE
            </h1>
            <p className="mt-4 max-w-[640px] font-mono text-[10.5px] uppercase tracking-[0.24em] text-ink/65 sm:text-[11.5px]">
              The voids, the abyss, and the mysteries of our universe.
            </p>
            <p className="mt-3 max-w-[520px] text-[13px] font-light tracking-[0.04em] text-ink/42">
              The universe is not empty. It is full of mysteries.
            </p>
            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
              <BeamButton onClick={() => launchIntro(true)}>
                Start Experience
              </BeamButton>
              <button
                type="button"
                onClick={() => launchIntro(false)}
                className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink/48 transition-colors hover:text-ink"
              >
                Enter silently
              </button>
            </div>
            <p className="mt-7 font-mono text-[9.5px] tracking-[0.14em] text-ink/30">
              Ambient soundtrack starts only after interaction.
            </p>
          </motion.div>
        )}

        {/* Active documentary sequence */}
        {started && (
          <motion.div
            key="seq"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
          >
            {/* Scene index indicator top-left */}
            {!showTitle && (
              <div className="pointer-events-none absolute left-6 top-6 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.22em] text-ink/48 sm:left-8 sm:top-7">
                <span className="tabular-nums text-ink/78">{SCENES[captionIdx].id}</span>
                <span className="h-px w-6 bg-white/20" />
                <span>{SCENES[captionIdx].label}</span>
              </div>
            )}

            {/* Skip Intro control */}
            {!showTitle && (
              <button
                type="button"
                onClick={() => {
                  tRef.current = SEQ_DURATION;
                  setShowTitle(true);
                  setCaptionIdx(SCENES.length - 1);
                }}
                className="absolute right-6 top-6 rounded-sm border border-white/14 bg-void/72 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-ink/68 transition-colors hover:border-white/35 hover:text-ink sm:right-8 sm:top-7"
              >
                Skip Opening
              </button>
            )}

            {/* Final Title Reveal */}
            {showTitle ? (
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.0, ease: [0.2, 0.8, 0.2, 1] }}
                className="flex flex-col items-center"
              >
                <div className="mb-4 font-mono text-[10px] uppercase tracking-[0.28em] text-[#e8b06d]/80">
                  07 / 07 · The Title
                </div>
                <h1 className="display text-[clamp(38px,7.5vw,98px)] text-ink">
                  HOLES IN SPACE
                </h1>
                <p className="mt-4 max-w-[680px] font-mono text-[11px] uppercase tracking-[0.24em] text-ink/72 sm:text-[12px]">
                  The voids, the abyss, and the mysteries of our universe.
                </p>
                <p className="mt-3 max-w-[520px] text-[13.5px] font-light tracking-[0.03em] text-ink/46">
                  The universe is not empty. It is full of mysteries.
                </p>
                <div className="mt-12 flex flex-col items-center gap-4 sm:flex-row">
                  {ready ? (
                    <>
                      <BeamButton onClick={() => finishAndEnter(soundChosen)}>
                        Begin Act I
                      </BeamButton>
                      <button
                        type="button"
                        onClick={() => finishAndEnter(!soundChosen)}
                        className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink/50 transition-colors hover:text-ink"
                      >
                        {soundChosen ? "Enter muted" : "Enter with audio"}
                      </button>
                    </>
                  ) : (
                    <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink/45">
                      Preparing cosmic web…
                    </span>
                  )}
                </div>
              </motion.div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.p
                  key={captionIdx}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.6 }}
                  className="pointer-events-none absolute bottom-[13svh] max-w-[560px] px-6 font-mono text-[11px] uppercase tracking-[0.22em] text-ink/78"
                >
                  {SCENES[captionIdx].line}
                </motion.p>
              </AnimatePresence>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pointer-events-none absolute bottom-5 left-0 right-0 text-center font-mono text-[9px] uppercase tracking-[0.22em] text-ink/28">
        Best experienced full-screen · ← → or ↑ ↓ to navigate
      </div>
    </motion.div>
  );
}
