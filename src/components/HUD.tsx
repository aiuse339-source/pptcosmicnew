/** Discreet floating presentation controls — upgraded for 5-Act navigation, Presentation Mode, and full audio control. */
import { useCallback, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CHAPTERS, SECTIONS } from "@/data/sections";
import { Icon, MagButton, Segmented, Slider, Toggle } from "@/components/ui";
import { cn } from "@/utils/cn";
import { nav, rt, setQuality, settings, type Quality } from "@/state/store";
import { audioStore, setAudioVolume, toggleAudioMute, toggleAudioPause } from "@/audio/ambient";
import { useEscape, useRaf } from "@/lib/hooks";

function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen?.();
  else document.documentElement.requestFullscreen?.().catch(() => {});
}

const STATUS_LABEL: Record<string, string> = {
  idle: "Standby",
  playing: "Playing",
  paused: "Paused",
  muted: "Muted",
  blocked: "Tap Play (autoplay blocked)",
  error: "Audio unavailable",
};

export default function HUD() {
  const index = nav.use((s) => s.index);
  const overlay = settings.use((s) => s.overlay);
  const sound = settings.use((s) => s.sound);
  const tier = settings.use((s) => s.tier);
  const quality = settings.use((s) => s.quality);
  const reduced = settings.use((s) => s.reducedMotion);
  const fs = settings.use((s) => s.fullscreen);
  const webgl = settings.use((s) => s.webgl);
  const present = settings.use((s) => s.presentationMode);
  const animPaused = settings.use((s) => s.paused);

  const aStatus = audioStore.use((s) => s.status);
  const aVolume = audioStore.use((s) => s.volume);
  const aMuted = audioStore.use((s) => s.muted);
  const aPaused = audioStore.use((s) => s.paused);

  const bar = useRef<HTMLDivElement>(null);
  const meta = SECTIONS[index];

  useRaf(() => {
    if (bar.current) bar.current.style.transform = `scaleX(${rt.p / (SECTIONS.length - 1)})`;
  });
  useEffect(() => {
    const h = () => settings.set({ fullscreen: !!document.fullscreenElement });
    document.addEventListener("fullscreenchange", h);
    return () => document.removeEventListener("fullscreenchange", h);
  }, []);

  const close = useCallback(() => {
    if (settings.get().overlay) settings.set({ overlay: null });
    else if (settings.get().presentationMode) settings.set({ presentationMode: false });
  }, []);
  useEscape(overlay !== null || present, close);

  return (
    <div className="pointer-events-none fixed inset-0 z-30 select-none">
      {/* top-left: brand + current act */}
      <div className="absolute left-5 top-5 sm:left-8 sm:top-7">
        <button
          onClick={() => rt.goTo(0)}
          className="pointer-events-auto font-display text-[13px] font-medium uppercase tracking-[0.32em] text-ink/90 transition-colors hover:text-cyan"
        >
          Holes<span className="text-cyan"> in </span>Space
        </button>
        <AnimatePresence mode="wait">
          <motion.div
            key={meta.chapter}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.35 }}
            className="mono-label mt-1.5 !text-[9.5px] !text-ink/55"
          >
            Act {CHAPTERS[meta.chapter].no} · {CHAPTERS[meta.chapter].name}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* top-right: controls */}
      <div className="pointer-events-auto absolute right-4 top-4 flex items-center gap-2 sm:right-7 sm:top-6">
        {!present && (
          <>
            <MagButton
              variant="icon"
              title="Knowledge check (quiz)"
              pressed={overlay === "quiz"}
              onClick={() => settings.set({ overlay: overlay === "quiz" ? null : "quiz" })}
            >
              <Icon name="quiz" />
            </MagButton>
            <MagButton
              variant="icon"
              title={`Audio controls (${STATUS_LABEL[aStatus] ?? aStatus})`}
              pressed={overlay === "audio"}
              onClick={() => settings.set({ overlay: overlay === "audio" ? null : "audio" })}
            >
              <Icon name={!sound || aMuted || aPaused ? "mute" : "sound"} />
            </MagButton>
            <MagButton
              variant="icon"
              title="Display & motion settings"
              pressed={overlay === "settings"}
              onClick={() => settings.set({ overlay: overlay === "settings" ? null : "settings" })}
            >
              <Icon name="gear" />
            </MagButton>
            <MagButton
              variant="icon"
              title={fs ? "Exit fullscreen (Esc)" : "Fullscreen"}
              pressed={fs}
              onClick={toggleFullscreen}
            >
              <Icon name={fs ? "exit" : "full"} />
            </MagButton>
            <MagButton
              variant="icon"
              title="Chapters & Acts"
              pressed={overlay === "chapters"}
              onClick={() => settings.set({ overlay: overlay === "chapters" ? null : "chapters" })}
            >
              <Icon name="menu" />
            </MagButton>
          </>
        )}
        <button
          type="button"
          onClick={() => settings.set({ presentationMode: !present, overlay: null })}
          title={present ? "Exit Presentation Mode (Esc)" : "Presentation Mode (P)"}
          aria-pressed={present}
          className={cn(
            "inline-flex h-9 items-center gap-2 rounded-full border px-3.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors",
            present
              ? "border-cyan/70 bg-cyan/15 text-cyan"
              : "border-cyan/20 bg-void/55 text-ink/75 hover:border-cyan/60 hover:text-cyan"
          )}
        >
          <Icon name="present" size={14} />
          <span className="hidden sm:inline">{present ? "Exit Presentation" : "Present"}</span>
        </button>
      </div>

      {/* Presentation Mode subtle hint pill */}
      <AnimatePresence>
        {present && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="pointer-events-none absolute left-1/2 top-5 hidden -translate-x-1/2 items-center gap-3 font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink/50 md:flex"
          >
            <span>← → Navigate</span>
            <span>·</span>
            <span>Space {animPaused ? "Resume" : "Pause"}</span>
            <span>·</span>
            <span>Esc Exit</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Audio controls popover */}
      <AnimatePresence>
        {overlay === "audio" && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.22 }}
            data-scroll-lock
            data-keep-focus
            className="glass pointer-events-auto absolute right-4 top-[62px] w-[min(310px,calc(100vw-2rem))] p-5 sm:right-7 sm:top-[70px]"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="mono-label">Ambient Soundtrack</span>
              <button onClick={() => settings.set({ overlay: null })} aria-label="Close audio controls" className="text-ink/50 hover:text-cyan">
                <Icon name="close" size={14} />
              </button>
            </div>
            <div className="mb-3 flex items-center justify-between text-[11px] font-mono text-ink/60">
              <span>Status</span>
              <span className={cn(aStatus === "playing" ? "text-cyan" : "text-ink/70")}>
                {sound ? STATUS_LABEL[aStatus] ?? aStatus : "Disabled"}
              </span>
            </div>
            <Slider
              label="Volume"
              value={aMuted ? 0 : aVolume}
              min={0}
              max={1}
              step={0.02}
              onChange={(v) => {
                if (!settings.get().sound) settings.set({ sound: true });
                setAudioVolume(v);
              }}
              display={`${Math.round((aMuted ? 0 : aVolume) * 100)}%`}
            />
            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!sound) settings.set({ sound: true });
                  else toggleAudioPause();
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-full border border-cyan/35 bg-cyan/10 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-cyan hover:bg-cyan/20"
              >
                <Icon name={!sound || aPaused ? "play" : "pause"} size={12} />
                {!sound ? "Play" : aPaused ? "Resume" : "Pause"}
              </button>
              <button
                type="button"
                onClick={() => toggleAudioMute()}
                className={cn(
                  "flex flex-1 items-center justify-center gap-2 rounded-full border py-2 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors",
                  aMuted ? "border-amber/50 bg-amber/10 text-amber" : "border-white/15 text-ink/75 hover:border-cyan/50 hover:text-cyan"
                )}
              >
                <Icon name={aMuted ? "mute" : "sound"} size={12} />
                {aMuted ? "Unmute" : "Mute"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* settings popover */}
      <AnimatePresence>
        {overlay === "settings" && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.25 }}
            data-scroll-lock
            data-keep-focus
            className="glass pointer-events-auto absolute right-4 top-[62px] w-[min(340px,calc(100vw-2rem))] p-5 sm:right-7 sm:top-[70px]"
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="mono-label">Display &amp; motion</span>
              <button onClick={() => settings.set({ overlay: null })} aria-label="Close settings" className="text-ink/50 hover:text-cyan">
                <Icon name="close" size={14} />
              </button>
            </div>
            <div className="mono-label mb-2 !text-ink/50">Graphics quality</div>
            <Segmented<Quality>
              value={quality}
              onChange={setQuality}
              options={[
                { value: "auto", label: "Auto" },
                { value: "high", label: "High" },
                { value: "medium", label: "Med" },
                { value: "low", label: "Low" },
                { value: "2d", label: "2D" },
              ]}
            />
            <p className="mt-2 text-[11px] leading-relaxed text-ink/45">
              Active tier: <span className="font-mono text-cyan">{tier.toUpperCase()}</span>
              {!webgl && " · WebGL unavailable, 2D fallback in use"}
              {quality === "auto" && " · adapts to your frame-rate (tuned for integrated GPUs)"}
            </p>
            <div className="my-4 h-px bg-white/10" />
            <Toggle on={reduced} onChange={(v) => settings.set({ reducedMotion: v })} label="Reduced motion" hint="Calmer transitions, no camera drift" />
            <div className="my-4 h-px bg-white/10" />
            <Toggle on={sound} onChange={(v) => settings.set({ sound: v })} label="Ambient soundtrack" hint="Supplied continuous cosmic track" />
            <div className="my-4 h-px bg-white/10" />
            <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 font-mono text-[10.5px] text-ink/55">
              <span className="text-cyan">← → / ↑ ↓</span>
              <span>previous / next section</span>
              <span className="text-cyan">P</span>
              <span>toggle presentation mode</span>
              <span className="text-cyan">F · M</span>
              <span>toggle fullscreen · mute audio</span>
              <span className="text-cyan">Space</span>
              <span>pause/play (present) · next section</span>
              <span className="text-cyan">Esc</span>
              <span>close overlays · exit presentation</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* left rail (hidden in Presentation Mode) */}
      {!present && (
        <nav aria-label="Section navigation" className="pointer-events-auto absolute left-4 top-1/2 hidden -translate-y-1/2 flex-col gap-[5px] md:flex sm:left-7">
          {SECTIONS.map((s, i) => {
            const active = i === index;
            const chapterStart = i > 0 && SECTIONS[i - 1].chapter !== s.chapter;
            return (
              <div key={s.id} className={cn(chapterStart && "mt-3")}>
                <button
                  onClick={() => rt.goTo(i)}
                  aria-label={`Go to ${s.no} ${s.title}`}
                  aria-current={active}
                  className="group relative flex h-[10px] items-center"
                >
                  <span
                    className={cn(
                      "block h-[2px] rounded-full transition-all duration-500",
                      active ? "w-8 bg-cyan shadow-[0_0_10px_#83e8ff]" : "w-3 bg-ink/25 group-hover:w-6 group-hover:bg-ink/70"
                    )}
                  />
                  <span className="pointer-events-none absolute left-10 whitespace-nowrap rounded-full border border-cyan/20 bg-void/85 px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink/80 opacity-0 transition-opacity group-hover:opacity-100">
                    {s.no} · {s.short}
                  </span>
                </button>
              </div>
            );
          })}
        </nav>
      )}

      {/* bottom: prev / progress / next */}
      <div className="pointer-events-auto absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-3 sm:bottom-6">
        <MagButton variant="icon" title="Previous section (← / ↑)" disabled={index === 0} onClick={rt.prev}>
          <Icon name="left" />
        </MagButton>
        <div className="glass flex w-[min(54vw,300px)] flex-col gap-1.5 !rounded-full px-5 py-2">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em]">
            <span className="text-cyan tabular-nums">{meta.no}</span>
            <span className="truncate px-2 text-ink/75">{meta.short}</span>
            <span className="text-ink/40 tabular-nums">{SECTIONS.length}</span>
          </div>
          <div className="relative h-[2px] overflow-hidden rounded-full bg-white/10">
            <div ref={bar} className="absolute inset-0 origin-left bg-gradient-to-r from-cosmic via-cyan to-nebula" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>
        <MagButton variant="icon" title="Next section (→ / ↓)" disabled={index === SECTIONS.length - 1} onClick={rt.next}>
          <Icon name="right" />
        </MagButton>
      </div>

      {/* five-act navigation overlay */}
      <AnimatePresence>
        {overlay === "chapters" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            data-scroll-lock
            className="pointer-events-auto absolute inset-0 overflow-y-auto bg-void/92 px-6 py-20 backdrop-blur-md sm:px-14"
          >
            <button onClick={() => settings.set({ overlay: null })} aria-label="Close chapters" className="absolute right-6 top-6 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-ink/60 hover:text-cyan sm:right-10">
              Close <span className="text-ink/30">Esc</span> <Icon name="close" size={16} />
            </button>
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div className="mono-label">Five-Act Journey Navigation</div>
              <button
                type="button"
                onClick={() => settings.set({ overlay: "quiz" })}
                className="inline-flex items-center gap-2 rounded-full border border-cyan/40 bg-cyan/10 px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-cyan hover:bg-cyan/20"
              >
                <Icon name="quiz" size={14} />
                Take Knowledge Check
              </button>
            </div>
            <div className="grid gap-x-8 gap-y-10 md:grid-cols-2 xl:grid-cols-5">
              {CHAPTERS.map((c, ci) => (
                <motion.div key={c.no} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 * ci + 0.06, duration: 0.5 }}>
                  <div className="font-mono text-xs text-cyan">ACT {c.no}</div>
                  <div className="display mt-2 text-[24px] text-ink">{c.name}</div>
                  <div className="mt-1 text-[12.5px] text-ink/45">{c.blurb}</div>
                  <ul className="mt-4 space-y-1 border-l hairline">
                    {SECTIONS.filter((s) => s.chapter === ci).map((s) => {
                      const i = SECTIONS.indexOf(s);
                      return (
                        <li key={s.id}>
                          <button
                            onClick={() => {
                              settings.set({ overlay: null });
                              setTimeout(() => rt.goTo(i), 100);
                            }}
                            className={cn(
                              "group -ml-px flex w-full items-baseline gap-2.5 border-l py-1.5 pl-3.5 text-left transition-colors",
                              i === index ? "border-cyan text-ink" : "border-transparent text-ink/60 hover:border-cyan/60 hover:text-ink"
                            )}
                          >
                            <span className="font-mono text-[10px] text-cyan/80 tabular-nums">{s.no}</span>
                            <span className="text-[13px]">{s.title}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
