export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  sourceId: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "q-void-volume",
    question: "How should the frequently cited ~62% cosmic void volume fraction be interpreted?",
    options: [
      "As a universal, precisely fixed constant true for every galaxy survey",
      "As a result from the SDSS DR7 void catalogue (Pan et al. 2012) that depends on the void-finding algorithm and survey",
      "As the fraction of total cosmic mass contained inside voids",
      "As the percentage of spacetime missing inside black-hole horizons",
    ],
    correct: 1,
    explanation:
      "Pan, Vogeley, Hoyle, Choi & Park (2012) found a 62% filling factor in SDSS DR7 using the VoidFinder algorithm. Other definitions, tracers, or density thresholds yield different fractions.",
    sourceId: "pan2012",
  },
  {
    id: "q-gr",
    question: "How do cosmic voids and black holes relate to Einstein's general relativity?",
    options: [
      "They obey completely separate, incompatible laws of gravity",
      "Only black holes obey general relativity; voids obey Newtonian physics exclusively",
      "Both are described within general relativity, representing vastly different physical regimes",
      "Neither involves spacetime curvature",
    ],
    correct: 2,
    explanation:
      "Both phenomena emerge from the same fundamental theory — general relativity. Voids probe the weak-field expanding cosmological regime, while black holes probe extreme strong-field curvature.",
    sourceId: "schwarzschild1916",
  },
  {
    id: "q-bh-birth",
    question: "Which statement most accurately describes stellar-mass black-hole formation?",
    options: [
      "Every star above exactly 20 solar masses explodes in a bright supernova and forms a black hole",
      "Formation depends on mass, metallicity, mass loss, core structure, and binary history, and can occur via supernova, fallback, or direct/failed collapse",
      "Only stars below 8 solar masses collapse into black holes",
      "Black holes always form from the collision of cosmic voids",
    ],
    correct: 1,
    explanation:
      "Modern stellar-evolution models (e.g., Sukhbold et al. 2016) show non-monotonic explodability. There is no universal 20–25 M☉ threshold; fallback and failed/direct collapse are viable pathways.",
    sourceId: "sukhbold2016",
  },
  {
    id: "q-hawking",
    question: "What is the current observational status of Hawking radiation?",
    options: [
      "Directly photographed around M87* by the Event Horizon Telescope",
      "Detected regularly from stellar-mass black holes like Cygnus X-1",
      "A theoretical prediction of quantum field theory in curved spacetime — not directly observed from astrophysical black holes",
      "Disproven by gravitational-wave detections",
    ],
    correct: 2,
    explanation:
      "Hawking (1974) predicted a thermal temperature T ≈ 6.17 × 10⁻⁸ K × (M☉/M). For astrophysical black holes this is far colder than the 2.725 K CMB, so it has never been directly observed.",
    sourceId: "hawking1974",
  },
  {
    id: "q-tensions",
    question: "Why must H₀ and S₈ measurements be shown on separate scientific charts?",
    options: [
      "They are measured by the same telescope in different years",
      "H₀ has units of km/s/Mpc (expansion rate) whereas S₈ is dimensionless (matter-clustering amplitude) — mixing them on one axis is physically meaningless",
      "S₈ is strictly larger than H₀",
      "H₀ is only theoretical while S₈ is only observational",
    ],
    correct: 1,
    explanation:
      "Plotting physically distinct quantities with incompatible units on a single axis misleads interpretation. Proper scientific visualization separates H₀ (km/s/Mpc) and S₈ (dimensionless).",
    sourceId: "planck2018",
  },
];
