export interface PetCareProblem {
  id: number;
  title: string;
  description: string;
  whoExperiences: string[];
  severity: 'critical' | 'high' | 'medium' | 'low';
  category: 'access' | 'medical' | 'prevention' | 'emergency' | 'cost' | 'welfare';
}

export interface PetCareSolution {
  problemId: number;
  title: string;
  description: string;
  features: string[];
  pageRoute?: string;
}

export const PET_CARE_PROBLEMS: PetCareProblem[] = [
  {
    id: 37,
    title: 'Finding Nearby Veterinary Clinics',
    description: 'Pet owners struggle to find nearby, reliable veterinary clinics with real-time availability and reviews.',
    whoExperiences: ['Pet owners'],
    severity: 'high',
    category: 'access',
  },
  {
    id: 38,
    title: 'Centralised Medical History',
    description: 'No centralised medical history for pets across different veterinary clinics, leading to fragmented care.',
    whoExperiences: ['Pet owners', 'Veterinarians'],
    severity: 'high',
    category: 'medical',
  },
  {
    id: 39,
    title: 'Disease Identification from Symptoms',
    description: 'Difficulty identifying animal diseases from visible symptoms without immediate veterinary consultation.',
    whoExperiences: ['Pet owners', 'Veterinarians'],
    severity: 'high',
    category: 'medical',
  },
  {
    id: 40,
    title: 'Vaccination & Deworming Schedules',
    description: 'Pet owners forget vaccination and deworming schedules, risking pet health.',
    whoExperiences: ['Pet owners'],
    severity: 'high',
    category: 'prevention',
  },
  {
    id: 41,
    title: 'Emergency Veterinary Services',
    description: 'Difficulty finding emergency veterinary services outside normal working hours.',
    whoExperiences: ['Pet owners'],
    severity: 'critical',
    category: 'emergency',
  },
  {
    id: 42,
    title: 'High Veterinary Costs',
    description: 'High costs of veterinary consultations, surgery and medicines make care inaccessible.',
    whoExperiences: ['Pet owners'],
    severity: 'high',
    category: 'cost',
  },
  {
    id: 43,
    title: 'Lost Pet Identification',
    description: 'Lost and abandoned animals are difficult to identify and reunite with owners.',
    whoExperiences: ['Animal owners', 'Shelters'],
    severity: 'critical',
    category: 'welfare',
  },
  {
    id: 44,
    title: 'Shelter Coordination',
    description: 'Animal shelters struggle to coordinate adoptions, medical records and animal care.',
    whoExperiences: ['Animal welfare organisations'],
    severity: 'high',
    category: 'welfare',
  },
  {
    id: 45,
    title: 'Pregnancy Monitoring',
    description: 'Difficulty monitoring pregnant animals and detecting complications early.',
    whoExperiences: ['Pet owners', 'Veterinarians'],
    severity: 'high',
    category: 'medical',
  },
  {
    id: 46,
    title: 'Chronic Condition Monitoring',
    description: 'Lack of continuous health monitoring for animals with chronic conditions.',
    whoExperiences: ['Pet owners', 'Veterinarians'],
    severity: 'high',
    category: 'medical',
  },
  {
    id: 47,
    title: 'Food Allergies & Nutrition',
    description: 'Difficulty identifying animal food allergies and nutritional deficiencies.',
    whoExperiences: ['Pet owners'],
    severity: 'medium',
    category: 'medical',
  },
  {
    id: 48,
    title: 'Behavioural Guidance',
    description: 'Limited access to reliable animal behavioural and mental-welfare guidance.',
    whoExperiences: ['Pet owners', 'Animal professionals'],
    severity: 'medium',
    category: 'welfare',
  },
];

export const PET_CARE_SOLUTIONS: PetCareSolution[] = [
  {
    problemId: 37,
    title: 'JeevaVet Clinic Finder',
    description: 'Interactive map showing nearby veterinary clinics with ratings, services, and real-time availability.',
    features: [
      'Geolocation-based clinic discovery',
      'Real-time appointment availability',
      'User reviews and ratings',
      'Service filters (surgery, dental, emergency)',
      'Direct appointment booking',
    ],
    pageRoute: '/pet-care/clinics',
  },
  {
    problemId: 38,
    title: 'Unified Pet Health Records',
    description: 'Centralised digital health record system accessible by all veterinarians with owner consent.',
    features: [
      'Complete medical history timeline',
      'Vaccination records with due dates',
      'Prescription and medication tracking',
      'Lab results and imaging',
      'Shareable with any veterinarian',
    ],
    pageRoute: '/pet-care/health-records',
  },
  {
    problemId: 39,
    title: 'AI Symptom Checker',
    description: 'AI-powered symptom analysis to identify potential conditions and urgency level.',
    features: [
      'Visual symptom upload',
      'Symptom questionnaire',
      'Condition probability analysis',
      'Urgency recommendation',
      'Direct emergency contact',
    ],
    pageRoute: '/pet-care/symptom-checker',
  },
  {
    problemId: 40,
    title: 'Smart Vaccination Scheduler',
    description: 'Automated reminders and scheduling for vaccinations, deworming, and preventive care.',
    features: [
      'Personalised vaccination calendar',
      'Multi-channel reminders (SMS, email, app)',
      'Deworming schedule tracking',
      'Preventive care recommendations',
      'Integration with clinic booking',
    ],
    pageRoute: '/pet-care/scheduler',
  },
  {
    id: 41,
    title: '24/7 Emergency Vet Network',
    description: 'Directory of emergency veterinary services with on-call status and directions.',
    features: [
      'Emergency-only clinic filter',
      'Real-time on-call status',
      'Fast route calculation',
      'Emergency contacts',
      'First aid guidance',
    ],
    pageRoute: '/pet-care/emergency',
  },
  {
    problemId: 42,
    title: 'Affordable Care Network',
    description: 'Curated list of affordable veterinary services, payment plans, and charity clinics.',
    features: [
      'Price comparison',
      'Payment plan options',
      'Charity clinic directory',
      'Insurance integration',
      'Cost estimator for procedures',
    ],
    pageRoute: '/pet-care/affordable-care',
  },
  {
    id: 43,
    title: 'Pet ID & Reunification System',
    description: 'Digital pet registration with QR tags, microchip database, and lost pet alerts.',
    features: [
      'QR code pet tags',
      'Microchip registration',
      'Lost pet alert network',
      'Found pet reporting',
      'Photo-based identification',
    ],
    pageRoute: '/pet-care/register',
  },
  {
    id: 44,
    title: 'Shelter Management Platform',
    description: 'Complete system for animal shelters to manage adoptions, medical care, and operations.',
    features: [
      'Animal database with medical records',
      'Adoption application workflow',
      'Volunteer coordination',
      'Donation tracking',
      'Foster home management',
    ],
    pageRoute: '/pet-care/shelter-portal',
  },
  {
    id: 45,
    title: 'Pregnancy Tracker',
    description: 'Monitoring tools for pregnant animals with milestone tracking and complication alerts.',
    features: [
      'Pregnancy timeline milestones',
      'Ultrasound appointment scheduling',
      'Nutrition recommendations',
      'Warning symptom checklist',
      'Emergency preparation guide',
    ],
    pageRoute: '/pet-care/pregnancy-tracker',
  },
  {
    id: 46,
    title: 'Chronic Care Monitor',
    description: 'Continuous monitoring system for pets with diabetes, arthritis, and other chronic conditions.',
    features: [
      'Daily symptom logging',
      'Medication adherence tracking',
      'Vital signs monitoring',
      'Trend analysis',
      'Vet notification system',
    ],
    pageRoute: '/pet-care/chronic-care',
  },
  {
    id: 47,
    title: 'Nutrition & Allergy Manager',
    description: 'Food tracking, allergy identification, and nutritional analysis for optimal pet health.',
    features: [
      'Food ingredient database',
      'Allergy symptom tracking',
      'Nutritional analysis',
      'Diet recommendations',
      'Safe food alternatives',
    ],
    pageRoute: '/pet-care/nutrition',
  },
  {
    id: 48,
    title: 'Behavioural Health Guide',
    description: 'Expert guidance on animal behaviour, training, and mental welfare.',
    features: [
      'Behaviour problem library',
      'Training video tutorials',
      'Expert consultation booking',
      'Mental wellness assessments',
      'Progress tracking',
    ],
    pageRoute: '/pet-care/behaviour',
  },
];

export const PET_CATEGORIES = [
  { id: 'dogs', name: 'Dogs', icon: '🐕' },
  { id: 'cats', name: 'Cats', icon: '🐱' },
  { id: 'birds', name: 'Birds', icon: '🦜' },
  { id: 'rabbits', name: 'Rabbits', icon: '🐰' },
  { id: 'fish', name: 'Fish', icon: '🐠' },
  { id: 'reptiles', name: 'Reptiles', icon: '🦎' },
  { id: 'small-pets', name: 'Small Pets', icon: '🐹' },
  { id: 'other', name: 'Other', icon: '🐾' },
];

export interface RegisteredPet {
  id: string;
  name: string;
  species: string;
  breed?: string;
  age: number;
  weight: number;
  microchipId?: string;
  ownerId: string;
  registrationDate: string;
  lastVetVisit?: string;
  nextVaccination?: string;
  photo?: string;
  medicalConditions?: string[];
  allergies?: string[];
}
