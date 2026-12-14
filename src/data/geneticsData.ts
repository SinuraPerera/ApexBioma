export interface GeneticsProblem {
  id: number;
  title: string;
  description: string;
  whoExperiences: string[];
  severity: 'critical' | 'high' | 'medium' | 'low';
  category: 'understanding' | 'identification' | 'counselling' | 'representation' | 'privacy' | 'access' | 'therapy' | 'delivery' | 'safety';
}

export interface GeneticsSolution {
  problemId: number;
  title: string;
  description: string;
  features: string[];
  pageRoute?: string;
}

export const GENETICS_PROBLEMS: GeneticsProblem[] = [
  {
    id: 69,
    title: 'Understanding Genetic Test Results',
    description: 'People struggle to understand the results of genetic tests and their implications for health.',
    whoExperiences: ['Patients', 'Families'],
    severity: 'high',
    category: 'understanding',
  },
  {
    id: 70,
    title: 'Rare Genetic Disease Identification',
    description: 'Genetic diseases are difficult to identify when symptoms are uncommon or atypical.',
    whoExperiences: ['Patients', 'Genetic specialists'],
    severity: 'high',
    category: 'identification',
  },
  {
    id: 71,
    title: 'Variant Identification from Sequencing Data',
    description: 'Difficulty identifying disease-associated genetic variants from complex sequencing data.',
    whoExperiences: ['Genetic researchers'],
    severity: 'high',
    category: 'identification',
  },
  {
    id: 72,
    title: 'Uncertain Clinical Significance of Variants',
    description: 'Many genetic variants have uncertain clinical significance, making interpretation challenging.',
    whoExperiences: ['Geneticists', 'Clinicians'],
    severity: 'high',
    category: 'identification',
  },
  {
    id: 73,
    title: 'Accessible Genetic Counselling',
    description: 'Lack of accessible genetic counselling before and after testing for informed decision-making.',
    whoExperiences: ['Patients', 'Families'],
    severity: 'high',
    category: 'counselling',
  },
  {
    id: 74,
    title: 'Genetic Database Underrepresentation',
    description: 'Genetic databases underrepresent certain ethnic and geographical populations, affecting research accuracy.',
    whoExperiences: ['Researchers', 'Underserved populations'],
    severity: 'critical',
    category: 'representation',
  },
  {
    id: 75,
    title: 'Inherited Disease Risk Prediction',
    description: 'Difficulty predicting inherited disease risks across generations for family planning.',
    whoExperiences: ['Families', 'Genetic counsellors'],
    severity: 'medium',
    category: 'understanding',
  },
  {
    id: 76,
    title: 'Genetic Information Privacy',
    description: 'Concerns about genetic information privacy and unauthorised access to sensitive data.',
    whoExperiences: ['Patients', 'Research participants'],
    severity: 'critical',
    category: 'privacy',
  },
  {
    id: 77,
    title: 'Genetic Testing Costs and Availability',
    description: 'High costs and limited availability of genetic testing and sequencing services.',
    whoExperiences: ['Patients', 'Laboratories'],
    severity: 'high',
    category: 'access',
  },
  {
    id: 78,
    title: 'Gene Therapy for Rare Disorders',
    description: 'Difficulty finding suitable gene therapy options for rare genetic disorders.',
    whoExperiences: ['Patients', 'Medical researchers'],
    severity: 'high',
    category: 'therapy',
  },
  {
    id: 79,
    title: 'Gene-Editing Delivery Challenges',
    description: 'Challenges with delivering gene-editing technologies accurately to target cells.',
    whoExperiences: ['Biotechnology researchers'],
    severity: 'high',
    category: 'delivery',
  },
  {
    id: 80,
    title: 'Long-term Safety of Gene Therapies',
    description: 'Uncertainty regarding long-term safety and effectiveness of gene therapies.',
    whoExperiences: ['Patients', 'Researchers', 'Regulators'],
    severity: 'critical',
    category: 'safety',
  },
];

export const GENETICS_SOLUTIONS: GeneticsSolution[] = [
  {
    problemId: 69,
    title: 'Patient-Friendly Genetic Reports',
    description: 'AI-powered explanation system that translates complex genetic results into understandable language.',
    features: [
      'Simplified result explanations',
      'Visual risk visualisations',
      'Actionable health recommendations',
      'Family implications summary',
      'Multiple language support',
    ],
    pageRoute: '/genetics/test-results',
  },
  {
    problemId: 70,
    title: 'AI-Powered Rare Disease Diagnosis',
    description: 'Machine learning system that matches rare symptoms with known genetic patterns.',
    features: [
      'Symptom-to-genome matching',
      'Phenotype analysis',
      'Collaborative diagnosis platform',
      'Specialist network access',
      'Probabilistic ranking',
    ],
    pageRoute: '/genetics/rare-disease',
  },
  {
    problemId: 71,
    title: 'Automated Variant Annotation Pipeline',
    description: 'Cloud-based pipeline for identifying and annotating disease-associated variants from sequencing data.',
    features: [
      'Automated variant calling',
      'Clinical significance annotation',
      'Pathogenicity prediction',
      'Population frequency comparison',
      'Export-ready reports',
    ],
    pageRoute: '/genetics/variant-analysis',
  },
  {
    problemId: 72,
    title: 'VUS Interpretation Collaborative',
    description: 'Platform for sharing and reclassifying variants of uncertain significance with expert consensus.',
    features: [
      'VUS database with classifications',
      'Expert review workflow',
      'Evidence tracking',
      'Community contributions',
      'ACMG guideline compliance',
    ],
    pageRoute: '/genetics/vus-database',
  },
  {
    problemId: 73,
    title: 'Digital Genetic Counselling Platform',
    description: 'Tele-genetic counselling platform with pre-test education and post-test support.',
    features: [
      'Video counselling sessions',
      'Educational content library',
      'Family history tools',
      'Risk assessment calculators',
      'Multilingual counsellors',
    ],
    pageRoute: '/genetics/counselling',
  },
  {
    problemId: 74,
    title: 'Diverse Genomic Data Initiative',
    description: 'Initiative to collect and represent genetic data from underrepresented populations globally.',
    features: [
      'Ethnicity-aware data collection',
      'Geographic diversity tracking',
      'Community engagement',
      'Privacy-first data sharing',
      'Research access portal',
    ],
    pageRoute: '/genetics/diversity-initiative',
  },
  {
    problemId: 75,
    title: 'Family Risk Prediction Engine',
    description: 'Algorithmic system for predicting inherited disease risks across family generations.',
    features: [
      'Pedigree analysis tools',
      'Multi-generational risk calculation',
      'Carrier status identification',
      'Reproductive risk assessment',
      'Family notification system',
    ],
    pageRoute: '/genetics/family-risk',
  },
  {
    problemId: 76,
    title: 'Secure Genetic Data Vault',
    description: 'Blockchain-secured genetic data storage with granular consent management.',
    features: [
      'Patient-controlled data access',
      'Blockchain audit trail',
      'Granular consent management',
      'Data encryption at rest',
      'Compliance with GDPR/HIPAA',
    ],
    pageRoute: '/genetics/privacy',
  },
  {
    problemId: 77,
    title: 'Affordable Testing Network',
    description: 'Network of subsidised genetic testing providers with sliding-scale pricing options.',
    features: [
      'Cost comparison tool',
      'Subsidy program finder',
      'Insurance coverage checker',
      'Laboratory partnership network',
      'Mobile testing units',
    ],
    pageRoute: '/genetics/affordable-testing',
  },
  {
    problemId: 78,
    title: 'Gene Therapy Clinical Trial Matcher',
    description: 'Platform matching patients with rare genetic disorders to appropriate clinical trials.',
    features: [
      'Disease-to-trial matching',
      'Eligibility screening',
      'Trial location finder',
      'Application assistance',
      'Progress tracking',
    ],
    pageRoute: '/genetics/therapy-finder',
  },
  {
    problemId: 79,
    title: 'Targeted Delivery Technology Hub',
    description: 'Research hub for advancing targeted delivery systems for gene-editing technologies.',
    features: [
      'Delivery method database',
      'Target cell specifications',
      'Efficacy data sharing',
      'Collaboration platform',
      'Safety protocol library',
    ],
    pageRoute: '/genetics/delivery-tech',
  },
  {
    problemId: 80,
    title: 'Long-term Safety Registry',
    description: 'Comprehensive registry for tracking long-term safety and effectiveness of gene therapies.',
    features: [
      'Patient outcome tracking',
      'Adverse event reporting',
      'Multi-year follow-up',
      'Data analytics dashboard',
      'Regulatory reporting',
    ],
    pageRoute: '/genetics/safety-registry',
  },
];

export const GENETICS_CATEGORIES = [
  { id: 'diagnostic', name: 'Diagnostic Testing', icon: '🧬' },
  { id: 'therapeutic', name: 'Gene Therapy', icon: '💊' },
  { id: 'research', name: 'Research', icon: '🔬' },
  { id: 'counselling', name: 'Genetic Counselling', icon: '👥' },
  { id: 'pharmacogenomics', name: 'Pharmacogenomics', icon: '💉' },
  { id: 'prenatal', name: 'Prenatal Testing', icon: '👶' },
  { id: 'cancer', name: 'Cancer Genetics', icon: '🎗️' },
  { id: 'rare-disease', name: 'Rare Diseases', icon: '🌟' },
];

export interface GeneticTest {
  id: string;
  testName: string;
  testType: string;
  date: string;
  lab: string;
  results: string;
  variants: Array<{
    gene: string;
    variant: string;
    significance: string;
  }>;
  interpretation: string;
  recommendations: string[];
}
