export type StructKind = "observed" | "proposed" | "disputed" | "reference";

export interface Structure {
  name: string;
  ly: number;
  kind: StructKind;
  note: string;
  source: string;
}

/** Characteristic sizes (diameters / longest dimension) in light-years, ascending. Approximate. */
export const STRUCTURES: Structure[] = [
  { name: "Milky Way (disc)", ly: 1e5, kind: "observed", note: "≈100,000 ly across", source: "NASA" },
  { name: "Local Group", ly: 1e7, kind: "observed", note: "≈10 million ly; two dozen+ galaxies", source: "Order of magnitude, e.g. McConnachie 2012" },
  { name: "Virgo (Local) Supercluster", ly: 1.1e8, kind: "observed", note: "≈110 million ly", source: "Classical estimate" },
  { name: "Boötes Void", ly: 3.3e8, kind: "observed", note: "Most-cited estimate; some sources give ≈250–400 Mly", source: "Kirshner et al. 1981" },
  { name: "Laniakea Supercluster", ly: 5.2e8, kind: "observed", note: "≈520 million ly, defined by galaxy flows", source: "Tully et al. 2014, Nature" },
  { name: "Sloan Great Wall", ly: 1.37e9, kind: "observed", note: "≈1.4 billion ly galaxy wall", source: "Gott et al. 2005, ApJ 624, 463" },
  { name: "KBC Void (proposed)", ly: 2.0e9, kind: "proposed", note: "R ≈ 300 Mpc claimed; existence/depth debated", source: "Keenan, Barger & Cowie 2013" },
  { name: "Eridanus Supervoid (proposed)", ly: 2.1e9, kind: "proposed", note: "R = 220 ± 50 h⁻¹ Mpc ⇒ ≈2 billion ly", source: "Szapudi et al. 2015" },
  { name: "Hercules–Corona Borealis Great Wall (disputed)", ly: 1e10, kind: "disputed", note: "≈10 billion ly claimed; significance disputed", source: "Horváth et al. 2014" },
  { name: "Observable Universe", ly: 9.3e10, kind: "reference", note: "≈93 billion ly diameter (comoving)", source: "ΛCDM, Planck 2018" },
];

export const KIND_COLOR: Record<StructKind, string> = {
  observed: "#83E8FF",
  proposed: "#B79BFF",
  disputed: "#FFC16B",
  reference: "#F5F7FF",
};
