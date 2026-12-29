import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Scroller from "@/components/Scroller";
import HUD from "@/components/HUD";
import Loader from "@/components/Loader";
import LiquidCursor from "@/components/LiquidCursor";
import GlossaryModal from "@/components/GlossaryModal";
import QuizModal from "@/components/QuizModal";
import { StarField2D } from "@/scenes/SceneBox";
import { S01, S02, S03 } from "@/sections/ch0";
import { S04, S05, S06 } from "@/sections/ch1";
import { S07, S08, S09 } from "@/sections/ch2";
import { S10, S11, S12, S13, S14, S15, S16 } from "@/sections/abyss";
import { S17, S18, S19, S20 } from "@/sections/ch4";
import { ABYSS_START, SECTIONS } from "@/data/sections";
import { nav, settings } from "@/state/store";
import { setAudioSection, startAudio, stopAudio } from "@/audio/ambient";

const World = lazy(() => import("@/scenes/World"));
const COMPONENTS = [S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20];

/** Watches frame-rate and steps the graphics tier up/down when quality = Auto. */
function useAdaptiveQuality() {
  const entered = settings.use((s) => s.entered);
  useEffect(() => {
    if (!entered) return;
    let id = 0;
    let frames = 0;
    let t0 = performance.now() + 2500;
    let upStreak = 0;
    let droppedOnce = false;
    const order = ["low", "medium", "high"] as const;
    const loop = (now: number) => {
      id = requestAnimationFrame(loop);
      if (now < t0) return;
      frames++;
      if (now - t0 >= 3000) {
        const fps = (frames * 1000) / (now - t0);
        frames = 0;
        t0 = now;
        const s = settings.get();
        if (s.quality !== "auto" || s.tier === "2d" || document.hidden) return;
        const i = order.indexOf(s.tier as (typeof order)[number]);
        if (fps < 26 && i > 0) {
          settings.set({ tier: order[i - 1] });
          droppedOnce = true;
          upStreak = 0;
        } else if (fps > 56 && i < order.length - 1 && !droppedOnce) {
          if (++upStreak >= 2) {
            settings.set({ tier: order[i + 1] });
            upStreak = 0;
          }
        } else upStreak = 0;
      }
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [entered]);
}

/** Act III curtain: "WELCOME TO THE ABYSS" — played once when the black-hole chapter begins. */
function AbyssCurtain() {
  const index = nav.use((s) => s.index);
  const entered = settings.use((s) => s.entered);
  const reduced = settings.use((s) => s.reducedMotion);
  const [on, setOn] = useState(false);
  const played = useRef(false);
  useEffect(() => {
    if (index !== ABYSS_START || !entered || played.current) return;
    played.current = true;
    setOn(true);
    const id = setTimeout(() => setOn(false), reduced ? 2000 : 4200);
    return () => clearTimeout(id);
  }, [index, entered, reduced]);
  return (
    <AnimatePresence>
      {on && (
        <motion.div key="curtain" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0.35 : 1.1, ease: "easeInOut" }} className="pointer-events-none fixed inset-0 z-[45] grid place-items-center bg-black">
          <div className="px-6 text-center">
            <motion.div
              className="display text-[clamp(26px,7vw,104px)] text-ink"
              initial={reduced ? { opacity: 0 } : { opacity: 0, letterSpacing: "0.5em", filter: "blur(20px)" }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, letterSpacing: "0.22em", filter: "blur(0px)" }}
              transition={{ duration: reduced ? 0.4 : 1.7, delay: reduced ? 0 : 0.35, ease: [0.2, 0.8, 0.2, 1] }}
            >
              WELCOME TO THE ABYSS
            </motion.div>
            <motion.div className="mono-label mt-5 !text-[10.5px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: reduced ? 0.1 : 1.5, duration: reduced ? 0.3 : 1 }}>
              Act III · Black holes · where gravity becomes unstoppable
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function App() {
  const entered = settings.use((s) => s.entered);
  const tier = settings.use((s) => s.tier);
  const reduced = settings.use((s) => s.reducedMotion);
  const sound = settings.use((s) => s.sound);
  const index = nav.use((s) => s.index);
  useAdaptiveQuality();

  useEffect(() => {
    const c = document.documentElement.classList;
    c.toggle("q-low", tier === "low");
    c.toggle("q-2d", tier === "2d");
    c.toggle("reduce-motion", reduced);
  }, [tier, reduced]);

  useEffect(() => {
    if (sound && entered) startAudio();
    else stopAudio();
  }, [sound, entered]);

  useEffect(() => {
    setAudioSection(index, SECTIONS[index].chapter);
  }, [index]);

  return (
    <div className="fixed inset-0 overflow-hidden bg-void">
      {/* atmospheric backdrop */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(ellipse 80% 60% at 50% 110%, rgba(37,75,130,0.28), transparent 60%), radial-gradient(ellipse 60% 50% at 85% -10%, rgba(112,80,184,0.18), transparent 60%), #03040a" }}
      />
      <div className="absolute inset-0 z-0">
        {tier === "2d" ? (
          <StarField2D />
        ) : (
          <Suspense fallback={null}>
            <World />
          </Suspense>
        )}
      </div>
      <LiquidCursor />
      <Scroller>
        {COMPONENTS.map((C, i) => (
          <C key={SECTIONS[i].id} index={i} />
        ))}
      </Scroller>
      <div className="pointer-events-none fixed inset-0 z-[9]" style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(3,4,10,0.55) 100%)" }} />
      <div style={{ opacity: entered ? 1 : 0, transition: "opacity 1.2s ease 0.6s" }}>
        <HUD />
      </div>
      <GlossaryModal />
      <QuizModal />
      <AbyssCurtain />
      <AnimatePresence>
        {!entered && (
          <Loader
            onEnter={(snd) => {
              settings.set({ entered: true, sound: snd });
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
