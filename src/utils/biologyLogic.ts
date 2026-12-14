export type BiologyDisciplineSlug =
  | 'human-anatomy'
  | 'human-physiology'
  | 'physiology'
  | 'cell-biology'
  | 'histology'
  | 'genetics'
  | 'molecular-biology'
  | 'microbiology'
  | 'biochemistry'
  | 'immunology'
  | 'pathology'
  | 'embryology'
  | 'pharmacology'
  | 'botany'
  | 'zoology'
  | 'ecology'
  | 'evolution';

export type BiologyInteractiveType =
  | 'organelle-explorer'
  | 'genetics-lab'
  | 'dna-base-pairs'
  | 'microbiology-lab'
  | 'enzyme-kinetics'
  | 'bohr-curve'
  | 'pathology-lab'
  | 'anatomy-planes'
  | 'histology-lab'
  | 'immunology-lab'
  | 'embryology-lab'
  | 'pharmacology-curve'
  | 'botany-vascular'
  | 'zoology-circulation'
  | 'ecology-pyramid'
  | 'hardy-weinberg'
  | 'none';

export const INTERACTIVE_LAB_LABELS: Record<BiologyInteractiveType, string> = {
  'organelle-explorer': 'Organelle Inspector',
  'genetics-lab': 'Punnett & Codon Lab',
  'dna-base-pairs': 'Central Dogma & Codon Lab',
  'microbiology-lab': 'Gram Stain & Viral Lab',
  'enzyme-kinetics': 'Michaelis-Menten Kinetics Curve',
  'bohr-curve': 'Bohr Curve & Hemodynamics',
  'pathology-lab': 'Adaptation & Inflammation Lab',
  'anatomy-planes': 'Anatomical Planes & Cavities',
  'histology-lab': 'Microscopic Tissue Explorer',
  'immunology-lab': 'MHC & Antibody Kinetics Lab',
  'embryology-lab': 'Germ Layer & Week 1–8 Explorer',
  'pharmacology-curve': 'ADME Half-Life Curve Lab',
  'botany-vascular': 'Xylem & Phloem Transport Lab',
  'zoology-circulation': 'Circulatory & Gill Exchange Lab',
  'ecology-pyramid': '10% Trophic Pyramid Calculator',
  'hardy-weinberg': 'Hardy-Weinberg Simulator',
  none: 'Guided Reading',
};

export interface BiologyQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  sourceId: string;
  sourceRef: string;
  reviewStatus?: string;
}

export interface BiologyTopicSummary {
  slug: BiologyDisciplineSlug;
  title: string;
  categoryGroup: 'Cellular & Molecular' | 'Human & Medical Sciences' | 'Organismal & Environmental';
  summary: string;
  difficulty: 'Foundational' | 'Intermediate' | 'Clinical';
  estimatedMinutes: number;
  interactiveType?: BiologyInteractiveType;
}

export const DISCIPLINE_TO_ACADEMY_SUBJECT: Record<string, string> = {
  'cell-biology': 'Cell Biology',
  genetics: 'Genetics',
  microbiology: 'Microbiology',
  biochemistry: 'Biochemistry',
  physiology: 'Human Physiology',
  'human-physiology': 'Human Physiology',
  pathology: 'Pathology',
  'human-anatomy': 'Human Anatomy',
  histology: 'Histology',
  'molecular-biology': 'Molecular Biology',
  immunology: 'Immunology',
  embryology: 'Embryology',
  pharmacology: 'Pharmacology Education',
  botany: 'Botany',
  zoology: 'Zoology',
  ecology: 'Ecology',
  evolution: 'Evolution',
};

export function filterBiologyTopics(
  topics: BiologyTopicSummary[],
  query: string,
  group: string,
  difficulty: string = 'all'
): BiologyTopicSummary[] {
  const q = query.trim().toLowerCase();
  return topics.filter((topic) => {
    const matchesGroup = group === 'all' || topic.categoryGroup === group;
    const matchesDifficulty = difficulty === 'all' || topic.difficulty === difficulty;
    const matchesQuery =
      q.length === 0 ||
      topic.title.toLowerCase().includes(q) ||
      topic.summary.toLowerCase().includes(q) ||
      topic.slug.toLowerCase().includes(q);
    return matchesGroup && matchesDifficulty && matchesQuery;
  });
}

export function scoreQuizAnswers(
  questions: BiologyQuizQuestion[],
  selectedAnswers: Record<string, number>
): {
  total: number;
  answered: number;
  correct: number;
  percentage: number;
} {
  const total = questions.length;
  let answered = 0;
  let correct = 0;

  for (const q of questions) {
    if (typeof selectedAnswers[q.id] === 'number') {
      answered += 1;
      if (selectedAnswers[q.id] === q.correctIndex) {
        correct += 1;
      }
    }
  }

  return {
    total,
    answered,
    correct,
    percentage: total > 0 ? Math.round((correct / total) * 100) : 0,
  };
}

export type FlashcardRating = 'again' | 'good' | 'mastered';

export function updateFlashcardMastery(
  current: Record<string, FlashcardRating>,
  cardId: string,
  rating: FlashcardRating
): Record<string, FlashcardRating> {
  return {
    ...current,
    [cardId]: rating,
  };
}

export function computeBohrDissociationCurve(
  pH: number,
  pCO2: number
): Array<{ pO2: number; saturation: number }> {
  // Physiological Hill equation approximation for educational demonstration:
  // Normal P50 ~ 26.8 mmHg at pH 7.40, pCO2 40 mmHg.
  // Lower pH or higher pCO2 shifts curve right (increases P50, unloading O2 to tissues).
  const pHShift = (7.4 - pH) * 28;
  const co2Shift = (pCO2 - 40) * 0.14;
  const p50 = Math.max(15, Math.min(48, 26.8 + pHShift + co2Shift));
  const hillN = 2.7;

  const points: Array<{ pO2: number; saturation: number }> = [];
  for (let pO2 = 0; pO2 <= 100; pO2 += 5) {
    if (pO2 === 0) {
      points.push({ pO2: 0, saturation: 0 });
    } else {
      const pN = Math.pow(pO2, hillN);
      const p50N = Math.pow(p50, hillN);
      const saturation = Math.round((pN / (pN + p50N)) * 100 * 10) / 10;
      points.push({ pO2, saturation });
    }
  }
  return points;
}

export interface CardiacHemodynamicsResult {
  cardiacOutputLMin: number;
  oxygenContentMlPerL: number;
  oxygenDeliveryMlMin: number;
  regimeLabel: string;
}

export function computeCardiacHemodynamics(
  heartRateBpm: number,
  strokeVolumeMl: number,
  hbGdl: number = 14.5,
  arterialSatPercent: number = 98
): CardiacHemodynamicsResult {
  const hr = Math.max(35, Math.min(210, heartRateBpm));
  const sv = Math.max(25, Math.min(160, strokeVolumeMl));
  const cardiacOutputLMin = Math.round(((hr * sv) / 1000) * 100) / 100;
  // CaO2 = (Hb * 1.34 * SaO2) in mL O2 / dL -> * 10 for mL/L
  const oxygenContentMlPerL = Math.round(hbGdl * 1.34 * (arterialSatPercent / 100) * 10);
  const oxygenDeliveryMlMin = Math.round(cardiacOutputLMin * oxygenContentMlPerL);
  const regimeLabel =
    cardiacOutputLMin < 4.0
      ? 'Low Output State'
      : cardiacOutputLMin > 9.0
      ? 'Exercise / Hyperdynamic Output'
      : 'Normal Resting Cardiac Output';

  return {
    cardiacOutputLMin,
    oxygenContentMlPerL,
    oxygenDeliveryMlMin,
    regimeLabel,
  };
}

export type ParentGenotype = 'AA' | 'Aa' | 'aa';

export interface PunnettSquareResult {
  parent1: ParentGenotype;
  parent2: ParentGenotype;
  p1Gametes: [string, string];
  p2Gametes: [string, string];
  cells: [string, string, string, string];
  genotypeCounts: { AA: number; Aa: number; aa: number };
  dominantPhenotypePercent: number;
  recessivePhenotypePercent: number;
}

function normalizeGenotypePair(a: string, b: string): 'AA' | 'Aa' | 'aa' {
  if (a === 'A' && b === 'A') return 'AA';
  if (a === 'a' && b === 'a') return 'aa';
  return 'Aa';
}

export function computePunnettSquare(
  parent1: ParentGenotype,
  parent2: ParentGenotype
): PunnettSquareResult {
  const p1Gametes: [string, string] = [parent1[0], parent1[1]];
  const p2Gametes: [string, string] = [parent2[0], parent2[1]];
  const rawCells: [string, string, string, string] = [
    normalizeGenotypePair(p1Gametes[0], p2Gametes[0]),
    normalizeGenotypePair(p1Gametes[0], p2Gametes[1]),
    normalizeGenotypePair(p1Gametes[1], p2Gametes[0]),
    normalizeGenotypePair(p1Gametes[1], p2Gametes[1]),
  ];

  const counts = { AA: 0, Aa: 0, aa: 0 };
  for (const cell of rawCells) {
    counts[cell as ParentGenotype] += 1;
  }

  const dominantCount = counts.AA + counts.Aa;
  return {
    parent1,
    parent2,
    p1Gametes,
    p2Gametes,
    cells: rawCells,
    genotypeCounts: counts,
    dominantPhenotypePercent: Math.round((dominantCount / 4) * 100),
    recessivePhenotypePercent: Math.round((counts.aa / 4) * 100),
  };
}

const CODON_TABLE: Record<string, string> = {
  AUG: 'Met (Start)',
  UUU: 'Phe',
  UUC: 'Phe',
  UUA: 'Leu',
  UUG: 'Leu',
  CUU: 'Leu',
  CUC: 'Leu',
  CUA: 'Leu',
  CUG: 'Leu',
  AUU: 'Ile',
  AUC: 'Ile',
  AUA: 'Ile',
  GUU: 'Val',
  GUC: 'Val',
  GUA: 'Val',
  GUG: 'Val',
  UCU: 'Ser',
  UCC: 'Ser',
  UCA: 'Ser',
  UCG: 'Ser',
  AGU: 'Ser',
  AGC: 'Ser',
  CCU: 'Pro',
  CCC: 'Pro',
  CCA: 'Pro',
  CCG: 'Pro',
  ACU: 'Thr',
  ACC: 'Thr',
  ACA: 'Thr',
  ACG: 'Thr',
  GCU: 'Ala',
  GCC: 'Ala',
  GCA: 'Ala',
  GCG: 'Ala',
  UAU: 'Tyr',
  UAC: 'Tyr',
  CAU: 'His',
  CAC: 'His',
  CAA: 'Gln',
  CAG: 'Gln',
  AAU: 'Asn',
  AAC: 'Asn',
  AAA: 'Lys',
  AAG: 'Lys',
  GAU: 'Asp',
  GAC: 'Asp',
  GAA: 'Glu',
  GAG: 'Glu',
  UGU: 'Cys',
  UGC: 'Cys',
  UGG: 'Trp',
  CGU: 'Arg',
  CGC: 'Arg',
  CGA: 'Arg',
  CGG: 'Arg',
  AGA: 'Arg',
  AGG: 'Arg',
  GGU: 'Gly',
  GGC: 'Gly',
  GGA: 'Gly',
  GGG: 'Gly',
  UAA: 'Stop',
  UAG: 'Stop',
  UGA: 'Stop',
};

export interface DnaTranscriptionResult {
  sanitizedTemplate: string;
  complementaryDna: string;
  mrnaStrand: string;
  codons: Array<{ codon: string; aminoAcid: string }>;
  gcPercent: number;
}

export function transcribeTranslateDna(templateInput: string): DnaTranscriptionResult {
  const sanitized = templateInput
    .toUpperCase()
    .replace(/[^ATGC]/g, '')
    .slice(0, 18);
  const template = sanitized.length > 0 ? sanitized : 'TACGAAAGTTCAATT';

  const compMap: Record<string, string> = { A: 'T', T: 'A', G: 'C', C: 'G' };
  const mrnaMap: Record<string, string> = { A: 'U', T: 'A', G: 'C', C: 'G' };

  const complementaryDna = template
    .split('')
    .map((b) => compMap[b] ?? 'A')
    .join('');

  const mrnaStrand = template
    .split('')
    .map((b) => mrnaMap[b] ?? 'A')
    .join('');

  const codons: Array<{ codon: string; aminoAcid: string }> = [];
  for (let i = 0; i + 3 <= mrnaStrand.length; i += 3) {
    const codon = mrnaStrand.slice(i, i + 3);
    codons.push({
      codon,
      aminoAcid: CODON_TABLE[codon] ?? 'Unknown',
    });
  }

  const gcCount = template.split('').filter((b) => b === 'G' || b === 'C').length;
  const gcPercent = template.length > 0 ? Math.round((gcCount / template.length) * 100) : 0;

  return {
    sanitizedTemplate: template,
    complementaryDna,
    mrnaStrand,
    codons,
    gcPercent,
  };
}

export type EnzymeInhibitorMode = 'none' | 'competitive' | 'noncompetitive';

export interface EnzymeKineticsResult {
  effectiveVmax: number;
  effectiveKm: number;
  points: Array<{ substrate: number; baselineRate: number; activeRate: number }>;
  rateAt20mM: number;
}

export function computeMichaelisMentenCurve(
  vmax: number,
  km: number,
  inhibitor: EnzymeInhibitorMode,
  inhibitorFactor: number = 2.0
): EnzymeKineticsResult {
  const safeVmax = Math.max(10, Math.min(200, vmax));
  const safeKm = Math.max(2, Math.min(60, km));
  const factor = Math.max(1.2, Math.min(4.0, inhibitorFactor));

  const effectiveVmax =
    inhibitor === 'noncompetitive' ? Math.round((safeVmax / factor) * 10) / 10 : safeVmax;
  const effectiveKm =
    inhibitor === 'competitive' ? Math.round(safeKm * factor * 10) / 10 : safeKm;

  const points: Array<{ substrate: number; baselineRate: number; activeRate: number }> = [];
  for (let s = 0; s <= 100; s += 5) {
    const baselineRate = Math.round(((safeVmax * s) / (safeKm + s)) * 10) / 10;
    const activeRate = Math.round(((effectiveVmax * s) / (effectiveKm + s)) * 10) / 10;
    points.push({ substrate: s, baselineRate, activeRate });
  }

  const rateAt20mM = points.find((p) => p.substrate === 20)?.activeRate ?? 0;

  return {
    effectiveVmax,
    effectiveKm,
    points,
    rateAt20mM,
  };
}

export interface PharmacologyDecayResult {
  peakPlasmaMgL: number;
  points: Array<{ hour: number; concentration: number }>;
  concentrationAt12h: number;
  percentClearedAt24h: number;
}

export function computePharmacologyDecayCurve(
  doseMg: number,
  halfLifeHours: number,
  bioavailabilityPercent: number = 80,
  volumeDistributionL: number = 40
): PharmacologyDecayResult {
  const effectiveDose = Math.max(10, doseMg) * (Math.max(10, Math.min(100, bioavailabilityPercent)) / 100);
  const c0 = Math.round((effectiveDose / Math.max(5, volumeDistributionL)) * 100) / 100;
  const halfLife = Math.max(1, Math.min(24, halfLifeHours));

  const points: Array<{ hour: number; concentration: number }> = [];
  for (let hour = 0; hour <= 24; hour += 2) {
    const concentration = Math.round(c0 * Math.pow(0.5, hour / halfLife) * 100) / 100;
    points.push({ hour, concentration });
  }

  const c12 = points.find((p) => p.hour === 12)?.concentration ?? 0;
  const c24 = points.find((p) => p.hour === 24)?.concentration ?? 0;
  const percentClearedAt24h = c0 > 0 ? Math.round(((c0 - c24) / c0) * 100) : 0;

  return {
    peakPlasmaMgL: c0,
    points,
    concentrationAt12h: c12,
    percentClearedAt24h,
  };
}

export interface TrophicLevelRow {
  level: number;
  name: string;
  energyKcal: number;
  percentOfBase: number;
}

export function computeTrophicPyramid(
  producerKcal: number,
  efficiencyPercent: number = 10
): TrophicLevelRow[] {
  const base = Math.max(100, producerKcal);
  const eff = Math.max(5, Math.min(25, efficiencyPercent)) / 100;

  const l1 = Math.round(base);
  const l2 = Math.round(l1 * eff);
  const l3 = Math.round(l2 * eff);
  const l4 = Math.round(l3 * eff);

  return [
    { level: 1, name: 'Primary Producers (Autotrophs)', energyKcal: l1, percentOfBase: 100 },
    {
      level: 2,
      name: 'Primary Consumers (Herbivores)',
      energyKcal: l2,
      percentOfBase: Math.round((l2 / l1) * 1000) / 10,
    },
    {
      level: 3,
      name: 'Secondary Consumers',
      energyKcal: l3,
      percentOfBase: Math.round((l3 / l1) * 10000) / 100,
    },
    {
      level: 4,
      name: 'Tertiary / Apex Consumers',
      energyKcal: l4,
      percentOfBase: Math.round((l4 / l1) * 10000) / 100,
    },
  ];
}

export interface HardyWeinbergResult {
  p: number;
  q: number;
  pSquared: number;
  twoPq: number;
  qSquared: number;
  countsPer1000: {
    dominantHomozygous: number;
    heterozygousCarriers: number;
    recessiveHomozygous: number;
  };
}

export function computeHardyWeinberg(qInput: number): HardyWeinbergResult {
  const q = Math.round(Math.max(0, Math.min(1, qInput)) * 100) / 100;
  const p = Math.round((1 - q) * 100) / 100;
  const pSquared = Math.round(p * p * 10000) / 10000;
  const twoPq = Math.round(2 * p * q * 10000) / 10000;
  const qSquared = Math.round(q * q * 10000) / 10000;

  return {
    p,
    q,
    pSquared,
    twoPq,
    qSquared,
    countsPer1000: {
      dominantHomozygous: Math.round(pSquared * 1000),
      heterozygousCarriers: Math.round(twoPq * 1000),
      recessiveHomozygous: Math.round(qSquared * 1000),
    },
  };
}
