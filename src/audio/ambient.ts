/**
 * User-supplied ambient soundtrack (/public/ambient.mpeg).
 * Preserved as the sole primary ambient audio track with smooth fading,
 * volume control, pause/resume, mute/unmute, and live playback status.
 */
import { createStore } from "@/state/store";

export type AudioStatus = "idle" | "playing" | "paused" | "muted" | "blocked" | "error";

export const audioStore = createStore({
  status: "idle" as AudioStatus,
  volume: 0.62,
  muted: false,
  paused: false,
  ready: false,
});

let audio: HTMLAudioElement | null = null;
let fadeTimer: ReturnType<typeof setInterval> | null = null;
let shouldPlay = false;

function getAudio() {
  if (!audio) {
    audio = new Audio("/ambient.mpeg");
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0;
    audio.addEventListener("canplay", () => audioStore.set({ ready: true }));
    audio.addEventListener("error", () => audioStore.set({ status: "error" }));
  }
  return audio;
}

function clearFade() {
  if (fadeTimer) {
    clearInterval(fadeTimer);
    fadeTimer = null;
  }
}

function targetVol() {
  const { volume, muted, paused } = audioStore.get();
  return muted || paused ? 0 : Math.max(0, Math.min(1, volume));
}

function fadeTo(target: number, duration: number, onDone?: () => void) {
  const element = getAudio();
  clearFade();
  const start = element.volume;
  const steps = Math.max(1, Math.round(duration / 35));
  let step = 0;
  fadeTimer = setInterval(() => {
    step++;
    const next = start + (target - start) * (step / steps);
    element.volume = Math.max(0, Math.min(1, next));
    if (step >= steps) {
      clearFade();
      onDone?.();
    }
  }, 35);
}

function syncStatus() {
  const s = audioStore.get();
  if (s.status === "error") return;
  if (!shouldPlay) {
    audioStore.set({ status: "idle" });
  } else if (s.paused) {
    audioStore.set({ status: "paused" });
  } else if (s.muted || s.volume <= 0.001) {
    audioStore.set({ status: "muted" });
  } else if (audio && !audio.paused) {
    audioStore.set({ status: "playing" });
  }
}

export function startAudio() {
  try {
    const element = getAudio();
    shouldPlay = true;
    if (audioStore.get().paused) {
      audioStore.set({ status: "paused" });
      return;
    }
    void element
      .play()
      .then(() => {
        fadeTo(targetVol(), 1200);
        syncStatus();
      })
      .catch(() => {
        audioStore.set({ status: "blocked" });
      });
  } catch {
    audioStore.set({ status: "error" });
  }
}

export function stopAudio() {
  shouldPlay = false;
  if (!audio) {
    audioStore.set({ status: "idle" });
    return;
  }
  fadeTo(0, 500, () => {
    if (!shouldPlay) {
      audio?.pause();
      audioStore.set({ status: "idle" });
    }
  });
}

export function setAudioVolume(v: number) {
  const clamped = Math.max(0, Math.min(1, v));
  audioStore.set({ volume: clamped, muted: clamped <= 0.001 ? true : false });
  if (audio && shouldPlay && !audioStore.get().paused) {
    fadeTo(targetVol(), 180);
  }
  syncStatus();
}

export function toggleAudioMute() {
  const next = !audioStore.get().muted;
  audioStore.set({ muted: next });
  if (audio && shouldPlay && !audioStore.get().paused) {
    fadeTo(targetVol(), 260);
  }
  syncStatus();
}

export function toggleAudioPause() {
  const el = getAudio();
  const nextPaused = !audioStore.get().paused;
  audioStore.set({ paused: nextPaused });
  if (nextPaused) {
    fadeTo(0, 380, () => {
      if (audioStore.get().paused) el.pause();
      syncStatus();
    });
  } else {
    shouldPlay = true;
    void el
      .play()
      .then(() => {
        fadeTo(targetVol(), 650);
        syncStatus();
      })
      .catch(() => {
        audioStore.set({ status: "blocked" });
      });
  }
}

export function setAudioSection(_i: number, _chapter: number) {
  // The supplied soundtrack plays continuously across all five acts.
}

// Keep UI sound effects silent so /public/ambient.mpeg remains the primary soundtrack.
export function blip(_freq = 660) {}
export function whoosh() {}
