# Changelog — Holes in Space 4.0 (The 21st.dev Cinematic Presentation Redesign)

## Version 4.0 — 21st.dev-Inspired Primitives & 16-Archetype System

### 21st.dev Research & Native Adaptation (`src/components/cosmic21.tsx`)
- Researched public 21st.dev patterns (`@ibelick/spotlight`, `@ravikatiyar162/animated-hero-section-1`, `@ravikatiyar162/image-showcase`, and `@abushaidislam7` editorial columns, text scroll reveal, fluid aura stats, and animated beam) and adapted them natively using existing `motion/react` + Tailwind CSS v4 + CSS radial gradients (no new npm packages, no heavy `backdrop-filter: blur` over WebGL canvases, and no extra WebGL contexts).
- Added reusable primitives:
  - `CosmicSpotlight` — spring cursor-following radial illumination confined to interactive panels.
  - `CosmicGridMask` — subtle radially masked coordinate grid backdrop.
  - `FluidAuraStatGrid` — 3-column editorial metric grid with superscript units and hover aura.
  - `AnimatedBeamFlow` — SVG `linearGradient` pulse schematic connecting causal stages.
  - `TextNarrativeReveal` — calm staggered documentary line reveal.
  - `EditorialColumnShowcase` — top-ruled magazine columns with cursor spotlight feedback.

### Expanded 16-Archetype Slide System (`src/components/SlideLayouts.tsx`)
- Expanded from 10 to **16 reusable archetypes** by adding `MagazineSpread`, `SpatialAnnotationBadge`, `DiagramStage`, `VisualShowcaseDock`, `DramaticNumberRow`, and `LayeredBackdropFrame`.

### Act-by-Act V4.0 Upgrades
- **§01 (Opening):** Added `CosmicGridMask` depth reticle and `TextNarrativeReveal` documentary cadence.
- **§03 (Understanding the Universe):** Upgraded headline metrics to `FluidAuraStatGrid` (`13.8 Gyr`, `93 Gly`, `>20 orders`) and added `CosmicGridMask` inside the logarithmic `ScaleLadder` band.
- **§04 (What Are Cosmic Voids?):** Wrapped the survey caveat annotation in `CosmicSpotlight`.
- **§05 (The Cosmic Web):** Wrapped the 4 bottom cosmic-web structural legend items in `CosmicSpotlight`.
- **§07 (Dark Matter & Dark Energy):** Added `AnimatedBeamFlow` causal growth chain (`CMB Ripples` → `Dark Matter Halos` → `Galaxies & Filaments` → `Expanding Voids`).
- **§10 (What Is a Black Hole?):** Switched `Rₛ = 2GM/c²` callout to `SpatialAnnotationBadge`.
- **§12 (Anatomy of a Black Hole):** Replaced the manual 5-part bottom buttons with `VisualShowcaseDock`.
- **§16 (Can Black Holes Die?):** Upgraded the 3-column thermal comparison (`6.17 × 10⁻⁸ K` vs `2.725 K` CMB vs `2.1 × 10⁶⁷ yr`) to `FluidAuraStatGrid`.
- **§18 (What Do They Teach Us?):** Upgraded the 3 insight columns (`01 General relativity`, `02 Dark sector physics`, `03 Open tensions`) to `EditorialColumnShowcase`.
- **§19 (The Final Journey):** Added restrained horizontal divider accent between the closing documentary lines.
- **§20 (References & Sources):** Updated edition footer to `Holes in Space 4.0`.

### Preserved
- All 20 slides, exact 5-act structure (`src/data/sections.ts`), scientific corrections and citations, separate `H₀ (km/s/Mpc)` and `S₈ (dimensionless)` charts, interactive 3D scenes & spacetime curvature well, glossary, 5-question quiz, and exact `public/ambient.mpeg` soundtrack (3.5 MB).

### Verification & Environment Note
- Verified with TypeScript (`npx tsc --noEmit`) and production build (`npm run build`), plus `public/ambient.mpeg` file integrity check.
- Patterns were adapted natively from public 21st.dev references (no 21st.dev MCP server or paid account was used). Automated browser screenshot capture, visual review gallery generation, and ZIP bundling are unavailable in this environment.

---

# Previous Release — Holes in Space 3.1 (The Cinematic Edition)

## Version 3.1 — Complete 20-Slide Composition Redesign

### 10-Archetype Slide Design System (`src/components/SlideLayouts.tsx`)
- Created reusable presentation primitives (`FullBleedSlide`, `EditorialSplitSlide`, `GiantStatBlock`, `InfographicBand`, `ComparisonStage`, `ExhibitCornerNote`, `DataStoryHeader`, `TimelineRail`, `MinimalExplainLayout`, `FinalFrameStage`) tailored for 16:9 widescreen (1920×1080) and responsive down to laptops.

### Individual Redesign of All 20 Slides
- **§01 (Opening):** Full-bleed `ParticleTitle` with refined subtitle spacing and restrained navigation cues.
- **§02 (Two Extremes):** Full-bleed `TwoSides` comparison with top atmospheric gradient scrim and centered editorial title (`Two Extremes of the Universe`).
- **§03 (Understanding the Universe):** Giant typographic statements (`13.8 Gyr`, `93 Gly`, `>20 orders`) paired with the full-width logarithmic `ScaleLadder` infographic band.
- **§04 (What Are Cosmic Voids?):** Full-bleed 3D `WebExhibit` exhibit with floating Uniform-vs-Web inset, bottom-left survey stats, and Pan+ 2012 caveat.
- **§05 (The Cosmic Web):** Full-screen cosmic web visualization with oversized floating title, Millennium Simulation readout, and 4-column bottom structural legend.
- **§06 (How Do Voids Form?):** Full-bleed Zel'dovich particle simulation with floating `CollapseChart` corner inset and connected 6-node horizontal `TimelineRail`.
- **§07 (Dark Matter & Dark Energy):** Full-width animated cosmic mass–energy composition infographic bar (`68.9%` Dark Energy · `26.1%` Dark Matter · `4.9%` Ordinary Matter, Planck 2018) above interactive Dark Matter / Dark Energy stages.
- **§08 (The Giants of Emptiness):** Full-bleed `VoidExplorer` / `KBCRings` stage with giant diameter readout (`≈330 Mly` / `≈2.0 Gly` / `≈1.0 Gly`), inline citations, and bottom `ScaleChart` ribbon.
- **§09 (What Exists Inside a Void?):** Open-center full-bleed `VoidInterior` starfield with a sleek 4-column bottom dock of interactive flip/focus cards (or galaxy environment chart).
- **§10 (What Is a Black Hole?):** Full-bleed hero black hole stage with directional scrim, floating `Rₛ = 2GM/c²` callout, and bottom metrics strip.
- **§11 (How Are Black Holes Born?):** Full-bleed stellar evolution stage with connected 6-node horizontal `TimelineRail` and Sukhbold+ 2016 non-monotonic collapse note.
- **§12 (Anatomy of a Black Hole):** Full-bleed 3D labeled black hole with horizontal 5-part museum selector bar across the bottom edge.
- **§13 (Gravitational Lensing):** Full-bleed lensing demonstration with floating `α ≈ 2Rₛ/b` callout and minimal bottom mass/trajectory bar.
- **§14 (Near the Event Horizon):** Wide data-story header with tab switch between giant live `γ` time-dilation clocks and full-width interactive 3D `SpacetimeWell` curvature funnel.
- **§15 (Types of Black Holes):** `DataStoryHeader` + full-width logarithmic `MassChart` + 3-column horizontal taxonomy row.
- **§16 (Hawking Radiation):** Giant thermal comparison (`6.17 × 10⁻⁸ K` vs `2.725 K` CMB vs `2.1 × 10⁶⁷ yr`) + full-width `HawkingChart` + explicit theoretical-only notice.
- **§17 (Cosmic Voids vs Black Holes):** Clean architectural split comparison matrix with top regime badges and zero nested rounded cards.
- **§18 (What Do They Teach Us?):** Editorial 3-pillar data story with side-by-side **separate** `H₀ (km/s/Mpc)` and `S₈ (dimensionless)` charts (plus `Growth of structure` tab).
- **§19 (The Final Journey):** `FinalFrameStage` logarithmic zoom-out with crisp closing statement and Quiz CTA.
- **§20 (References & Sources):** Publication-style bibliography with left masthead, epistemic label legend, and grouped top-ruled source list.

### Preserved
- Exact 5-act structure (`src/data/sections.ts`), all 20 sections, all scientific corrections and citations, interactive glossary, 5-question quiz, and exact `public/ambient.mpeg` soundtrack (3.5 MB).

### Verification Note
- TypeScript (`npx tsc --noEmit`) and production build (`npm run build`) run and verified.
- Note: Automated browser screenshot capture, visual gallery generation, and ZIP packaging are not available in this environment.

---

# Previous Release — Holes in Space 3.0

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
