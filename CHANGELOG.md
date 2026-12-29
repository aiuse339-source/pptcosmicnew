# Changelog — Holes in Space 3.0

## Version 3.0 — Documentary Art Direction, Layout Diversification & Compositing Upgrade

### Art Direction & Visual Identity
- Replaced uniform cyan glassmorphism (`blur(12px)`, glowing pill badges, spinning conic borders, neon active tabs) with a restrained **obsidian editorial / IMAX documentary** system (`#020307` void, `#070a12` obsidian, `#f2f4f8` ink, subtle bronze amber, restrained ice cyan).
- Added **per-act chromatic identity** via `[data-act="0".."4"]` CSS custom properties (`--act-accent`, `--act-accent-soft`, `--act-glow`, `--act-glow-2`) driving the atmospheric radial backdrop, hairlines, progress bar, and active indicators (`App.tsx`, `index.css`).
- Added a crisp `.cinema-vignette` frame overlay and softened the Act III `WELCOME TO THE ABYSS` curtain transition.
- Upgraded `ui.tsx` primitives: unboxed left-hairline epistemic `<Tag>` stamps, minimal underline `<Segmented>` tabs, restrained hairline `<BeamButton>`, and subtle obsidian `<Panel>` surfaces.

### 7-Scene Director's Opening (`src/components/Loader.tsx`)
- Elevated the opening sequence into 7 indexed scenes (`01 / 07 THE VOID` → `02 / 07 THE FIRST LIGHT` → `03 / 07 THE GALAXY` → `04 / 07 THE COSMIC WEB` → `05 / 07 THE GREAT EMPTINESS` → `06 / 07 THE ABYSS` → `07 / 07 THE TITLE`) with subtle letterbox framing, restrained typography, Skip Opening control, and the tagline `"The universe is not empty. It is full of mysteries."`.

### Presentation Mode & Starfield Upgrades
- Added **auto-hiding Presentation Mode chrome** (`HUD.tsx`): fades HUD elements out after ~2.8s of pointer/keyboard inactivity and restores them immediately on interaction.
- Replaced solid `backdrop-blur` overlays across `HUD.tsx`, `GlossaryModal.tsx`, `QuizModal.tsx`, `TwoSides.tsx`, and `ch4.tsx` sticky headers with opaque obsidian surfaces for smoother integrated-GPU compositing.
- Upgraded `World.tsx` background stars to astronomically varied spectral classes (O/B blue-white, A pure white, G pale gold, K/M warm amber) and deepened nebula colors.

### Layout Diversification Across Acts
- **§03 (`ch0.tsx`):** Visual-first full-width logarithmic `ScaleLadder` band above a balanced 2-column editorial essay.
- **§05 (`ch1.tsx`):** Flipped dominant Cosmic Web 3D viewport to the left (`1.42fr`) with compact editorial text on the right.
- **§10 (`abyss.tsx`):** Full-bleed hero black hole stage with directional scrim and floating left-side typography + bottom horizontal metrics bar.
- **§12 (`abyss.tsx`):** Flipped Anatomy 3D viewport left (`1.36fr`) with inline-expanding hairline accordion selector on the right.
- **§15 (`abyss.tsx`):** Full-width logarithmic `MassChart` stacked above a clean 3-column horizontal taxonomy row.
- **§17 (`ch4.tsx`):** Clean architectural hairline comparison matrix replacing nested rounded boxes.
- **§19 (`ch4.tsx`):** Sharpened closing quote entrance without heavy blur transitions.

### Verification Notes
- Verified with TypeScript (`npx tsc --noEmit`) and production build (`npm run build`), plus `public/ambient.mpeg` integrity check.
- Note: Automated browser screenshot capture and interactive click-through QA are unavailable in this environment.

---

# Previous Release — Holes in Space 2.0

## 1. Visual & Cinematic Upgrades
- Added a **9-step cinematic documentary opening sequence** (`Loader.tsx`) transitioning from darkness through stars, spiral galaxy, cosmic web, cosmic void, and lensed black hole to the title reveal (`HOLES IN SPACE` / `THE VOIDS, THE ABYSS, AND THE MYSTERIES OF OUR UNIVERSE.`), with Skip Intro and autoplay-safe start.
- Preserved the complete **5-Act, 20-section structure** with updated editorial metadata and OpenGraph tags (`index.html`).
- Updated Act V (`S19`) closing narrative to the documentary finale statement and added direct Knowledge Check access in §19–§20.

## 2. 3D Environments & Rendering Upgrades
- **Black Hole (`src/scenes/blackhole.tsx`):** Upgraded `AccretionDisk` to a 4-octave swirling FBM plasma shader with differential Keplerian shear, blackbody-inspired color gradient, ISCO inner cutoff, and relativistic Doppler beaming; upgraded `LensedArch` with animated plasma striations; upgraded `PhotonRing` to a custom GLSL critical curve with soft exponential halo; upgraded `Jets` with helical magnetized outflow filaments.
- **Interactive Spacetime Curvature (`src/scenes/SpacetimeWell.tsx`):** Added a GPU-accelerated potential funnel visualization inspired by Flamm's paraboloid with anti-aliased radial/azimuthal grid lines, mass slider, and orbiting test particles inside Act III §14 — explicitly labeled as an explanatory 4D analogy rather than a literal rubber sheet.
- **Memory & Leak Fixes:** Memoized and disposed `BufferGeometry` inside `PhotonPaths` (`blackhole.tsx`) and the Milky Way distance marker line in `VoidExplorer.tsx`.

## 3. Scientific Corrections
- **Cosmic void volume fraction (§04):** Qualified that void volume depends on survey and algorithm; explicitly credited **Pan et al. (2012)** (`arXiv:1103.4156`, SDSS DR7 VoidFinder) for the ~62% filling factor.
- **Black-hole formation pathways (§11, §15):** Replaced oversimplified supernova-only language to cover core-collapse supernovae, fallback black-hole formation, and direct/failed collapse.
- **Progenitor mass (§11):** Removed the implication of a universal `20–25 M☉` threshold; explained roles of initial mass, metallicity, mass loss, core structure, binary interactions, and evolutionary history (Sukhbold et al. 2016).
- **Cosmic acceleration (§07):** Clarified that the ~5–6 Gyr ago onset is a model-dependent cosmological estimate (flat ΛCDM), not a directly observed timestamp.
- **Cosmic void density (§04, §09, §17):** Clarified that interior density varies with definition, void size, location, and radial position rather than a fixed universal `10–20%`.
- **General Relativity (§03, §10, §17, §18):** Corrected language suggesting voids and black holes obey different equations; clarified both obey Einstein's field equations in weak-field vs strong-field regimes.
- **Hawking radiation & temperature (§16, `charts.tsx`):** Fixed a **10× physics bug** (`6.2 × 10⁻⁹ K` → **`6.17 × 10⁻⁸ K`** for `1 M☉`) and emphasized Hawking radiation is a theoretical prediction never directly observed from astrophysical black holes.
- **Bibliography (`src/data/references.ts`):** Fixed Pan et al. (2012) authors & arXiv ID, corrected Bardeen (1973) lecture name to Les Houches, added Sukhbold+ (2016), GRAVITY (2022), Webb+ (2012), and Cardoso & Pani (2019), and wired clickable inline `<Cite />` badges across Acts I–V.

## 4. Chart Corrections
- **Separated `H₀` and `S₈` axes (§18, `src/charts/charts.tsx`):** Replaced the invalid combined single-axis chart with **Chart A (`H₀`, km/s/Mpc)** distinguishing early-universe vs late-universe measurements, and **Chart B (`S₈`, dimensionless, `S₈ ≡ σ₈ √(Ωₘ/0.3)`)**, each with error bars, Planck ±1σ reference bands, and source citations.

## 5. New Interactive Functionality
- **Presentation Mode (`P`)** with clean minimal chrome, fullscreen (`F`), mute (`M`), arrow-key navigation, `Space` play/pause, and `Esc` exit.
- **Audio Controls popover** (volume slider, pause/resume, mute/unmute, status, smooth fades) preserving `public/ambient.mpeg` unchanged.
- **Interactive Glossary (`Term` + `GlossaryModal`)** covering 9 core concepts with equations, caveats, and source links.
- **Knowledge Check Quiz (`QuizModal`)** with 5 scientifically audited questions, explanations, and source links.
- **Fixed frozen time-dilation clocks (§14)** using a `requestAnimationFrame` loop respecting `reducedMotion` and Presentation Mode `paused`.
- **Fixed `S07` expansion playback** to respect global Presentation Mode pause.

## 6. Performance Improvements
- Adaptive `Auto / High / Med / Low / 2D` graphics tiering with lazy scene mounting, WebGL error boundaries, 2D fallbacks, and proper geometry/material disposal.

## 7. Remaining Scientific Uncertainties (Explicitly Preserved)
- Nature of dark energy (constant `Λ` vs evolving `w(a)` hinted by DESI 2024).
- Physical origin of the `H₀` and `S₈` cosmological tensions.
- Origin of the CMB Cold Spot and significance of the Eridanus / KBC supervoid hypotheses.
- Early supermassive black-hole seed formation channels and the exact maximum neutron-star mass.
- Black-hole information puzzle and observational verification of Hawking radiation.
