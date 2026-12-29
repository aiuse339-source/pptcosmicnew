# HOLES IN SPACE 3.0 — The Next Generation Cinematic Cosmology Experience

> *The voids, the abyss, and the mysteries of our universe.*
> *The universe is not empty. It is full of mysteries.*

A five-act, 20-section interactive WebGL documentary exploring **cosmic voids**, **black holes**, **general relativity**, and the **open tensions of modern cosmology** — styled with a restrained obsidian editorial aesthetic and act-responsive atmospheric lighting.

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

## Five-Act Structure (20 Sections)

1. **Act I — Holes in Space (§01–03):** 7-scene director's opening, particle title reveal, interactive Two Sides comparison, full-width logarithmic scale ruler, and shared foundation in general relativity.
2. **Act II — The Great Emptiness (§04–09):** Void identification, dominant left-aligned interactive 3D cosmic web (`Volume` / `2D slice`), GPU Zel'dovich structure-formation simulation, dark matter & dark energy (with expansion timeline), Boötes / Eridanus / KBC voids, and first-person void interior flight.
3. **Act III — The Abyss (§10–16):** Full-bleed hero black hole stage, stellar collapse pathways, flipped 3D anatomy with hairline accordion selector, gravitational lensing with photon trajectories, live time-dilation clocks, **interactive 3D spacetime curvature well**, full-width logarithmic mass spectrum above a 3-column taxonomy, and theoretical Hawking radiation.
4. **Act IV — Two Mysteries (§17–18):** Clean architectural hairline comparison matrix, linear structure growth, and **separate** Hubble constant (`H₀`, km/s/Mpc) and clustering (`S₈`, dimensionless) tension charts.
5. **Act V — The Final Journey (§19–20):** Logarithmic zoom-out from a black hole through the observable cosmic web, followed by full clickable peer-reviewed bibliography and a 5-question Knowledge Check quiz.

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