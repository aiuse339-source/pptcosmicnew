# HOLES IN SPACE 4.0 — The 21st.dev Cinematic Presentation Redesign

> *The voids, the abyss, and the mysteries of our universe.*
> *The universe is not empty. It is full of mysteries.*

A five-act, 20-slide widescreen (1920×1080) interactive WebGL documentary built on a **16-archetype presentation design system** (`src/components/SlideLayouts.tsx`) and custom **21st.dev-inspired cosmic UI primitives** (`src/components/cosmic21.tsx`: `CosmicSpotlight`, `CosmicGridMask`, `FluidAuraStatGrid`, `AnimatedBeamFlow`, `TextNarrativeReveal`, and `EditorialColumnShowcase`), implemented natively with React 19, Tailwind CSS v4, and `motion/react` with zero extra dependencies.

## Quick Start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Five-Act Structure & Slide Archetypes (20 Slides)

1. **Act I — Holes in Space (§01–03):** Full-bleed particle title opening (`A`), full-bleed cosmic void vs black hole split comparison (`E`), giant typographic statements (`13.8 Gyr`, `93 Gly`) + full-width logarithmic scale ruler (`C+D`).
2. **Act II — The Great Emptiness (§04–09):** Immersive 3D void exhibit with Uniform-vs-Web inset (`F`), full-screen cosmic web visualization (`A`), horizontal Zel'dovich timeline (`H`), full-width cosmic mass–energy composition infographic (`D`), cinematic giant-void scale comparison (`E/F`), and open-center void interior with 4-column bottom dock (`F`).
3. **Act III — The Abyss (§10–16):** Full-bleed hero black hole (`A`), horizontal stellar-collapse timeline (`H`), full-bleed anatomy with bottom museum selector bar (`D/F`), full-screen lensing demonstration (`A/F`), live time-dilation clocks & interactive 3D spacetime curvature funnel (`I/D`), full-width mass spectrum data story (`G`), and Hawking temperature comparison + curve (`I/G`).
4. **Act IV — Two Mysteries (§17–18):** Architectural hairline comparison matrix (`E`), editorial 3-pillar data story with separate `H₀` (`km/s/Mpc`) & `S₈` (dimensionless) charts (`G`).
5. **Act V — The Final Journey (§19–20):** Final cinematic logarithmic zoom-out frame (`J`), and publication-style scientific bibliography with epistemic labels and Knowledge Check quiz.

## Presentation & Accessibility Controls

| Key | Action |
|---|---|
| `←` / `→` or `↑` / `↓` | Previous / next section |
| `P` | Toggle Presentation Mode (auto-hides chrome after ~2.8s idle) |
| `Space` | Pause/resume animations (Presentation Mode) or advance section |
| `F` | Toggle fullscreen |
| `M` | Mute / unmute ambient soundtrack |
| `Esc` | Close active overlay or exit Presentation Mode |

## Audio Preservation

The supplied ambient soundtrack at `public/ambient.mpeg` is preserved unchanged as the sole continuous background soundtrack across all five acts, with smooth fade-in/fade-out, looping, volume control, pause/resume, mute/unmute, playback status, and autoplay-safe activation.

## Adaptive Performance

Switch graphics tiers in **Display & Motion** (`Auto`, `High`, `Med`, `Low`, `2D`). Heavy `backdrop-filter: blur` layers over WebGL canvases have been removed for smoother compositing on integrated laptop GPUs. `Auto` adapts dynamically to frame-rate, and all WebGL scenes include automatic 2D fallbacks and geometry/material disposal.

## Tech Stack

React 19 · TypeScript · Vite · Three.js · React Three Fiber · Drei · Tailwind CSS · Motion · Anime.js · Apache ECharts.