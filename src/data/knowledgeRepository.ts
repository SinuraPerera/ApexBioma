export type CuratedSourceReviewStatus =
  | 'reviewed-open-textbook'
  | 'reviewed-clinical-reference'
  | 'curriculum-verified';

export interface CuratedSourceRecord {
  id: string;
  title: string;
  publisher: string;
  url: string;
  publicationDate: string;
  editionOrSection: string;
  license: string;
  reviewStatus: CuratedSourceReviewStatus;
  lastChecked: string;
}

export type TutorModeId =
  | 'human-anatomy'
  | 'human-physiology'
  | 'cell-biology'
  | 'genetics'
  | 'molecular-biology'
  | 'microbiology'
  | 'biochemistry'
  | 'histology'
  | 'immunology'
  | 'pathology'
  | 'embryology'
  | 'pharmacology'
  | 'botany'
  | 'zoology'
  | 'ecology'
  | 'evolution'
  | 'general-biology';

export interface CuratedDiagramSuggestion {
  title: string;
  description: string;
  moduleLink?: string;
}

export interface CuratedKnowledgeEntry {
  id: string;
  title: string;
  modes: TutorModeId[];
  relatedStructureIds?: string[];
  keywords: string[];
  reviewedSummary: string;
  verifiedKeyFacts: string[];
  scientificTerms: Array<{
    term: string;
    definition: string;
  }>;
  recommendedDiagrams: CuratedDiagramSuggestion[];
  sourceId: string;
  sectionReference: string;
  reviewStatus: CuratedSourceReviewStatus;
  lastReviewedAt: string;
}

export interface TraceableSourceCitation {
  sourceId: string;
  section: string;
}

export interface EditorialReviewRecord {
  status: CuratedSourceReviewStatus;
  reviewedByRole: string;
  reviewProcess: string;
  lastReviewedAt: string;
  nextReviewDue: string;
}

export interface ContentProvenance {
  citations: TraceableSourceCitation[];
  review: EditorialReviewRecord;
}

export interface ResolvedSourceCitation extends TraceableSourceCitation {
  source: CuratedSourceRecord;
}

export const PRODUCT_SCOPE_BOUNDARY =
  'ApexBioma is strictly an educational and augmentative communication-support product. It is NOT an unvalidated clinical decision system, diagnostic tool, or automated triage service.';

export const AI_NON_AUTHORITY_POLICY =
  'Aligned with WHO guidance on AI in health (human rights, safety, accountability, and human oversight), AI outputs in ApexBioma are unreviewed supplementary study drafts and must never be treated as the ultimate clinical, diagnostic, or academic authority or used as an unvalidated clinical decision system. Always verify facts against linked peer-reviewed sources and qualified educators or licensed clinicians.';

export interface WhoAiGovernancePrinciple {
  id: string;
  pillar: string;
  whoReference: string;
  summary: string;
  platformImplementation: string;
}

export const WHO_AI_GOVERNANCE_PRINCIPLES: WhoAiGovernancePrinciple[] = [
  {
    id: 'who-human-rights-autonomy',
    pillar: 'Human Rights & Human Autonomy',
    whoReference: 'WHO Ethics & Governance of AI for Health (2021)',
    summary:
      'Health AI must protect human dignity, privacy, and informed autonomy, ensuring people—not algorithms—remain in control of health and communication choices.',
    platformImplementation:
      'JeevaVoice AAC and the Body Pain Map operate offline-first without AI dependencies, keeping individuals, caregivers, and clinicians in full control with local-only guest storage.',
  },
  {
    id: 'who-safety-clinical-boundary',
    pillar: 'Safety & Non-Clinical Decision Boundary',
    whoReference: 'WHO Ethics & Governance of AI for Health (2021) & LMM Guidance',
    summary:
      'Tools that have not undergone clinical validation must never masquerade as autonomous diagnostic or clinical decision systems.',
    platformImplementation:
      'ApexBioma enforces strict non-clinical boundaries in both UI and server prompts: JeevaMind refuses personal diagnosis/treatment and directs urgent needs in Sri Lanka to 1990 Suwa Seriya (Ministry of Health).',
  },
  {
    id: 'who-accountability-oversight',
    pillar: 'Accountability, Transparency & Human Oversight',
    whoReference: 'WHO Ethics & Governance of AI for Health (2021)',
    summary:
      'Clear human accountability, traceable provenance, and disclosed limitations must accompany any AI-assisted educational output.',
    platformImplementation:
      'Curated open-textbook and FMA records are separated from supplementary AI drafts, citations are server-filtered against known IDs, and uncertainty notices appear on every response.',
  },
  {
    id: 'who-2026-research-oversight',
    pillar: '2026 Ethical Oversight of AI-Related Health Research',
    whoReference: 'WHO Artificial Intelligence-Related Health Research: Ethics Review & Oversight (2026)',
    summary:
      'WHO 2026 guidance establishes shared, lifecycle ethics oversight—covering research with health data using AI, with AI tools, and on AI tools—to address post-deployment drift, re-identification risks, and LMIC equity.',
    platformImplementation:
      'ApexBioma never runs undisclosed clinical research, avoids collecting personal patient histories, requires explicit human/REC governance before any study use, and anchors trilingual Sinhala/Tamil medical terms in audited dictionaries.',
  },
];

export const EDITORIAL_REVIEW_WORKFLOW: Array<{
  step: string;
  title: string;
  detail: string;
}> = [
  {
    step: '01',
    title: 'Primary Open-Source Anchoring',
    detail:
      'Every anatomical record and educational explanation is authored against named, versioned references (UW FMA Ontology, OpenStax A&P 2e / Biology 2e / Microbiology, NCBI StatPearls, NHGRI, WHO).',
  },
  {
    step: '02',
    title: 'Dual-Depth & Terminology Verification',
    detail:
      'Beginner and medical-student explanations are cross-checked for consistent FMA IDs, anatomical relations, vasculature, innervation, and explicit section citations.',
  },
  {
    step: '03',
    title: 'Trilingual Clinical Accuracy Audit',
    detail:
      'Critical Sinhala and Tamil anatomical and clinical labels are maintained in structured audited dictionaries—never left to unverified runtime machine translation.',
  },
  {
    step: '04',
    title: 'Human Oversight & AI Scope Isolation',
    detail:
      'Live Gemini synthesis is isolated as a supplementary study draft only—never an unvalidated clinical decision system—capped to retrieved source IDs with explicit human-oversight notices.',
  },
];

export const CURATED_SOURCES: CuratedSourceRecord[] = [
  {
    id: 'openstax-ap2e',
    title: 'Anatomy and Physiology 2e',
    publisher: 'OpenStax, Rice University',
    url: 'https://openstax.org/details/books/anatomy-and-physiology-2e',
    publicationDate: '2022-04-20',
    editionOrSection: '2nd Edition (Organ Systems & Macroscopic Anatomy)',
    license: 'CC BY 4.0',
    reviewStatus: 'reviewed-open-textbook',
    lastChecked: '2026-11-15',
  },
  {
    id: 'openstax-bio2e',
    title: 'Biology 2e',
    publisher: 'OpenStax, Rice University',
    url: 'https://openstax.org/details/books/biology-2e',
    publicationDate: '2018-03-28',
    editionOrSection: '2nd Edition (Cell Biology, Genetics, Metabolism, Evolution)',
    license: 'CC BY 4.0',
    reviewStatus: 'reviewed-open-textbook',
    lastChecked: '2026-11-15',
  },
  {
    id: 'openstax-micro',
    title: 'Microbiology',
    publisher: 'OpenStax, Rice University',
    url: 'https://openstax.org/details/books/microbiology',
    publicationDate: '2016-11-01',
    editionOrSection: 'Prokaryotic Structure, Virology & Host Defenses',
    license: 'CC BY 4.0',
    reviewStatus: 'reviewed-open-textbook',
    lastChecked: '2026-11-15',
  },
  {
    id: 'uw-fma-ontology',
    title: 'Foundational Model of Anatomy (FMA) Ontology',
    publisher: 'University of Washington Structural Informatics Group',
    url: 'https://si.washington.edu/projects/fma',
    publicationDate: '2024-02-01',
    editionOrSection: 'Canonical Anatomical Nomenclature & Structural Relations',
    license: 'CC BY 3.0',
    reviewStatus: 'reviewed-clinical-reference',
    lastChecked: '2026-11-15',
  },
  {
    id: 'nhgri-glossary',
    title: 'Talking Glossary of Genomic and Genetic Terms',
    publisher: 'National Human Genome Research Institute (NIH)',
    url: 'https://www.genome.gov/genetics-glossary',
    publicationDate: '2025-01-10',
    editionOrSection: 'Genetics & Molecular Inheritance Terminology',
    license: 'Public Domain (U.S. Government Work)',
    reviewStatus: 'reviewed-clinical-reference',
    lastChecked: '2026-11-15',
  },
  {
    id: 'ncbi-mcb-alberts',
    title: 'Molecular Biology of the Cell (4th Edition Archive)',
    publisher: 'Garland Science / NCBI Bookshelf',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK21054/',
    publicationDate: '2002-03-01',
    editionOrSection: 'Cell Architecture, Membranes & Organelle Dynamics',
    license: 'NCBI Bookshelf Educational Access',
    reviewStatus: 'reviewed-clinical-reference',
    lastChecked: '2026-11-15',
  },
  {
    id: 'who-health-topics',
    title: 'World Health Organization Educational Fact Sheets',
    publisher: 'World Health Organization (WHO)',
    url: 'https://www.who.int/health-topics',
    publicationDate: '2025-06-01',
    editionOrSection: 'Immunization, Antimicrobial Stewardship & Public Health Literacy',
    license: 'CC BY-NC-SA 3.0 IGO',
    reviewStatus: 'reviewed-clinical-reference',
    lastChecked: '2026-11-15',
  },
  {
    id: 'who-ai-ethics-governance',
    title: 'Ethics and Governance of Artificial Intelligence for Health: WHO Guidance',
    publisher: 'World Health Organization (WHO)',
    url: 'https://www.who.int/publications/i/item/9789240029200',
    publicationDate: '2021-06-28',
    editionOrSection: 'Human Rights, Safety, Accountability & Human Oversight Principles',
    license: 'CC BY-NC-SA 3.0 IGO',
    reviewStatus: 'reviewed-clinical-reference',
    lastChecked: '2026-12-04',
  },
  {
    id: 'who-ai-research-oversight-2026',
    title: 'Artificial Intelligence-Related Health Research: Ethics Review and Oversight',
    publisher: 'World Health Organization (WHO)',
    url: 'https://www.who.int/publications/i/item/artificial-intelligence-related-health-research-ethics-review-and-oversight',
    publicationDate: '2026-09-01',
    editionOrSection: '2026 WHO Lifecycle Ethics Oversight for AI Health Research & Equity',
    license: 'CC BY-NC-SA 3.0 IGO',
    reviewStatus: 'reviewed-clinical-reference',
    lastChecked: '2026-12-04',
  },
  {
    id: 'statpearls-ncbi',
    title: 'StatPearls Anatomy, Histology & Embryology Modules',
    publisher: 'National Center for Biotechnology Information (NCBI Bookshelf)',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK430685/',
    publicationDate: '2025-09-01',
    editionOrSection: 'Peer-Reviewed Medical Student Foundations',
    license: 'CC BY-NC-ND 4.0',
    reviewStatus: 'reviewed-clinical-reference',
    lastChecked: '2026-11-15',
  },
];

export const CURATED_KNOWLEDGE_ENTRIES: CuratedKnowledgeEntry[] = [
  {
    id: 'curated-heart-cardiac-anatomy',
    title: 'Heart (Cor) & Four-Chambered Cardiac Cycle',
    modes: ['human-anatomy', 'human-physiology'],
    relatedStructureIds: ['heart'],
    keywords: [
      'heart',
      'cor',
      'cardiac',
      'atrium',
      'ventricle',
      'coronary',
      'valve',
      'pericardium',
      'mitral',
      'aorta',
      'fma7088',
      'හෘදය',
      'இதயம்',
    ],
    reviewedSummary:
      'The human heart is a four-chambered fibromuscular pump in the middle mediastinum enclosed by the pericardial sac, driving parallel pulmonary (right heart) and systemic (left heart) circulations.',
    verifiedKeyFacts: [
      'Deoxygenated venous blood enters the right atrium via the superior/inferior venae cavae and coronary sinus, passing the tricuspid valve to the right ventricle.',
      'Oxygenated blood returns via four pulmonary veins to the left atrium, crosses the bicuspid (mitral) valve into the thicker-walled left ventricle, and ejects through the aortic valve.',
      'Intrinsic rhythmicity originates at the sinoatrial (SA) node, delays at the atrioventricular (AV) node, and conducts rapidly via the Bundle of His and Purkinje fibers.',
    ],
    scientificTerms: [
      {
        term: 'Myocardium',
        definition: 'Middle muscular wall composed of striated, branching cardiomyocytes joined by intercalated discs.',
      },
      {
        term: 'Pericardium',
        definition: 'Double-layered fibroserous sac surrounding the heart and roots of the great vessels.',
      },
    ],
    recommendedDiagrams: [
      {
        title: 'Heart Compartment & Great Vessel Orientation',
        description: 'Inspect anterior/posterior cardiac orientation and mediastinal relations in JeevaAtlas.',
        moduleLink: '/anatomy/explorer?structure=heart',
      },
      {
        title: 'Oxygen-Hemoglobin Transport & Circulation Curve',
        description: 'Review systemic oxygen delivery in JeevaBio Human Physiology.',
        moduleLink: '/biology/physiology',
      },
    ],
    sourceId: 'openstax-ap2e',
    sectionReference: 'Chapter 19: The Cardiovascular System — The Heart',
    reviewStatus: 'reviewed-open-textbook',
    lastReviewedAt: '2026-11-15',
  },
  {
    id: 'curated-lungs-respiratory-bohr',
    title: 'Lungs (Pulmones), Alveolar Gas Exchange & Bohr Effect',
    modes: ['human-anatomy', 'human-physiology'],
    relatedStructureIds: ['lungs', 'trachea-bronchi'],
    keywords: [
      'lung',
      'lungs',
      'pulmones',
      'alveoli',
      'bronchi',
      'trachea',
      'respiration',
      'bohr',
      'hemoglobin',
      'oxygen',
      'surfactant',
      'pleura',
      'පෙනහළු',
      'நுரையீரல்',
    ],
    reviewedSummary:
      'Paired spongy thoracic organs (right lung with 3 lobes; left lung with 2 lobes and cardiac notch) where alveolar-capillary diffusion exchanges O2 and CO2 across a thin respiratory membrane.',
    verifiedKeyFacts: [
      'Type I pneumocytes form the thin squamous gas-exchange barrier, whereas Type II pneumocytes secrete pulmonary surfactant to reduce alveolar surface tension.',
      'During metabolically active tissue perfusion, higher pCO2 and lower pH stabilize the tense (T) state of hemoglobin, shifting the oxygen-hemoglobin dissociation curve rightward (Bohr effect).',
      'Each lung receives dual perfusion: deoxygenated blood via pulmonary arteries for gas exchange and oxygenated blood via bronchial arteries for airway tissue nutrition.',
    ],
    scientificTerms: [
      {
        term: 'Bohr Effect',
        definition: 'Rightward shift of the hemoglobin-O2 dissociation curve triggered by elevated H+ and pCO2, enhancing O2 unloading in tissues.',
      },
      {
        term: 'Pleural Cavity',
        definition: 'Potential serous space between visceral and parietal pleurae maintaining negative intrapleural pressure.',
      },
    ],
    recommendedDiagrams: [
      {
        title: 'Interactive Bohr Effect Curve',
        description: 'Adjust blood pH and pCO2 sliders to visualize P50 shifts.',
        moduleLink: '/biology/physiology',
      },
      {
        title: 'Thoracic Respiratory Regions in 3D',
        description: 'Inspect lungs and tracheobronchial relations in JeevaAtlas.',
        moduleLink: '/anatomy/explorer?structure=lungs',
      },
    ],
    sourceId: 'openstax-ap2e',
    sectionReference: 'Chapter 22: The Respiratory System & Gas Transport',
    reviewStatus: 'reviewed-open-textbook',
    lastReviewedAt: '2026-11-15',
  },
  {
    id: 'curated-neuroanatomy-brain-cranium',
    title: 'Brain (Encephalon), Cranial Vault & Meningeal Protection',
    modes: ['human-anatomy', 'human-physiology'],
    relatedStructureIds: ['brain', 'cranium', 'vertebral-column'],
    keywords: [
      'brain',
      'encephalon',
      'cranium',
      'skull',
      'cerebrum',
      'cerebellum',
      'brainstem',
      'meninges',
      'csf',
      'neuron',
      'action potential',
      'මොළය',
      'හිස්කබල',
      'மூளை',
      'மண்டையோடு',
    ],
    reviewedSummary:
      'The brain integrates sensory, motor, cognitive, and autonomic homeostatic control inside the rigid neurocranium, suspended in cerebrospinal fluid and protected by dura, arachnoid, and pia mater.',
    verifiedKeyFacts: [
      'Arterial perfusion arises from paired internal carotid and vertebral arteries anastomosing at the Circle of Willis.',
      'Neuronal signaling relies on voltage-gated Na+ influx (depolarization) and K+ efflux (repolarization) along myelinated axons saltatorily.',
      'The vertebral column encloses the spinal cord within the vertebral canal and transmits paired spinal nerves via intervertebral foramina.',
    ],
    scientificTerms: [
      {
        term: 'Circle of Willis',
        definition: 'Polygonal arterial anastomosis at the base of the brain providing collateral blood flow between carotid and vertebrobasilar systems.',
      },
      {
        term: 'Saltatory Conduction',
        definition: 'Rapid propagation of action potentials jumping between Nodes of Ranvier along myelinated axons.',
      },
    ],
    recommendedDiagrams: [
      {
        title: 'Cranium & Encephalon Spatial Zones',
        description: 'Inspect head-and-neck sagittal and coronal planes in JeevaAtlas.',
        moduleLink: '/anatomy/explorer?region=head-neck',
      },
    ],
    sourceId: 'openstax-ap2e',
    sectionReference: 'Chapter 13 & 14: Central Nervous System Anatomy & Physiology',
    reviewStatus: 'reviewed-open-textbook',
    lastReviewedAt: '2026-11-15',
  },
  {
    id: 'curated-abdominal-viscera-renal',
    title: 'Liver, Stomach, Pancreas, Spleen & Renal Filtration',
    modes: ['human-anatomy', 'human-physiology'],
    relatedStructureIds: ['liver', 'stomach', 'pancreas', 'spleen', 'kidneys', 'urinary-bladder', 'pelvic-girdle'],
    keywords: [
      'liver',
      'hepar',
      'stomach',
      'gaster',
      'pancreas',
      'spleen',
      'kidney',
      'kidneys',
      'renes',
      'nephron',
      'glomerulus',
      'bladder',
      'pelvis',
      'portal',
      'bile',
      'insulin',
      'අක්මාව',
      'වකුගඩු',
      'கல்லீரல்',
      'சிறுநீரகம்',
    ],
    reviewedSummary:
      'Abdominal viscera coordinate nutrient digestion, portal metabolic processing, endocrine glucose homeostasis, hematologic immune surveillance, and nephron-based fluid-electrolyte filtration.',
    verifiedKeyFacts: [
      'The liver receives dual blood supply (~75% nutrient-rich venous blood via the hepatic portal vein and ~25% oxygenated blood via the hepatic artery proper).',
      'The pancreas acts as both an exocrine gland (acinar digestive enzymes and ductal bicarbonate) and an endocrine organ (Islets of Langerhans secreting insulin and glucagon).',
      'Each kidney contains roughly one million nephrons performing glomerular ultrafiltration, tubular reabsorption, and tubular secretion before urine passes down ureters to the urinary bladder.',
    ],
    scientificTerms: [
      {
        term: 'Hepatic Portal Triad',
        definition: 'Portal venule, hepatic arteriole, and bile ductule situated at each corner of a classic hexagonal hepatic lobule.',
      },
      {
        term: 'Glomerular Filtration Rate (GFR)',
        definition: 'Volume of plasma ultrafiltrate formed across glomerular capillaries into Bowman capsule per minute.',
      },
    ],
    recommendedDiagrams: [
      {
        title: 'Abdomen & Retroperitoneal Region Explorer',
        description: 'Examine liver, stomach, pancreas, spleen, and kidneys in 3D.',
        moduleLink: '/anatomy/explorer?region=abdomen',
      },
    ],
    sourceId: 'openstax-ap2e',
    sectionReference: 'Chapters 24 & 25: Digestive and Urinary Systems',
    reviewStatus: 'reviewed-open-textbook',
    lastReviewedAt: '2026-11-15',
  },
  {
    id: 'curated-cell-biology-organelles',
    title: 'Eukaryotic Cell Architecture, Membranes & Organelle Trafficking',
    modes: ['cell-biology', 'general-biology'],
    keywords: [
      'cell',
      'organelle',
      'mitochondria',
      'mitochondrion',
      'nucleus',
      'endoplasmic reticulum',
      'golgi',
      'lysosome',
      'phospholipid',
      'membrane',
      'atp',
      'osmosis',
      'diffusion',
      'mitosis',
      'meiosis',
      'සෛල',
      'செல்',
    ],
    reviewedSummary:
      'Eukaryotic cells compartmentalize biochemical reactions within lipid-bilayer-bound organelles, pairing selective membrane transport with specialized energy conversion and protein sorting.',
    verifiedKeyFacts: [
      'The fluid-mosaic plasma membrane is an amphipathic phospholipid bilayer embedded with cholesterol, integral channels, and peripheral receptors.',
      'Secretory proteins are synthesized on rough ER ribosomes, folded in the ER lumen, modified across cis-to-trans Golgi cisternae, and routed via vesicular transport.',
      'Mitochondria generate ATP via oxidative phosphorylation across folded inner membrane cristae.',
    ],
    scientificTerms: [
      {
        term: 'Amphipathic',
        definition: 'Molecule possessing both a hydrophilic (water-attracting) polar head and hydrophobic (water-repelling) nonpolar tails.',
      },
      {
        term: 'Cristae',
        definition: 'Infoldings of the inner mitochondrial membrane increasing surface area for electron transport chains and ATP synthase.',
      },
    ],
    recommendedDiagrams: [
      {
        title: 'Eukaryotic Organelle Explorer',
        description: 'Inspect interactive organelle functions and cell membrane diagrams in JeevaBio.',
        moduleLink: '/biology/cell-biology',
      },
    ],
    sourceId: 'openstax-bio2e',
    sectionReference: 'Chapters 4 & 5: Cell Structure and Plasma Membranes',
    reviewStatus: 'reviewed-open-textbook',
    lastReviewedAt: '2026-11-15',
  },
  {
    id: 'curated-genetics-inheritance',
    title: 'DNA Architecture, Replication & Mendelian Inheritance',
    modes: ['genetics', 'general-biology'],
    keywords: [
      'dna',
      'rna',
      'gene',
      'genetics',
      'chromosome',
      'allele',
      'mendel',
      'punnett',
      'codon',
      'transcription',
      'translation',
      'mutation',
      'base pair',
      'replication',
      'heredity',
      'ජාන',
      'மரபியல்',
    ],
    reviewedSummary:
      'Genetic information is encoded in antiparallel 5′→3′ double-stranded DNA via complementary Watson–Crick base pairing (A=T, G≡C) and expressed through transcription and ribosomal translation.',
    verifiedKeyFacts: [
      'DNA replication is semiconservative: helicase unwinds the helix and DNA polymerase synthesizes 5′→3′ using each parental strand as a template.',
      'In mRNA, uracil (U) replaces thymine (T); ribosomes read triplet codons to assemble polypeptide chains from aminoacyl-tRNAs.',
      'Mendelian single-gene inheritance predicts autosomal dominant, autosomal recessive, and X-linked transmission ratios across generations.',
    ],
    scientificTerms: [
      {
        term: 'Chargaff’s Rule',
        definition: 'In double-stranded DNA, molar percentages of adenine equal thymine (%A=%T) and guanine equal cytosine (%G=%C).',
      },
      {
        term: 'Heterozygous',
        definition: 'Possessing two different alleles at a corresponding chromosomal locus.',
      },
    ],
    recommendedDiagrams: [
      {
        title: 'Interactive DNA Base-Pair Builder',
        description: 'Test complementary DNA and mRNA strand transcription in JeevaBio Genetics.',
        moduleLink: '/biology/genetics',
      },
    ],
    sourceId: 'nhgri-glossary',
    sectionReference: 'OpenStax Biology 2e Ch. 14–15 & NHGRI Genetics Glossary',
    reviewStatus: 'reviewed-clinical-reference',
    lastReviewedAt: '2026-11-15',
  },
  {
    id: 'curated-microbiology-bacteria-viruses',
    title: 'Prokaryotic Cell Envelopes, Gram Staining & Viral Replication',
    modes: ['microbiology', 'general-biology'],
    keywords: [
      'bacteria',
      'virus',
      'viral',
      'gram',
      'peptidoglycan',
      'lps',
      'microbe',
      'microbiology',
      'antibiotic',
      'resistance',
      'lytic',
      'lysogenic',
      'fungi',
      'ක්ෂුද්‍ර ජීව',
      'நுண்ணுயிரியல்',
    ],
    reviewedSummary:
      'Microbiology distinguishes cellular prokaryotes (with 70S ribosomes and peptidoglycan cell walls) from acellular viruses requiring host biosynthetic machinery.',
    verifiedKeyFacts: [
      'Gram-positive bacteria retain crystal violet stain due to a thick cross-linked peptidoglycan wall containing teichoic acids.',
      'Gram-negative bacteria possess a thin peptidoglycan layer covered by an outer lipid membrane containing lipopolysaccharide (LPS / endotoxin).',
      'Antibiotic stewardship helps curb antimicrobial resistance; antibacterial agents target bacterial walls or 70S ribosomes and do not treat viral infections.',
    ],
    scientificTerms: [
      {
        term: 'Peptidoglycan',
        definition: 'Rigid bacterial cell wall polymer of alternating NAG and NAM sugars cross-linked by short oligopeptides.',
      },
      {
        term: 'Bacteriophage Lytic Cycle',
        definition: 'Viral replication cycle ending in host cell lysis and release of newly assembled virions.',
      },
    ],
    recommendedDiagrams: [
      {
        title: 'Gram-Positive vs. Gram-Negative Cell Wall Diagram',
        description: 'Review prokaryotic architecture in JeevaBio Microbiology.',
        moduleLink: '/biology/microbiology',
      },
    ],
    sourceId: 'openstax-micro',
    sectionReference: 'Chapter 3 & Chapter 6: Prokaryotic Cell Envelope & Acellular Pathogens',
    reviewStatus: 'reviewed-open-textbook',
    lastReviewedAt: '2026-11-15',
  },
  {
    id: 'curated-biochemistry-enzymes-metabolism',
    title: 'Enzyme Kinetics, Allosteric Control & Cellular Metabolism',
    modes: ['biochemistry', 'general-biology'],
    keywords: [
      'enzyme',
      'kinetics',
      'km',
      'vmax',
      'michaelis',
      'glycolysis',
      'krebs',
      'citric acid cycle',
      'nadh',
      'atp',
      'allosteric',
      'inhibitor',
      'amino acid',
      'protein',
      'ph',
      'buffer',
      'ජෛව රසායන',
      'உயிர்வேதியியல்',
    ],
    reviewedSummary:
      'Enzymes accelerate biochemical reactions by lowering activation energy (ΔG‡) without shifting reaction equilibrium, while pathways like glycolysis and the citric acid cycle harvest reducing equivalents.',
    verifiedKeyFacts: [
      'Competitive inhibitors bind the active site, increasing apparent Km while leaving Vmax unchanged; pure noncompetitive inhibitors lower Vmax without altering Km.',
      'Glycolysis converts one 6-carbon glucose into two 3-carbon pyruvate molecules in the cytosol, yielding 2 net ATP and 2 NADH.',
      'Phosphofructokinase-1 (PFK-1) is a primary rate-limiting regulatory enzyme inhibited by elevated ATP/citrate and activated by AMP.',
    ],
    scientificTerms: [
      {
        term: 'Km (Michaelis Constant)',
        definition: 'Substrate concentration yielding half-maximal reaction velocity (0.5 Vmax), inversely reflecting apparent enzyme-substrate affinity.',
      },
      {
        term: 'Allosteric Regulation',
        definition: 'Conformational modulation of enzyme activity when an effector binds a regulatory site away from the catalytic pocket.',
      },
    ],
    recommendedDiagrams: [
      {
        title: 'Michaelis-Menten & Inhibition Kinetics Plot',
        description: 'Explore competitive vs. noncompetitive Vmax/Km curves in JeevaBio Biochemistry.',
        moduleLink: '/biology/biochemistry',
      },
    ],
    sourceId: 'openstax-bio2e',
    sectionReference: 'Chapters 6 & 7: Metabolism and Cellular Respiration',
    reviewStatus: 'reviewed-open-textbook',
    lastReviewedAt: '2026-11-15',
  },
  {
    id: 'curated-histology-four-tissues',
    title: 'Histology: Four Primary Tissue Types & Microanatomy',
    modes: ['histology', 'human-anatomy'],
    keywords: [
      'histology',
      'tissue',
      'epithelial',
      'epithelium',
      'connective',
      'muscle',
      'cardiac muscle',
      'smooth muscle',
      'skeletal muscle',
      'nervous tissue',
      'basement membrane',
      'collagen',
      'h&e',
      'පටක',
      'திசுவியல்',
    ],
    reviewedSummary:
      'Human organs are constructed from four fundamental tissue classes—epithelial, connective, muscular, and nervous—distinguishable microscopically by cell polarity, extracellular matrix, and staining.',
    verifiedKeyFacts: [
      'Epithelial tissues exhibit apical-basal polarity, sit on a basal lamina, lack direct blood vessels (avascular), and are classified by cell layers and apical shape.',
      'Connective tissues consist of widely spaced cells embedded in an extracellular matrix of protein fibers (collagen, elastin) and ground substance.',
      'Cardiomyocytes are branched, striated, typically uninucleated cells linked electrically by gap junctions within intercalated discs.',
    ],
    scientificTerms: [
      {
        term: 'Basal Lamina',
        definition: 'Specialized extracellular sheet secreted by epithelial cells anchoring them to underlying connective tissue.',
      },
      {
        term: 'Pseudostratified Columnar Epithelium',
        definition: 'Single layer of respiratory epithelial cells of varying heights where every cell contacts the basement membrane.',
      },
    ],
    recommendedDiagrams: [
      {
        title: 'Four Primary Tissue Architecture Matrix',
        description: 'Compare epithelial, connective, muscular, and nervous microanatomy in JeevaBio.',
        moduleLink: '/biology/histology',
      },
    ],
    sourceId: 'statpearls-ncbi',
    sectionReference: 'OpenStax A&P 2e Ch. 4 & StatPearls Histology Modules',
    reviewStatus: 'reviewed-clinical-reference',
    lastReviewedAt: '2026-11-15',
  },
  {
    id: 'curated-immunology-innate-adaptive',
    title: 'Innate & Adaptive Immunity, Antigen Presentation & Antibodies',
    modes: ['immunology', 'microbiology'],
    keywords: [
      'immune',
      'immunology',
      'antibody',
      'immunoglobulin',
      'igg',
      'igm',
      't cell',
      'b cell',
      'mhc',
      'macrophage',
      'neutrophil',
      'cytokine',
      'vaccine',
      'innate',
      'adaptive',
      'ප්‍රතිශක්ති',
      'நோயெதிர்ப்பு',
    ],
    reviewedSummary:
      'Host defense integrates rapid, pattern-recognition innate barriers (phagocytes, complement, NK cells) with antigen-specific, memory-forming adaptive T- and B-lymphocyte responses.',
    verifiedKeyFacts: [
      'MHC Class I molecules are expressed on nearly all nucleated cells and present endogenous peptides to CD8+ cytotoxic T cells; MHC Class II on APCs presents exogenous antigens to CD4+ helper T cells.',
      'B lymphocytes differentiate into plasma cells secreting immunoglobulins (IgM early primary response, IgG sustained secondary/placental transfer, IgA mucosal protection).',
      'Vaccination primes adaptive memory B and T cells safely without causing full natural disease pathology.',
    ],
    scientificTerms: [
      {
        term: 'Antigen-Presenting Cell (APC)',
        definition: 'Dendritic cell, macrophage, or B cell that processes antigens and displays peptides on MHC II to activate T helper cells.',
      },
      {
        term: 'Opsonization',
        definition: 'Coating of a pathogen by antibodies or complement proteins (C3b) to enhance phagocytic engulfment.',
      },
    ],
    recommendedDiagrams: [
      {
        title: 'MHC Class I vs. Class II Antigen Presentation',
        description: 'Contrast endogenous CD8+ vs. exogenous CD4+ lymphocyte activation in JeevaBio.',
        moduleLink: '/biology/immunology',
      },
    ],
    sourceId: 'who-health-topics',
    sectionReference: 'OpenStax A&P 2e Ch. 21 & WHO Immunization Immunology Education',
    reviewStatus: 'reviewed-clinical-reference',
    lastReviewedAt: '2026-11-15',
  },
  {
    id: 'curated-pathology-injury-inflammation',
    title: 'Pathology Foundations: Cellular Adaptation, Injury & Acute Inflammation',
    modes: ['pathology'],
    keywords: [
      'pathology',
      'inflammation',
      'hypertrophy',
      'hyperplasia',
      'atrophy',
      'metaplasia',
      'necrosis',
      'apoptosis',
      'ischemia',
      'edema',
      'exudate',
      'leukocyte',
      'diapedesis',
      'ව්‍යාධි',
      'நோயியல்',
    ],
    reviewedSummary:
      'Pathology examines structural and biochemical responses of cells and tissues to injurious stimuli, spanning reversible adaptations, programmed vs. accidental cell death, and acute inflammatory exudation.',
    verifiedKeyFacts: [
      'Hypertrophy increases individual cell size (e.g., myocardial fibers under pressure overload), whereas hyperplasia increases cell number via mitosis.',
      'Apoptosis is an energy-dependent, caspase-mediated programmed cell death preserving membrane integrity without triggering collateral inflammation, unlike necrosis.',
      'Acute inflammation progresses through vasodilation, increased vascular permeability (exudate), and leukocyte margination, rolling, adhesion, and transmigration (diapedesis).',
    ],
    scientificTerms: [
      {
        term: 'Metaplasia',
        definition: 'Reversible substitution of one mature differentiated cell type with another better able to withstand chronic stress.',
      },
      {
        term: 'Diapedesis',
        definition: 'Passage of leukocytes between vascular endothelial cells into injured extravascular tissue.',
      },
    ],
    recommendedDiagrams: [
      {
        title: 'Cellular Adaptation & Acute Inflammation Cascade',
        description: 'Explore reversible adaptations vs. cell death pathways in JeevaBio Pathology.',
        moduleLink: '/biology/pathology',
      },
    ],
    sourceId: 'statpearls-ncbi',
    sectionReference: 'Cellular Injury, Adaptation & Acute Inflammation Education',
    reviewStatus: 'reviewed-clinical-reference',
    lastReviewedAt: '2026-11-15',
  },
  {
    id: 'curated-embryology-germ-layers',
    title: 'Embryology: Fertilization, Gastrulation & Organogenesis',
    modes: ['embryology', 'human-anatomy'],
    keywords: [
      'embryology',
      'embryo',
      'gastrulation',
      'ectoderm',
      'mesoderm',
      'endoderm',
      'neural tube',
      'neurulation',
      'neural crest',
      'somite',
      'blastocyst',
      'placenta',
      'heart tube',
      'කලල',
      'கருவியல்',
    ],
    reviewedSummary:
      'Human embryogenesis transforms the zygote through cleavage and blastocyst implantation into a trilaminar embryonic disc (ectoderm, mesoderm, endoderm) during week 3 gastrulation, followed by neurulation and organogenesis.',
    verifiedKeyFacts: [
      'Ectoderm forms surface epidermis and the central/peripheral nervous system (via the neural tube and neural crest cells).',
      'Mesoderm differentiates into paraxial somites (axial skeleton, skeletal muscle), intermediate mesoderm (urogenital system), and lateral plate mesoderm (heart, blood vessels, serosal linings).',
      'Endoderm lines the primitive gut tube, forming gastrointestinal epithelium, respiratory tract epithelium, liver hepatocytes, and pancreatic parenchyma.',
    ],
    scientificTerms: [
      {
        term: 'Gastrulation',
        definition: 'Week 3 morphogenetic process establishing the three primary germ layers via migration through the primitive streak.',
      },
      {
        term: 'Neural Crest',
        definition: 'Multipotent migratory ectodermal cell population forming dorsal root/autonomic ganglia, adrenal medulla, and craniofacial mesenchyme.',
      },
    ],
    recommendedDiagrams: [
      {
        title: 'Trilaminar Germ Layer Derivatives Chart',
        description: 'Trace ectoderm, mesoderm, and endoderm derivatives in JeevaBio Embryology.',
        moduleLink: '/biology/embryology',
      },
    ],
    sourceId: 'statpearls-ncbi',
    sectionReference: 'Embryology: Gastrulation & Primary Germ Layer Organogenesis',
    reviewStatus: 'reviewed-clinical-reference',
    lastReviewedAt: '2026-11-15',
  },
  {
    id: 'curated-molecular-biology-central-dogma',
    title: 'Molecular Biology: Transcription, RNA Processing & Translation',
    modes: ['molecular-biology', 'genetics', 'general-biology'],
    keywords: [
      'molecular biology',
      'central dogma',
      'transcription',
      'rna polymerase',
      'mrna',
      'splicing',
      'intron',
      'exon',
      'spliceosome',
      'ribosome',
      'translation',
      'trna',
      'promoter',
      'tata box',
      'epigenetics',
      'අණුක ජීව',
      'மூலக்கூறு உயிரியல்',
    ],
    reviewedSummary:
      'Eukaryotic gene expression converts DNA sequences into functional RNAs and polypeptides through tightly regulated RNA polymerase II transcription, 5′-capping, spliceosomal intron removal, 3′-polyadenylation, and ribosomal translation.',
    verifiedKeyFacts: [
      'RNA Polymerase II initiates transcription at core promoter elements (such as the TATA box) with general transcription factors and synthesizes pre-mRNA in the 5′→3′ direction.',
      'Pre-mRNA processing adds a 7-methylguanosine 5′ cap, removes noncoding introns while ligating exons via the spliceosome, and adds a poly-A tail for nuclear export and stability.',
      'Ribosomes catalyze peptide bond formation at the peptidyl transferase center by matching mRNA triplet codons with complementary tRNA anticodons across A, P, and E sites.',
    ],
    scientificTerms: [
      {
        term: 'Alternative Splicing',
        definition: 'Regulated inclusion or exclusion of specific exons from a single pre-mRNA transcript to generate distinct protein isoforms.',
      },
      {
        term: 'Polyribosome (Polysome)',
        definition: 'Cluster of multiple ribosomes simultaneously translating a single mRNA molecule to amplify protein synthesis.',
      },
    ],
    recommendedDiagrams: [
      {
        title: 'DNA to mRNA Base-Pair Transcription Explorer',
        description: 'Practice complementary mRNA strand synthesis and triplet coding in JeevaBio.',
        moduleLink: '/biology/molecular-biology',
      },
    ],
    sourceId: 'openstax-bio2e',
    sectionReference: 'Chapter 15: Genes and Proteins (Transcription, Splicing & Translation)',
    reviewStatus: 'reviewed-open-textbook',
    lastReviewedAt: '2026-11-15',
  },
  {
    id: 'curated-pharmacology-adme-receptors',
    title: 'Pharmacology Foundations: ADME Pharmacokinetics & Receptor Dynamics',
    modes: ['pharmacology', 'biochemistry'],
    keywords: [
      'pharmacology',
      'pharmacokinetics',
      'pharmacodynamics',
      'adme',
      'absorption',
      'distribution',
      'metabolism',
      'excretion',
      'bioavailability',
      'first-pass',
      'cytochrome p450',
      'agonist',
      'antagonist',
      'therapeutic index',
      'half-life',
      'ඖෂධවේදය',
      'மருந்தியல்',
    ],
    reviewedSummary:
      'Educational pharmacology examines how the body handles chemical compounds over time (ADME pharmacokinetics) and how ligands bind biological receptors to produce graded cellular responses (pharmacodynamics), strictly distinct from individual prescribing.',
    verifiedKeyFacts: [
      'Oral bioavailability (F) reflects the fraction of an administered dose reaching systemic circulation unchanged after gastrointestinal absorption and hepatic first-pass metabolism.',
      'Phase I hepatic metabolism (primarily cytochrome P450 monooxygenases) introduces or exposes polar functional groups, whereas Phase II reactions conjugate metabolites for renal or biliary clearance.',
      'Full agonists elicit maximal receptor efficacy (Emax), partial agonists produce submaximal efficacy even at full occupancy, and competitive antagonists shift the agonist dose-response curve rightward.',
    ],
    scientificTerms: [
      {
        term: 'Therapeutic Index (TI)',
        definition: 'Ratio comparing toxic exposure threshold (TD50) to effective concentration (ED50), illustrating safety margin concepts.',
      },
      {
        term: 'First-Pass Effect',
        definition: 'Presystemic hepatic and intestinal metabolism reducing the concentration of an orally absorbed agent before it enters systemic circulation.',
      },
    ],
    recommendedDiagrams: [
      {
        title: 'Receptor Kinetics & Competitive Inhibition Concepts',
        description: 'Compare competitive versus noncompetitive binding dynamics in JeevaBio.',
        moduleLink: '/biology/pharmacology',
      },
    ],
    sourceId: 'statpearls-ncbi',
    sectionReference: 'StatPearls NCBI — Pharmacokinetics (ADME) & Receptor Pharmacodynamics',
    reviewStatus: 'reviewed-clinical-reference',
    lastReviewedAt: '2026-11-15',
  },
  {
    id: 'curated-botany-photosynthesis-vascular',
    title: 'Botany: Photosynthetic Electron Transport, Calvin Cycle & Plant Vascular Flow',
    modes: ['botany', 'general-biology'],
    keywords: [
      'botany',
      'plant',
      'photosynthesis',
      'chloroplast',
      'chlorophyll',
      'thylakoid',
      'calvin cycle',
      'rubisco',
      'xylem',
      'phloem',
      'transpiration',
      'stomata',
      'උද්භිද විද්‍යාව',
      'தாவரவியல்',
    ],
    reviewedSummary:
      'Vascular plants capture solar energy in chloroplast thylakoid membranes to generate ATP and NADPH for carbon fixation while transporting water and dissolved sugars via specialized xylem and phloem conduits.',
    verifiedKeyFacts: [
      'Light-dependent reactions in thylakoid membranes split water (releasing O2) and drive proton gradients across ATP synthase alongside NADP+ reduction.',
      'The Calvin cycle in the chloroplast stroma uses RuBisCO to fix atmospheric CO2 into 3-phosphoglycerate, regenerating RuBP using ATP and NADPH.',
      'Xylem vessels transport water and mineral ions upward via transpiration-driven cohesion-tension, whereas phloem sieve tubes translocate sucrose from source leaves to metabolic sinks via pressure flow.',
    ],
    scientificTerms: [
      {
        term: 'RuBisCO',
        definition: 'Ribulose-1,5-bisphosphate carboxylase/oxygenase, the key carbon-fixation enzyme initiating the Calvin cycle.',
      },
      {
        term: 'Cohesion-Tension Mechanism',
        definition: 'Negative water potential generated by stomatal evaporation pulling an unbroken hydrogen-bonded water column upward through xylem.',
      },
    ],
    recommendedDiagrams: [
      {
        title: 'Botany Curriculum & Cellular Energetics',
        description: 'Explore chloroplast architecture and plant physiology in JeevaBio Botany.',
        moduleLink: '/biology/botany',
      },
    ],
    sourceId: 'openstax-bio2e',
    sectionReference: 'Chapters 8 & 30: Photosynthesis, Plant Form & Vascular Transport',
    reviewStatus: 'reviewed-open-textbook',
    lastReviewedAt: '2026-11-15',
  },
  {
    id: 'curated-zoology-comparative-physiology',
    title: 'Zoology: Comparative Vertebrate Circulatory & Respiratory Systems',
    modes: ['zoology', 'general-biology'],
    keywords: [
      'zoology',
      'animal',
      'vertebrate',
      'invertebrate',
      'arthropod',
      'amphibian',
      'fish',
      'gill',
      'countercurrent',
      'ectotherm',
      'endotherm',
      'circulatory',
      'සත්ව විද්‍යාව',
      'விலங்கியல்',
    ],
    reviewedSummary:
      'Comparative zoology traces how body plans, gas-exchange surfaces, and circulatory pumps evolved across animal phyla to meet metabolic oxygen demands in aquatic and terrestrial habitats.',
    verifiedKeyFacts: [
      'Teleost fish utilize a two-chambered heart driving a single circuit across gill lamellae, where countercurrent water-blood flow maximizes dissolved O2 extraction.',
      'Amphibians and most non-avian reptiles use a three-chambered heart with pulmocutaneous and systemic circuits, while birds and mammals possess a completely divided four-chambered heart.',
      'Endotherms maintain stable internal body temperature through metabolic thermogenesis, requiring higher resting energy intake than ectotherms.',
    ],
    scientificTerms: [
      {
        term: 'Countercurrent Exchange',
        definition: 'Opposing flow of blood and water across gill lamellae preserving a continuous O2 diffusion gradient along the full capillary length.',
      },
      {
        term: 'Coelom',
        definition: 'Fluid-filled true body cavity lined completely by mesodermal peritoneum, cushioning internal organs and aiding hydrostatic locomotion.',
      },
    ],
    recommendedDiagrams: [
      {
        title: 'Comparative Animal Form & Circulation',
        description: 'Study vertebrate adaptations alongside JeevaBio Zoology.',
        moduleLink: '/biology/zoology',
      },
    ],
    sourceId: 'openstax-bio2e',
    sectionReference: 'Chapters 28–29 & 33: Invertebrates, Vertebrates & Animal Form',
    reviewStatus: 'reviewed-open-textbook',
    lastReviewedAt: '2026-11-15',
  },
  {
    id: 'curated-ecology-biogeochemical-cycles',
    title: 'Ecology: Trophic Energy Transfer, Nutrient Cycles & Biodiversity',
    modes: ['ecology', 'general-biology'],
    keywords: [
      'ecology',
      'ecosystem',
      'trophic',
      'food web',
      'nitrogen cycle',
      'carbon cycle',
      'biodiversity',
      'biome',
      'carrying capacity',
      'symbiosis',
      'mutualism',
      'conservation',
      'පරිසර විද්‍යාව',
      'சூழலியல்',
    ],
    reviewedSummary:
      'Ecology analyzes how solar energy flows unidirectionally through trophic levels while essential elements—carbon, nitrogen, and phosphorus—cycle continuously between biotic communities and abiotic reservoirs.',
    verifiedKeyFacts: [
      'Approximately 10% of net production energy transfers from one trophic level to the next (trophic efficiency), limiting most food chains to 4–5 levels.',
      'Nitrogen-fixing bacteria (such as Rhizobium in legume root nodules) convert inert atmospheric N2 into bioavailable ammonia (NH3) for amino acid and nucleic acid synthesis.',
      'Logistic population growth slows as population density approaches environmental carrying capacity (K) due to density-dependent limiting factors.',
    ],
    scientificTerms: [
      {
        term: 'Carrying Capacity (K)',
        definition: 'Maximum sustainable population size an environment can support given finite resources such as food, water, and habitat.',
      },
      {
        term: 'Keystone Species',
        definition: 'Organism whose ecological role exerts a disproportionately large stabilizing effect on community structure relative to its biomass.',
      },
    ],
    recommendedDiagrams: [
      {
        title: 'Ecosystem Energy Pyramids & Conservation',
        description: 'Explore trophic dynamics and Sri Lankan tropical biodiversity in JeevaBio Ecology.',
        moduleLink: '/biology/ecology',
      },
    ],
    sourceId: 'openstax-bio2e',
    sectionReference: 'Chapters 44–47: Ecology, Ecosystems & Conservation Biology',
    reviewStatus: 'reviewed-open-textbook',
    lastReviewedAt: '2026-11-15',
  },
  {
    id: 'curated-evolution-selection-hardy-weinberg',
    title: 'Evolution: Natural Selection, Hardy-Weinberg Equilibrium & Speciation',
    modes: ['evolution', 'genetics', 'general-biology'],
    keywords: [
      'evolution',
      'natural selection',
      'hardy-weinberg',
      'genetic drift',
      'bottleneck',
      'founder effect',
      'speciation',
      'allopatric',
      'sympatric',
      'phylogeny',
      'homology',
      'fitness',
      'පරිණාමය',
      'பரிணாமம்',
    ],
    reviewedSummary:
      'Biological evolution tracks heritable changes in population allele frequencies across generations driven by natural selection, genetic drift, gene flow, and mutation.',
    verifiedKeyFacts: [
      'Hardy-Weinberg equilibrium (p + q = 1 and p² + 2pq + q² = 1) models a non-evolving baseline requiring no mutation, random mating, no selection, infinite population size, and no gene flow.',
      'Genetic drift causes random allele frequency fluctuations that are strongest in small populations (bottleneck and founder effects).',
      'Allopatric speciation arises after geographic isolation interrupts gene flow, whereas sympatric speciation occurs without physical barriers via polyploidy or disruptive selection.',
    ],
    scientificTerms: [
      {
        term: 'Homologous Structures',
        definition: 'Anatomical features shared across related species due to inheritance from a common ancestor, even when adapted for different functions.',
      },
      {
        term: 'Reproductive Isolation',
        definition: 'Prezygotic or postzygotic biological barriers preventing interbreeding populations from producing fertile offspring.',
      },
    ],
    recommendedDiagrams: [
      {
        title: 'Population Genetics & Speciation Review',
        description: 'Review Hardy-Weinberg equations and natural selection in JeevaBio Evolution.',
        moduleLink: '/biology/evolution',
      },
    ],
    sourceId: 'openstax-bio2e',
    sectionReference: 'Chapters 18–19: Evolution, Origin of Species & Population Genetics',
    reviewStatus: 'reviewed-open-textbook',
    lastReviewedAt: '2026-11-15',
  },
  {
    id: 'curated-musculoskeletal-axial-thorax',
    title: 'Axial Skeleton, Thoracic Cage, Diaphragm & Skeletal Musculature',
    modes: ['human-anatomy', 'human-physiology'],
    relatedStructureIds: ['rib-cage', 'vertebral-column', 'diaphragm', 'skeletal-musculature', 'pelvic-girdle'],
    keywords: [
      'rib',
      'ribs',
      'rib cage',
      'sternum',
      'thorax',
      'vertebra',
      'spine',
      'vertebral column',
      'diaphragm',
      'phrenic',
      'skeletal muscle',
      'sarcomere',
      'actin',
      'myosin',
      'pelvis',
      'ප්‍රාචීරය',
      'இலாவெலும்பு',
    ],
    reviewedSummary:
      'The axial skeleton protects the central nervous system and thoracic viscera while providing rigid attachment anchors for the diaphragm and striated skeletal muscles that power ventilation and posture.',
    verifiedKeyFacts: [
      'The thoracic cage comprises 12 thoracic vertebrae, 12 pairs of ribs (true ribs 1–7, false ribs 8–10, floating ribs 11–12), costal cartilages, and the sternum.',
      'The dome-shaped thoracic diaphragm (innervated by the phrenic nerve, C3–C5) contracts downward during quiet inspiration, increasing vertical thoracic volume and lowering intrathoracic pressure.',
      'Skeletal muscle contraction follows the sliding filament mechanism: Ca²⁺ binds troponin, uncovering myosin-binding sites on actin so ATP-driven cross-bridges shorten the sarcomere.',
    ],
    scientificTerms: [
      {
        term: 'Phrenic Nerve (C3–C5)',
        definition: 'Mixed cervical plexus nerve providing sole motor innervation to the ipsilateral hemidiaphragm.',
      },
      {
        term: 'Sarcomere',
        definition: 'Repeating contractile unit of striated muscle bounded by two Z-discs containing interdigitating thick myosin and thin actin filaments.',
      },
    ],
    recommendedDiagrams: [
      {
        title: 'Thoracic Cage & Diaphragm in 3D Explorer',
        description: 'Toggle skeletal X-ray mode and coronal section planes to inspect respiratory mechanics.',
        moduleLink: '/anatomy/explorer?structure=diaphragm',
      },
    ],
    sourceId: 'openstax-ap2e',
    sectionReference: 'Chapters 7, 10 & 11: Axial Skeleton, Muscle Tissue & Respiratory Mechanics',
    reviewStatus: 'reviewed-open-textbook',
    lastReviewedAt: '2026-11-15',
  },
];

export function getCuratedSourceById(sourceId: string): CuratedSourceRecord | undefined {
  return CURATED_SOURCES.find((s) => s.id === sourceId);
}

export function resolveSourceCitations(
  citations: TraceableSourceCitation[]
): ResolvedSourceCitation[] {
  const resolved: ResolvedSourceCitation[] = [];
  for (const citation of citations) {
    const src = getCuratedSourceById(citation.sourceId);
    if (src) {
      resolved.push({
        sourceId: citation.sourceId,
        section: citation.section,
        source: src,
      });
    }
  }
  return resolved;
}

export function formatReviewStatusLabel(status: CuratedSourceReviewStatus): string {
  switch (status) {
    case 'reviewed-open-textbook':
      return 'Peer-Reviewed Open Textbook';
    case 'reviewed-clinical-reference':
      return 'Reviewed Clinical Reference';
    case 'curriculum-verified':
      return 'Curriculum Verified';
    default:
      return status;
  }
}

