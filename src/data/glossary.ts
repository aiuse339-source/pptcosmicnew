export interface GlossaryEntry {
  id: string;
  term: string;
  category: string;
  definition: string;
  explanation: string;
  equation?: string;
  equationLabel?: string;
  sourceId?: string;
  caveat?: string;
}

export const GLOSSARY: Record<string, GlossaryEntry> = {
  "cosmic-void": {
    id: "cosmic-void",
    term: "Cosmic Void",
    category: "Large-scale structure",
    definition: "A vast, under-dense region of the cosmic web containing far fewer galaxies and less matter than the cosmic mean.",
    explanation:
      "Voids are not empty vacuums or holes in spacetime. They still contain sparse dwarf galaxies, diffuse intergalactic gas, dark matter, relic neutrinos, and cosmic microwave background radiation. Their volume fraction and internal density depend strongly on the void-finding algorithm, tracer galaxies, survey depth, and radial position inside the void.",
    equation: "δ(r) = [ρ(r) − ρ̄] / ρ̄",
    equationLabel: "Density contrast (cannot drop below δ = −1)",
    sourceId: "pan2012",
    caveat: "Pan et al. (2012) measured a 62% volume filling factor in SDSS DR7 using VoidFinder — this depends on methodology and is not a single universal constant.",
  },
  "general-relativity": {
    id: "general-relativity",
    term: "General Relativity",
    category: "Fundamental physics",
    definition: "Einstein's geometric theory of gravitation describing how mass and energy curve spacetime.",
    explanation:
      "Both cosmic voids and black holes are governed by the exact same fundamental equations of general relativity. The difference is the physical regime: cosmic voids live in the weak-field, expanding cosmological limit (FLRW + perturbations), whereas black holes occupy the extreme strong-field, compact-curvature regime (Schwarzschild / Kerr metrics).",
    equation: "Gμν + Λgμν = (8πG / c⁴) Tμν",
    equationLabel: "Einstein field equations",
    sourceId: "schwarzschild1916",
  },
  "schwarzschild": {
    id: "schwarzschild",
    term: "Schwarzschild Radius",
    category: "Black-hole physics",
    definition: "The event-horizon radius of a non-rotating, uncharged black hole of mass M.",
    explanation:
      "Any mass compressed within its Schwarzschild radius forms a one-way causal boundary. For the Sun, this corresponds to roughly 2.95 km; for Earth, approximately 8.9 millimetres.",
    equation: "rₛ = 2GM / c² ≈ 2.95 km × (M / M☉)",
    equationLabel: "Schwarzschild radius",
    sourceId: "schwarzschild1916",
    caveat: "Real astrophysical black holes generally spin and are described by the Kerr metric, where the horizon radius and shadow shape depend on spin.",
  },
  "hawking": {
    id: "hawking",
    term: "Hawking Radiation",
    category: "Quantum gravity (theory)",
    definition: "The predicted thermal emission of radiation from a black hole's event horizon arising from quantum field theory in curved spacetime.",
    explanation:
      "Hawking's 1974 calculation implies a black hole radiates like a blackbody whose temperature decreases with mass. Stellar-mass and supermassive black holes are far colder than the 2.725 K cosmic microwave background, so they absorb more energy than they emit and would take vastly longer than the current age of the Universe to evaporate.",
    equation: "T_H = ħc³ / (8πGMk_B) ≈ 6.17 × 10⁻⁸ K × (M☉ / M)",
    equationLabel: "Hawking temperature",
    sourceId: "hawking1974",
    caveat: "Theoretical prediction only — Hawking radiation has never been directly observed from an astrophysical black hole.",
  },
  "dark-matter": {
    id: "dark-matter",
    term: "Dark Matter",
    category: "Cosmology",
    definition: "Non-luminous, non-baryonic matter inferred from gravitational effects such as galaxy rotation curves, gravitational lensing, and large-scale structure growth.",
    explanation:
      "Under the standard ΛCDM model calibrated by Planck 2018, cold dark matter makes up roughly 84–85% of all matter in the Universe (about 26% of the total energy budget), forming the gravitational scaffolding in which luminous galaxies assemble.",
    sourceId: "planck2018",
    caveat: "Its particle identity remains unknown despite decades of direct, indirect, and collider searches.",
  },
  "dark-energy": {
    id: "dark-energy",
    term: "Dark Energy",
    category: "Cosmology",
    definition: "The component driving the accelerated expansion of the Universe in standard cosmology.",
    explanation:
      "In flat ΛCDM, dark energy accounts for roughly 69% (≈68.9% in Planck 2018) of the total energy density today. Estimates placing the onset of acceleration around 5–6 billion years ago depend on the assumed cosmological model and its parameters rather than being a directly observed timestamp.",
    sourceId: "desi2024",
    caveat: "Whether dark energy is a strict cosmological constant (Λ) or evolves with time remains an open question.",
  },
  "core-collapse": {
    id: "core-collapse",
    term: "Core Collapse & Fallback",
    category: "Stellar astrophysics",
    definition: "The gravitational implosion of a massive star's iron core once nuclear fusion can no longer support it.",
    explanation:
      "Stellar-mass black-hole formation is more complex than a single mass threshold. Outcomes include a successful core-collapse supernova leaving a compact remnant, fallback black-hole formation when ejected material fails to escape, or direct/failed collapse with little or no bright explosion. Fate depends on initial mass, metallicity, stellar winds/mass loss, internal core structure, binary interactions, and evolutionary history.",
    sourceId: "sukhbold2016",
    caveat: "There is no universal 20–25 M☉ cut-off separating neutron stars from black holes.",
  },
  "hubble-tension": {
    id: "hubble-tension",
    term: "Hubble Tension (H₀)",
    category: "Open cosmology",
    definition: "The persistent disagreement between early-universe inferences and late-universe direct measurements of today's expansion rate, H₀.",
    explanation:
      "CMB-based ΛCDM inference (Planck 2018) gives H₀ = 67.4 ± 0.5 km/s/Mpc, while local distance-ladder measurements (SH0ES 2022) report 73.04 ± 1.04 km/s/Mpc. H₀ carries physical units of km/s/Mpc and must never be plotted on the same numerical axis as the dimensionless S₈ parameter.",
    equation: "v ≈ H₀ · d   (units: km s⁻¹ Mpc⁻¹)",
    equationLabel: "Hubble–Lemaître law (low redshift)",
    sourceId: "riess2022",
    caveat: "Whether the discrepancy reflects unknown systematics or physics beyond ΛCDM remains unresolved.",
  },
  "s8-tension": {
    id: "s8-tension",
    term: "S₈ Tension",
    category: "Open cosmology",
    definition: "A mild-to-moderate discrepancy between CMB-inferred and weak-lensing measurements of how strongly matter clusters today.",
    explanation:
      "S₈ combines the amplitude of matter fluctuations (σ₈) with the matter density fraction (Ωₘ). Planck 2018 infers S₈ = 0.832 ± 0.013, while low-redshift weak-lensing surveys such as KiDS-1000 (0.766 +0.020/−0.014) and DES Y3 (0.776 ± 0.017) tend to find slightly lower values.",
    equation: "S₈ ≡ σ₈ √(Ωₘ / 0.3)",
    equationLabel: "Dimensionless clustering parameter",
    sourceId: "heymans2021",
    caveat: "S₈ is dimensionless and must be plotted on its own separate axis from H₀.",
  },
};
