export const SCENES = [
  {
    id: 1,
    code: '01',
    shortLabel: 'ADMIN',
    title: '01 — SYSTEMIC ADMINISTRATION',
    headline: '100 nm Nanomaterial Enters Circulation',
    scale: 'MACRO → 100 nm',
    status: 'INJECTION BOLUS',
    body:
      'NET STOP nanomaterials (proposed diameter: 100 nm) enter systemic circulation via intravenous injection. Surrounded by flowing red blood cells, plasma proteins, and arterial shear flow, the camera locks onto our lead polymer–lipid hybrid nanomaterial.',
    plainEnglish:
      'We inject millions of 100 nm smart nanomaterials into the bloodstream. Think of each one as a microscopic 3-in-1 rescue pod surfing down a high-speed river of blood cells.',
    pills: ['Diameter: 100 nm', 'IV Administration', 'Polymer–Lipid Hybrid'],
    telemetry: { netosis: 92, histones: 88, efferocytosis: 10, endothelium: 34, gsk: 0, nah: 0, ac2: 0 },
  },
  {
    id: 2,
    code: '02',
    shortLabel: 'REVEAL',
    title: '02 — NANOMATERIAL REVEAL',
    headline: 'Three-Compartment Hybrid Nanomaterial',
    scale: '100 nm X-RAY',
    status: '3D CUTAWAY',
    body:
      'Time freezes as the 100 nm nanomaterial rotates in 3D and opens into an X-ray cutaway—revealing its PEG brush coating, KLWVLPKGGGC collagen-IV-binding peptides, phospholipid bilayer loaded with GSK484, aqueous compartment carrying NAH, and central PLGA depot encapsulating Ac2-26.',
    plainEnglish:
      'Three cargos in one nanomaterial—packed into separate layers like a nesting doll so each drug stays protected and releases in exact sequence.',
    pills: ['Phospholipid Bilayer', 'PEG + KLWVLPKGGGC', 'GSK484 • NAH • Ac2-26'],
    telemetry: { netosis: 92, histones: 88, efferocytosis: 10, endothelium: 34, gsk: 0, nah: 0, ac2: 0 },
  },
  {
    id: 3,
    code: '03',
    shortLabel: 'JOURNEY',
    title: '03 — THE BLOODSTREAM JOURNEY',
    headline: 'PEG Brush Hydrophilic Stealth Shield',
    scale: 'ARTERIAL FLOW',
    status: 'STEALTH TRANSIT',
    body:
      'Returning to rapid circulation, outer PEG chains form a protective hydrophilic brush layer around the nanomaterial. This stealth surface reduces unwanted plasma protein adsorption and particle aggregation during transit.',
    plainEnglish:
      'The glowing orange PEG brush acts like a non-stick hydrophilic shield, deflecting blood proteins so the nanomaterial stays clean and reaches the injury intact.',
    pills: ['PEG Brush Coating', 'Hydrophilic Barrier', 'Anti-Aggregation'],
    telemetry: { netosis: 94, histones: 90, efferocytosis: 10, endothelium: 32, gsk: 0, nah: 0, ac2: 0 },
  },
  {
    id: 4,
    code: '04',
    shortLabel: 'INJURY',
    title: '04 — IDENTIFYING THE INJURY',
    headline: 'Plaque Erosion & Exposed Collagen IV',
    scale: 'VESSEL WALL',
    status: 'TARGET DETECTED',
    body:
      'Approaching an arterial plaque erosion site: unlike rupture, the fibrous cap remains intact—but endothelial cells are damaged or lost, exposing the subendothelial basement membrane and collagen IV while NETs (DNA, histones, NE, and MPO) drive inflammation and platelet activation.',
    plainEnglish:
      'Inflammation strips off the vessel’s inner lining while the cap below stays intact—exposing Collagen IV like a glowing landing pad amid toxic NET webs.',
    pills: ['Intact Fibrous Cap', 'Exposed Collagen IV', 'NETs: DNA, Histones, NE, MPO'],
    telemetry: { netosis: 96, histones: 94, efferocytosis: 12, endothelium: 28, gsk: 0, nah: 0, ac2: 0 },
  },
  {
    id: 5,
    code: '05',
    shortLabel: 'DOCKING',
    title: '05 — MOLECULAR RECOGNITION',
    headline: 'KLWVLPKGGGC Locks onto Collagen IV',
    scale: 'LIGAND DOCKING',
    status: 'ACTIVE TARGETING',
    body:
      'Surface-attached KLWVLPKGGGC peptides recognize and bind directly to exposed collagen IV fibers at the denuded basement membrane. The 100 nm nanomaterial anchors selectively at the damaged vascular surface instead of distributing systemically.',
    plainEnglish:
      'The silver KLWVLPKGGGC peptide hooks snap onto exposed Collagen IV like molecular Velcro, locking the nanomaterial right onto the injury site.',
    pills: ['KLWVLPKGGGC Peptide', 'Collagen-IV Binding', 'Site-Specific Anchoring'],
    telemetry: { netosis: 95, histones: 92, efferocytosis: 14, endothelium: 30, gsk: 5, nah: 3, ac2: 0 },
  },
  {
    id: 6,
    code: '06',
    shortLabel: 'WAVE 1',
    title: '06 — THE FIRST THERAPEUTIC WAVE',
    headline: 'Sequential Release: Bilayer GSK484 → Aqueous NAH',
    scale: 'COMPARTMENT RELEASE',
    status: 'SEQUENTIAL WAVE 1',
    body:
      'X-ray view reveals compartment-based sequential release: first, hydrophobic GSK484 partitions out from between the phospholipid tails; next, as membrane permeability increases, hydrophilic NAH diffuses out of the aqueous compartment—while the central PLGA depot holds Ac2-26 intact for delayed release.',
    plainEnglish:
      'Watch the sequence: (1) Purple GSK484 exits the fatty outer bilayer first, (2) Blue NAH floods out of the watery middle layer next, and (3) Pink Ac2-26 stays safely locked in the PLGA core for Wave 2.',
    pills: ['1st: GSK484 (Bilayer)', '2nd: NAH (Aqueous)', 'Held: Ac2-26 (PLGA Core)'],
    telemetry: { netosis: 74, histones: 66, efferocytosis: 18, endothelium: 38, gsk: 78, nah: 70, ac2: 6 },
  },
  {
    id: 7,
    code: '07',
    shortLabel: 'PREVENT',
    title: '07 — PREVENT: GSK484',
    headline: 'PAD4 Inhibition Stops NET Formation',
    scale: 'INTRACELLULAR',
    status: 'PAD4 INHIBITED',
    body:
      'Zooming inside a neutrophil: PAD4 normally citrullinates positively charged histones, weakening DNA binding so chromatin decondenses into NETs (DNA, histones, NE, MPO). GSK484 binds and inhibits PAD4, reducing histone citrullination and suppressing PAD4-dependent NET formation.',
    plainEnglish:
      'GSK484 jams the PAD4 enzyme inside the neutrophil, keeping DNA tightly coiled so fewer toxic NET webs explode into the bloodstream.',
    pills: ['GSK484 Inhibits PAD4', '↓ Histone Citrullination', '↓ PAD4-Dependent NETs'],
    telemetry: { netosis: 26, histones: 60, efferocytosis: 24, endothelium: 54, gsk: 94, nah: 78, ac2: 16 },
  },
  {
    id: 8,
    code: '08',
    shortLabel: 'RESOLVE',
    title: '08 — NEUTRALISE AND RESOLVE',
    headline: 'NAH Histone Capture & Delayed PLGA Ac2-26 Release',
    scale: 'DUAL MOLECULAR',
    status: 'SEQUENTIAL WAVE 2',
    body:
      'Left: Negatively charged NAH binds positively charged extracellular histones electrostatically, neutralizing cytotoxicity. Right: The PLGA depot gradually degrades to release Ac2-26 in Wave 2—activating pro-resolving FPR2/ALX signalling to regulate neutrophils and drive macrophage efferocytosis.',
    plainEnglish:
      'NAH neutralizes toxic histones already outside, while the PLGA core now slowly dissolves to drip out Ac2-26—activating cleanup macrophages to clear dead cells and resolve inflammation.',
    pills: ['NAH (−) ↔ Histones (+)', 'Wave 2: PLGA → Ac2-26', 'FPR2/ALX & Efferocytosis'],
    telemetry: { netosis: 18, histones: 16, efferocytosis: 86, endothelium: 78, gsk: 97, nah: 95, ac2: 76 },
  },
  {
    id: 9,
    code: '09',
    shortLabel: 'OUTCOME',
    title: '09 — THE EXPECTED OUTCOME',
    headline: 'Protected Endothelium & Less Thrombogenic Wall',
    scale: 'VASCULAR RECOVERY',
    status: 'THERAPEUTIC GOAL',
    body:
      'Returning to the arterial wall, NET STOP’s three complementary mechanisms converge: reduced PAD4-dependent NET formation, reduced extracellular histone-mediated injury, improved inflammation resolution, potential preservation of endothelial integrity, and a less thrombogenic local environment.',
    plainEnglish:
      'Mission accomplished: fewer NETs, neutralized histones, resolved inflammation, protected vessel lining, and reduced risk of plaque-erosion thrombosis.',
    pills: ['↓ NETs & Histones', '↑ Inflammation Resolution', '↓ Thrombogenic Risk'],
    telemetry: { netosis: 12, histones: 10, efferocytosis: 95, endothelium: 92, gsk: 99, nah: 98, ac2: 94 },
  },
];

export const NANOPARTICLE_CALLOUTS = [
  {
    id: 'peptide',
    title: 'Collagen-IV-Binding Peptide',
    sub: 'KLWVLPKGGGC Targeting Ligand',
    color: '#cbd5e1',
    anchor: [0.0, 2.35, 0.25],
    offset: [-190, -140],
  },
  {
    id: 'peg',
    title: 'PEG Coating (Brush)',
    sub: 'Protective Hydrophilic Stealth Layer',
    color: '#fb923c',
    anchor: [1.55, 1.65, 0.35],
    offset: [170, -130],
  },
  {
    id: 'bilayer',
    title: 'Phospholipid Bilayer',
    sub: 'Outer Lipid Shell of Nanomaterial',
    color: '#fcd34d',
    anchor: [1.62, 0.15, 0.45],
    offset: [195, -15],
  },
  {
    id: 'gsk484',
    title: 'GSK484 (In Bilayer)',
    sub: 'Between Phospholipid Tails • Wave 1A',
    color: '#c084fc',
    anchor: [-1.42, 0.25, 0.45],
    offset: [-210, -15],
  },
  {
    id: 'nah',
    title: 'NAH (Aqueous Compartment)',
    sub: 'Negatively Charged • Wave 1B',
    color: '#60a5fa',
    anchor: [0.88, -0.78, 0.42],
    offset: [185, 115],
  },
  {
    id: 'ac226',
    title: 'Ac2-26 (In PLGA Depot)',
    sub: 'Sustained Core Release • Wave 2',
    color: '#f472b6',
    anchor: [-0.25, -0.45, 0.45],
    offset: [-195, 130],
  },
];
