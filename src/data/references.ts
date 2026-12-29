export interface Ref {
  id: string;
  label: string;
  title: string;
  by: string;
  note: string;
  url: string;
  used: string;
}

export interface RefGroup {
  name: string;
  blurb: string;
  items: Ref[];
}

export const REFERENCES: RefGroup[] = [
  {
    name: "Black holes, relativity & gravitational waves",
    blurb: "Established observations, theoretical predictions, and the boundaries of each.",
    items: [
      { id: "eht2019", label: "EHT 2019", title: "First M87 Event Horizon Telescope results I–VI", by: "Event Horizon Telescope Collaboration (2019), ApJL 875, L1–L6", note: "First direct horizon-scale image of a black-hole shadow; M87* mass (6.5 ± 0.7) × 10⁹ M☉", url: "https://doi.org/10.3847/2041-8213/ab0ec7", used: "§03, §12, §15" },
      { id: "eht2022", label: "EHT 2022", title: "First Sagittarius A* Event Horizon Telescope results I–V", by: "Event Horizon Telescope Collaboration (2022), ApJL 930, L12–L17", note: "Horizon-scale image of the Milky Way's central supermassive black hole", url: "https://doi.org/10.3847/2041-8213/ac6674", used: "§12, §15" },
      { id: "gravity2020", label: "GRAVITY 2020", title: "Detection of the Schwarzschild precession in the orbit of the star S2", by: "GRAVITY Collaboration (2020), A&A 636, L5", note: "Strong-field test of general relativity at the Galactic centre", url: "https://arxiv.org/abs/2004.07187", used: "§15, §18" },
      { id: "gravity2022", label: "GRAVITY 2022", title: "Mass distribution in the Galactic Centre based on interferometric astrometry of multiple stellar orbits", by: "GRAVITY Collaboration (2022), A&A 657, L12", note: "Sgr A* mass (4.297 ± 0.012 stat ± 0.040 sys) × 10⁶ M☉", url: "https://arxiv.org/abs/2112.07478", used: "§03, §15" },
      { id: "sukhbold2016", label: "Sukhbold+ 2016", title: "Core-collapse supernovae from 9 to 120 solar masses based on neutrino-powered explosions", by: "Sukhbold, Ertl, Woosley, Brown & Janka (2016), ApJ 821, 38", note: "Non-monotonic explodability; fallback and failed/direct collapse depend on core structure & mass loss", url: "https://arxiv.org/abs/1510.04643", used: "§11" },
      { id: "ligo2016", label: "LIGO/Virgo 2016", title: "GW150914: observation of gravitational waves from a binary black hole merger", by: "LIGO Scientific & Virgo Collaborations (2016), PRL 116, 061102", note: "First direct detection; 36 + 29 M☉ → 62 M☉ remnant", url: "https://arxiv.org/abs/1602.03837", used: "§11, §15" },
      { id: "ligo2020", label: "LIGO/Virgo 2020", title: "GW190521: a binary black hole merger with a total mass of 150 M☉", by: "LIGO Scientific & Virgo Collaborations (2020), PRL 125, 101102 / PRD 102, 063026", note: "Intermediate-mass remnant (~142 M☉)", url: "https://arxiv.org/abs/2009.01075", used: "§15" },
      { id: "webb2012", label: "Webb+ 2012", title: "Radio detections during two state transitions of the intermediate-mass black hole HLX-1", by: "Webb et al. (2012), Science 337, 554–556", note: "Leading IMBH candidate (~10⁴ M☉ scale)", url: "https://arxiv.org/abs/1311.6918", used: "§15" },
      { id: "cygx1", label: "Miller-Jones+ 2021", title: "Cygnus X-1 contains a 21-solar-mass black hole", by: "Miller-Jones et al. (2021), Science 371, 1046", note: "Mass (21.2 ± 2.2 M☉) from radio parallax", url: "https://arxiv.org/abs/2106.11316", used: "§10, §15" },
      { id: "hawking1974", label: "Hawking 1974", title: "Black hole explosions?", by: "Hawking, S. W. (1974), Nature 248, 30", note: "Hawking radiation — theoretical prediction, not directly observed from astrophysical black holes", url: "https://doi.org/10.1038/248030a0", used: "§16" },
      { id: "schwarzschild1916", label: "Schwarzschild 1916", title: "Über das Gravitationsfeld eines Massenpunktes nach der Einsteinschen Theorie", by: "Schwarzschild, K. (1916), Sitzungsber. Preuss. Akad. Wiss.", note: "Exact exterior vacuum solution: rₛ = 2GM/c² ≈ 2.95 km per M☉", url: "https://doi.org/10.1007/BF01627739", used: "§10, §12, §14, §17" },
      { id: "kerr1963", label: "Kerr 1963", title: "Gravitational field of a spinning mass as an example of algebraically special metrics", by: "Kerr, R. P. (1963), Phys. Rev. Lett. 11, 237", note: "Rotating black holes; frame dragging and shifted shadow", url: "https://doi.org/10.1103/PhysRevLett.11.237", used: "§12" },
      { id: "bardeen1973", label: "Bardeen 1973", title: "Timelike and null geodesics in the Kerr metric", by: "Bardeen, J. M. (1973), in Black Holes (Les Houches lectures)", note: "Critical shadow radius √27 GM/c² ≈ 2.6 rₛ (non-spinning)", url: "https://ui.adsabs.harvard.edu/abs/1973blho.conf..215B/abstract", used: "§12, §13" },
      { id: "cardoso2019", label: "Cardoso & Pani 2019", title: "Testing the nature of dark compact objects: a status report", by: "Cardoso, V. & Pani, P. (2019), Living Rev. Relativ. 22, 4", note: "Review of event-horizon tests and gravitational-wave signatures", url: "https://arxiv.org/abs/1904.05363", used: "§17" },
      { id: "nasa-bh", label: "NASA Black Holes", title: "NASA Science — Black Holes", by: "NASA Science", note: "Mission explainers and observational summaries", url: "https://science.nasa.gov/universe/black-holes/", used: "§10–16" },
    ],
  },
  {
    name: "Space agencies & surveys",
    blurb: "Primary mission and large-scale survey portals.",
    items: [
      { id: "lambda", label: "NASA LAMBDA", title: "LAMBDA — Legacy Archive for Microwave Background Data Analysis", by: "NASA / GSFC", note: "WMAP, Planck and CMB data products", url: "https://lambda.gsfc.nasa.gov/", used: "CMB, Cold Spot" },
      { id: "wmap", label: "NASA WMAP", title: "Wilkinson Microwave Anisotropy Probe (WMAP)", by: "NASA", note: "All-sky CMB survey where the Cold Spot was first identified", url: "https://map.gsfc.nasa.gov/", used: "§08" },
      { id: "nasa-de", label: "NASA Dark Energy", title: "What is dark energy?", by: "NASA Science", note: "Overview of accelerating expansion and dark energy", url: "https://science.nasa.gov/astrophysics/focus-areas/what-is-dark-energy/", used: "§07, §18" },
      { id: "esa-planck", label: "ESA Planck", title: "Planck mission overview", by: "European Space Agency (ESA)", note: "High-precision CMB maps behind ΛCDM parameters", url: "https://www.esa.int/Science_Exploration/Space_Science/Planck", used: "§06, §07, §18" },
      { id: "esa-euclid", label: "ESA Euclid", title: "Euclid mission", by: "European Space Agency (ESA)", note: "Mapping dark matter, dark energy, and cosmic voids", url: "https://www.esa.int/Science_Exploration/Space_Science/Euclid", used: "§18" },
      { id: "sdss", label: "SDSS", title: "Sloan Digital Sky Survey (SDSS)", by: "SDSS Collaboration", note: "Major galaxy redshift surveys and void catalogues", url: "https://www.sdss.org/", used: "§04, §05, §09" },
      { id: "desi", label: "DESI", title: "Dark Energy Spectroscopic Instrument (DESI)", by: "DESI Collaboration / LBNL", note: "BAO, large-scale structure, and evolving dark energy tests", url: "https://www.desi.lbl.gov/", used: "§07, §18" },
      { id: "2df", label: "2dFGRS", title: "2dF Galaxy Redshift Survey", by: "2dFGRS Team", note: "~220,000 galaxy redshifts mapping the cosmic web", url: "http://www.2dfgrs.net/", used: "§04, §05" },
      { id: "millennium", label: "Millennium Sim.", title: "The Millennium Simulation Project", by: "Max Planck Institute for Astrophysics", note: "10-billion-particle ΛCDM structure-formation run", url: "https://wwwmpa.mpa-garching.mpg.de/galform/virgo/millennium/", used: "§05" },
    ],
  },
  {
    name: "Voids, the cosmic web & structure formation",
    blurb: "Peer-reviewed foundations of large-scale under-densities.",
    items: [
      { id: "pan2012", label: "Pan+ 2012", title: "Cosmic voids in Sloan Digital Sky Survey Data Release 7", by: "Pan, D. C., Vogeley, M. S., Hoyle, F., Choi, Y.-Y. & Park, C. (2012), MNRAS 421, 926", note: "62% void volume filling factor in the SDSS DR7 sample (VoidFinder; 1,054 voids with R_eff > 10 h⁻¹ Mpc)", url: "https://arxiv.org/abs/1103.4156", used: "§04" },
      { id: "kirshner1981", label: "Kirshner+ 1981", title: "A million cubic megaparsec void in Boötes?", by: "Kirshner, Oemler, Schechter & Shectman (1981), ApJ 248, L57", note: "Discovery of the Boötes Void", url: "https://ui.adsabs.harvard.edu/abs/1981ApJ...248L..57K/abstract", used: "§08" },
      { id: "delapparent1986", label: "de Lapparent+ 1986", title: "A slice of the Universe", by: "de Lapparent, Geller & Huchra (1986), ApJ 302, L1", note: "CfA redshift slice showing voids and galaxy walls", url: "https://ui.adsabs.harvard.edu/abs/1986ApJ...302L...1D/abstract", used: "§05" },
      { id: "vdw2011", label: "van de Weygaert+ 2011", title: "Cosmic voids: structure, dynamics and galaxies", by: "van de Weygaert & Platen (2011), IJMPS", note: "Comprehensive review of void structure & dynamics", url: "https://arxiv.org/abs/0912.2997", used: "§04, §06" },
      { id: "hamaus2014", label: "Hamaus+ 2014", title: "Universal density profile for cosmic voids", by: "Hamaus, Sutter & Wandelt (2014), PRL 112, 251302", note: "Radial density profile functional form", url: "https://arxiv.org/abs/1403.5499", used: "§04, §09" },
      { id: "cautun2014", label: "Cautun+ 2014", title: "Evolution of the cosmic web", by: "Cautun, van de Weygaert, Jones & Frenk (2014), MNRAS 441, 2923", note: "Mass and volume fractions of nodes, filaments, walls, and voids", url: "https://arxiv.org/abs/1401.7866", used: "§05" },
      { id: "springel2005", label: "Springel+ 2005", title: "Simulating the joint evolution of quasars, galaxies and their large-scale distribution", by: "Springel et al. (2005), Nature 435, 629", note: "Millennium cosmic-web simulation", url: "https://arxiv.org/abs/astro-ph/0504097", used: "§05" },
      { id: "pisani2019", label: "Pisani+ 2019", title: "Cosmic voids: a novel probe to shed light on our Universe", by: "Pisani et al. (2019), Astro2020 white paper", note: "Voids as precision cosmological probes", url: "https://arxiv.org/abs/1903.05161", used: "§18" },
      { id: "tully2014", label: "Tully+ 2014", title: "The Laniakea supercluster of galaxies", by: "Tully, Courtois, Hoffman & Pomarède (2014), Nature 513, 71", note: "Supercluster defined by peculiar galaxy flows", url: "https://arxiv.org/abs/1409.0880", used: "§08" },
      { id: "gott2005", label: "Gott+ 2005", title: "A map of the Universe", by: "Gott et al. (2005), ApJ 624, 463", note: "Sloan Great Wall (~1.37 billion ly)", url: "https://arxiv.org/abs/astro-ph/0310571", used: "§05" },
      { id: "horvath2014", label: "Horváth+ 2014", title: "A possible filigree structure in the gamma-ray burst distribution", by: "Horváth, Hakkila & Bagoly (2014), A&A 561, L12", note: "Claimed Hercules–Corona Borealis structure; significance disputed", url: "https://arxiv.org/abs/1401.0533", used: "§08" },
      { id: "zeldovich1970", label: "Zel'dovich 1970", title: "Gravitational instability: an approximate theory for large density perturbations", by: "Zel'dovich (1970), A&A 5, 84", note: "Approximation powering the cosmic-web simulations", url: "https://ui.adsabs.harvard.edu/abs/1970A%26A.....5...84Z/abstract", used: "§05, §06" },
    ],
  },
  {
    name: "Dark matter & dark energy",
    blurb: "Observational evidence for the invisible architecture.",
    items: [
      { id: "rubin1980", label: "Rubin+ 1980", title: "Rotational properties of 21 Sc galaxies", by: "Rubin, Ford & Thonnard (1980), ApJ 238, 471", note: "Flat galaxy rotation curves", url: "https://ui.adsabs.harvard.edu/abs/1980ApJ...238..471R/abstract", used: "§07" },
      { id: "clowe2006", label: "Clowe+ 2006", title: "A direct empirical proof of the existence of dark matter", by: "Clowe et al. (2006), ApJL 648, L109", note: "Bullet Cluster weak-lensing offset", url: "https://arxiv.org/abs/astro-ph/0608407", used: "§07" },
      { id: "planck2018", label: "Planck 2018", title: "Planck 2018 results. VI. Cosmological parameters", by: "Aghanim et al. (2020), A&A 641, A6", note: "H₀ = 67.4 ± 0.5 km/s/Mpc (base), Ω_Λ ≈ 0.689, Ω_c/Ω_m ≈ 0.84–0.85, S₈ ≈ 0.832 ± 0.013", url: "https://arxiv.org/abs/1807.06209", used: "§03, §07, §18" },
      { id: "desi2024", label: "DESI 2024", title: "DESI 2024 VI: Cosmological constraints from BAO", by: "DESI Collaboration, Adame et al. (2024)", note: "Dataset-dependent hints of evolving dark energy", url: "https://arxiv.org/abs/2404.03002", used: "§07, §18" },
    ],
  },
  {
    name: "Supervoids, the Cold Spot, H₀ & S₈ tensions",
    blurb: "Where cosmology remains actively debated.",
    items: [
      { id: "szapudi2015", label: "Szapudi+ 2015", title: "Detection of a supervoid aligned with the Cold Spot of the CMB", by: "Szapudi et al. (2015), MNRAS 450, 288", note: "R = 220 ± 50 h⁻¹ Mpc, z = 0.22 ± 0.03", url: "https://arxiv.org/abs/1405.1566", used: "§08" },
      { id: "kovacs2022", label: "Kovács+ 2022", title: "The DES view of the Eridanus supervoid and the CMB Cold Spot", by: "Kovács et al. (2022), MNRAS 510, 216", note: "Standard ΛCDM ISW accounts for ≈10–20% of the Cold Spot decrement", url: "https://arxiv.org/abs/2112.07699", used: "§08" },
      { id: "mackenzie2017", label: "Mackenzie+ 2017", title: "Evidence against a supervoid causing the CMB Cold Spot", by: "Mackenzie et al. (2017), MNRAS 470, 2328", note: "Counter-evidence from redshift survey", url: "https://arxiv.org/abs/1704.03814", used: "§08" },
      { id: "vielva2004", label: "Vielva+ 2004", title: "Detection of non-Gaussianity in WMAP 1-year data using spherical wavelets", by: "Vielva et al. (2004), ApJ 609, 22", note: "First identification of the CMB Cold Spot", url: "https://arxiv.org/abs/astro-ph/0310273", used: "§08" },
      { id: "keenan2013", label: "Keenan+ 2013", title: "Evidence for a ~300 Mpc scale under-density in the local galaxy distribution", by: "Keenan, Barger & Cowie (2013), ApJ 775, 62", note: "Proposed local KBC Void", url: "https://arxiv.org/abs/1304.2884", used: "§08" },
      { id: "riess2022", label: "SH0ES 2022", title: "A comprehensive measurement of the local value of the Hubble constant (SH0ES)", by: "Riess et al. (2022), ApJL 934, L7", note: "H₀ = 73.04 ± 1.04 km/s/Mpc (Cepheids + SNe Ia)", url: "https://arxiv.org/abs/2112.04510", used: "§18" },
      { id: "wong2020", label: "H0LiCOW 2020", title: "H0LiCOW XIII: A 2.4% measurement of H₀ from lensed quasars", by: "Wong et al. (2020), MNRAS 498, 1420", note: "H₀ = 73.3 +1.7/−1.8 km/s/Mpc", url: "https://arxiv.org/abs/1907.04869", used: "§18" },
      { id: "kenworthy2019", label: "Kenworthy+ 2019", title: "The local perspective on the Hubble tension: local structure does not impact H₀", by: "Kenworthy, Scolnic & Riess (2019), ApJ 875, 145", note: "SNe Ia constraint against a void explaining the tension", url: "https://arxiv.org/abs/1901.08681", used: "§08" },
      { id: "heymans2021", label: "KiDS-1000 2021", title: "KiDS-1000 cosmology: multi-probe weak gravitational lensing and spectroscopic clustering", by: "Heymans et al. (2021), A&A 646, A140", note: "S₈ = 0.766 +0.020/−0.014 (dimensionless, 3×2pt)", url: "https://arxiv.org/abs/2007.15632", used: "§18" },
      { id: "abbott2022", label: "DES Y3 2022", title: "Dark Energy Survey Year 3 results: cosmological constraints from galaxy clustering and weak lensing", by: "Abbott et al. (2022), PRD 105, 023520", note: "S₈ = 0.776 ± 0.017 (dimensionless, 3×2pt)", url: "https://arxiv.org/abs/2105.13549", used: "§18" },
    ],
  },
  {
    name: "Galaxies in different environments",
    blurb: "How low-density environments shape galaxy evolution.",
    items: [
      { id: "dressler1980", label: "Dressler 1980", title: "Galaxy morphology in rich clusters: implications for the formation and evolution of galaxies", by: "Dressler (1980), ApJ 236, 351", note: "Morphology–density relation", url: "https://ui.adsabs.harvard.edu/abs/1980ApJ...236..351D/abstract", used: "§09" },
      { id: "rojas2004", label: "Rojas+ 2004", title: "Photometric properties of void galaxies in the SDSS", by: "Rojas et al. (2004), ApJ 617, 50", note: "Void galaxies tend to be bluer and more star-forming", url: "https://arxiv.org/abs/astro-ph/0307296", used: "§09" },
      { id: "kreckel2012", label: "Kreckel+ 2012", title: "The Void Galaxy Survey: optical properties and H I content", by: "Kreckel et al. (2012), AJ 144, 16", note: "Gas-rich, blue dwarf galaxies inside voids", url: "https://arxiv.org/abs/1204.5186", used: "§09" },
    ],
  },
];

export const REF_BY_ID: Record<string, Ref> = REFERENCES.flatMap((g) => g.items).reduce(
  (acc, r) => {
    acc[r.id] = r;
    return acc;
  },
  {} as Record<string, Ref>
);
