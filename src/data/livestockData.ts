export interface LivestockProblem {
  id: number;
  title: string;
  description: string;
  whoExperiences: string[];
  severity: 'critical' | 'high' | 'medium' | 'low';
  category: 'disease' | 'access' | 'surveillance' | 'production' | 'breeding' | 'nutrition' | 'biosecurity' | 'traceability';
}

export interface LivestockSolution {
  problemId: number;
  title: string;
  description: string;
  features: string[];
  pageRoute?: string;
}

export const LIVESTOCK_PROBLEMS: LivestockProblem[] = [
  {
    id: 49,
    title: 'Disease Identification in Livestock',
    description: 'Farmers struggle to identify diseases in cattle, goats, sheep and buffalo without immediate veterinary expertise.',
    whoExperiences: ['Livestock farmers'],
    severity: 'high',
    category: 'disease',
  },
  {
    id: 50,
    title: 'Delayed Veterinary Access',
    description: 'Delayed veterinary access leads to preventable animal illness and deaths in rural areas.',
    whoExperiences: ['Farmers'],
    severity: 'critical',
    category: 'access',
  },
  {
    id: 51,
    title: 'Disease Outbreak Prediction',
    description: 'Difficulty predicting disease outbreaks across farms before they spread.',
    whoExperiences: ['Farmers', 'Veterinary authorities'],
    severity: 'high',
    category: 'surveillance',
  },
  {
    id: 52,
    title: 'Milk Production & Health Monitoring',
    description: 'Poor monitoring of milk production and animal health records in dairy operations.',
    whoExperiences: ['Dairy farmers'],
    severity: 'high',
    category: 'production',
  },
  {
    id: 53,
    title: 'Early Mastitis Detection',
    description: 'Difficulty identifying mastitis in dairy cattle at an early stage, leading to economic losses.',
    whoExperiences: ['Dairy farmers'],
    severity: 'high',
    category: 'disease',
  },
  {
    id: 54,
    title: 'Breeding & Reproductive Management',
    description: 'Inefficient livestock breeding and reproductive-cycle management across farm operations.',
    whoExperiences: ['Livestock farmers'],
    severity: 'medium',
    category: 'breeding',
  },
  {
    id: 55,
    title: 'Vaccination & Treatment Tracking',
    description: 'Difficulty tracking vaccination, treatment and breeding histories across livestock.',
    whoExperiences: ['Farmers', 'Veterinarians'],
    severity: 'high',
    category: 'surveillance',
  },
  {
    id: 56,
    title: 'Feed Quality & Nutrition Planning',
    description: 'Poor-quality or expensive animal feed and inadequate nutrition planning for optimal growth.',
    whoExperiences: ['Livestock farmers'],
    severity: 'high',
    category: 'nutrition',
  },
  {
    id: 57,
    title: 'Poultry Disease Detection',
    description: 'Difficulty detecting poultry diseases before they spread across a flock.',
    whoExperiences: ['Poultry farmers'],
    severity: 'critical',
    category: 'disease',
  },
  {
    id: 58,
    title: 'Farm Biosecurity Monitoring',
    description: 'Inadequate monitoring of farm biosecurity and sanitation protocols.',
    whoExperiences: ['Farm owners'],
    severity: 'high',
    category: 'biosecurity',
  },
  {
    id: 59,
    title: 'Animal Identification & Traceability',
    description: 'Poor animal identification and traceability across farms and markets.',
    whoExperiences: ['Farmers', 'Regulators'],
    severity: 'high',
    category: 'traceability',
  },
  {
    id: 60,
    title: 'Livestock Productivity Estimation',
    description: 'Difficulty estimating livestock productivity and identifying underperforming animals.',
    whoExperiences: ['Farmers'],
    severity: 'medium',
    category: 'production',
  },
];

export const LIVESTOCK_SOLUTIONS: LivestockSolution[] = [
  {
    problemId: 49,
    title: 'AI Disease Identification System',
    description: 'AI-powered symptom analysis for cattle, goats, sheep and buffalo with image recognition.',
    features: [
      'Visual symptom upload with AI analysis',
      'Species-specific disease database',
      'Urgency level recommendation',
      'Treatment guidance suggestions',
      'Direct vet consultation booking',
    ],
    pageRoute: '/livestock/disease-identification',
  },
  {
    problemId: 50,
    title: 'Mobile Veterinary Telemedicine',
    description: '24/7 telemedicine platform connecting farmers with veterinarians for immediate consultation.',
    features: [
      'Video consultation with veterinarians',
      'Real-time symptom description',
      'Prescription generation',
      'Emergency priority routing',
      'Offline-first for rural areas',
    ],
    pageRoute: '/livestock/vet-telemedicine',
  },
  {
    problemId: 51,
    title: 'Disease Surveillance Network',
    description: 'Real-time disease outbreak prediction and alert system using farm data and weather patterns.',
    features: [
      'Outbreak risk prediction algorithms',
      'Geographic disease mapping',
      'Automated farmer alerts',
      'Weather correlation analysis',
      'Government reporting integration',
    ],
    pageRoute: '/livestock/surveillance',
  },
  {
    problemId: 52,
    title: 'Smart Dairy Management System',
    description: 'Comprehensive milk production tracking with animal health correlation and quality monitoring.',
    features: [
      'Daily milk yield tracking',
      'Quality metrics (fat, protein)',
      'Health-to-production correlation',
      'Per-animal performance dashboards',
      'Historical trend analysis',
    ],
    pageRoute: '/livestock/dairy-management',
  },
  {
    problemId: 53,
    title: 'Early Mastitis Detection Tool',
    description: 'Somatic cell count monitoring and early warning system for mastitis in dairy cattle.',
    features: [
      'Milk sample analysis guidance',
      'Somatic cell count tracking',
      'Early warning alerts',
      'Treatment protocol recommendations',
      'Production impact analysis',
    ],
    pageRoute: '/livestock/mastitis-detection',
  },
  {
    problemId: 54,
    title: 'Breeding Cycle Optimiser',
    description: 'AI-assisted breeding program management with heat detection and optimal mating recommendations.',
    features: [
      'Heat cycle tracking',
      'Optimal breeding window alerts',
      'Genetic compatibility analysis',
      'Pregnancy monitoring',
      'Offspring prediction models',
    ],
    pageRoute: '/livestock/breeding',
  },
  {
    problemId: 55,
    title: 'Digital Health Records Platform',
    description: 'Centralised digital records for vaccination, treatment, and breeding histories.',
    features: [
      'Complete medical history timeline',
      'Vaccination schedule tracking',
      'Treatment outcome logging',
      'Breeding cycle records',
      'Shareable with veterinarians',
    ],
    pageRoute: '/livestock/health-records',
  },
  {
    problemId: 56,
    title: 'Feed & Nutrition Planner',
    description: 'Customised feed formulation and nutrition planning based on animal requirements and local availability.',
    features: [
      'Species-specific nutrition requirements',
      'Local feed cost optimisation',
      'Growth-stage formulations',
      'Feed inventory management',
      'Nutritional gap analysis',
    ],
    pageRoute: '/livestock/nutrition',
  },
  {
    problemId: 57,
    title: 'Poultry Health Monitor',
    description: 'Flock health monitoring with early disease detection and mortality tracking.',
    features: [
      'Daily mortality tracking',
      'Behaviour pattern analysis',
      'Early warning system',
      'Quarantine management',
      'Vaccination scheduling',
    ],
    pageRoute: '/livestock/poultry-health',
  },
  {
    problemId: 58,
    title: 'Biosecurity Compliance Tracker',
    description: 'Digital checklist and monitoring system for farm biosecurity and sanitation protocols.',
    features: [
      'Daily biosecurity checklists',
      'Sanitation scheduling',
      'Visitor tracking',
      'Compliance scoring',
      'Audit-ready reports',
    ],
    pageRoute: '/livestock/biosecurity',
  },
  {
    problemId: 59,
    title: 'National Animal Traceability System',
    description: 'Digital animal identification system compliant with Sri Lanka 2026 National Livestock Policy.',
    features: [
      'QR tag/ear tag registration',
      'Farm-to-market tracking',
      'Government database integration',
      'Birth-to-death traceability',
      'Market chain transparency',
    ],
    pageRoute: '/livestock/traceability',
  },
  {
    problemId: 60,
    title: 'Productivity Analytics Dashboard',
    description: 'Data-driven productivity estimation with underperforming animal identification.',
    features: [
      'Per-animal performance metrics',
      'Benchmarking against standards',
      'ROI calculation',
      'Culling recommendations',
      'Feed-to-growth ratio analysis',
    ],
    pageRoute: '/livestock/productivity',
  },
];

export const LIVESTOCK_CATEGORIES = [
  { id: 'cattle', name: 'Cattle', icon: '🐄' },
  { id: 'buffalo', name: 'Buffalo', icon: '🐃' },
  { id: 'goats', name: 'Goats', icon: '🐐' },
  { id: 'sheep', name: 'Sheep', icon: '🐑' },
  { id: 'poultry', name: 'Poultry', icon: '🐔' },
  { id: 'pigs', name: 'Pigs', icon: '🐖' },
  { id: 'fish-farm', name: 'Fish Farming', icon: '🐟' },
  { id: 'other', name: 'Other', icon: '🌾' },
];

export interface LivestockAnimal {
  id: string;
  name: string;
  species: string;
  breed?: string;
  age: number;
  weight: number;
  earTagId?: string;
  ownerId: string;
  farmId: string;
  registrationDate: string;
  lastVetVisit?: string;
  nextVaccination?: string;
  productionType?: 'milk' | 'meat' | 'eggs' | 'breeding';
  dailyProduction?: number;
  healthStatus: 'healthy' | 'sick' | 'quarantine' | 'monitoring';
}
