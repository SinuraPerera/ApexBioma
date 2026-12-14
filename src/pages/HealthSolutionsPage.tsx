import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Accessibility,
  ArrowRight,
  Biohazard,
  Brain,
  CalendarCheck,
  ClipboardList,
  Clock3,
  Dna,
  FileSearch,
  HeartPulse,
  Hospital,
  HouseHeart,
  MessageCircleQuestion,
  Microscope,
  Pill,
  ScanSearch,
  Search,
  ShieldCheck,
  Stethoscope,
  Syringe,
  TestTube,
  Utensils,
  UserRoundSearch,
  UsersRound,
} from 'lucide-react';
import { MetadataRow, SurfaceCard } from '../components/ui/Primitives';

type Audience =
  | 'Patients'
  | 'Caregivers'
  | 'Doctors'
  | 'Specialists'
  | 'Clinicians'
  | 'Radiologists'
  | 'Oncologists'
  | 'Laboratories'
  | 'Healthcare facilities'
  | 'Communities'
  | 'Diabetic patients'
  | 'Elderly people'
  | 'Elderly patients'
  | 'Individuals'
  | 'Families'
  | 'Dietitians'
  | 'Remote communities'
  | 'Healthcare teams';

interface HealthSolution {
  id: number;
  problem: string;
  audience: Audience[];
  system: string;
  solution: string;
  workflow: string[];
  route: string;
  action: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
}

const SOLUTIONS: HealthSolution[] = [
  {
    id: 1,
    problem: 'Long waiting times for doctor consultations',
    audience: ['Patients', 'Caregivers'],
    system: 'Pre-Consultation Preparation',
    solution:
      'Prepare a concise symptom, medication, allergy, and question summary before the visit so the consultation starts with the most important information.',
    workflow: ['Record key symptoms', 'Prepare questions', 'Review the care checklist'],
    route: '/care',
    action: 'Open Care Preparation',
    icon: Clock3,
  },
  {
    id: 2,
    problem: 'Difficulty finding the right specialist',
    audience: ['Patients', 'Caregivers'],
    system: 'Specialist Navigation Guide',
    solution:
      'Use anatomy and biology education to understand the affected body system, then prepare an informed specialist discussion without claiming a diagnosis.',
    workflow: ['Explore the body system', 'Learn the relevant biology', 'Prepare specialist questions'],
    route: '/anatomy',
    action: 'Explore Body Systems',
    icon: UserRoundSearch,
  },
  {
    id: 3,
    problem: 'Poor coordination between hospitals, clinics and specialists',
    audience: ['Patients', 'Healthcare teams'],
    system: 'Care Continuity Profile',
    solution:
      'Keep a local, structured summary of medications, allergies, communication needs, and recent care questions for every provider to review.',
    workflow: ['Save communication needs', 'Prepare a care summary', 'Share it with the care team'],
    route: '/profile',
    action: 'Open Learner Profile',
    icon: UsersRound,
  },
  {
    id: 4,
    problem: 'Medical records are scattered across hospitals',
    audience: ['Patients', 'Healthcare teams'],
    system: 'Personal Record Organizer',
    solution:
      'Create a local checklist for report dates, test names, facility names, and follow-up actions so important documents are easier to locate.',
    workflow: ['List records by date', 'Track missing documents', 'Prepare a handover checklist'],
    route: '/profile',
    action: 'Build a Record Checklist',
    icon: FileSearch,
  },
  {
    id: 5,
    problem: 'Patients forget medication schedules and doses',
    audience: ['Patients', 'Caregivers'],
    system: 'Medication Reminder Planner',
    solution:
      'Use a written medication checklist and caregiver communication prompts to confirm dose, timing, and questions before taking medicine.',
    workflow: ['Write the medicine plan', 'Add caregiver prompts', 'Review dose instructions'],
    route: '/communication/board',
    action: 'Open Communication Board',
    icon: Pill,
  },
  {
    id: 6,
    problem: 'Difficulty understanding medical reports and laboratory results',
    audience: ['Patients', 'Caregivers'],
    system: 'Report & Laboratory Explainer',
    solution:
      'Use the educational tutor to understand common terms and prepare questions, while keeping interpretation by a qualified clinician.',
    workflow: ['Identify unfamiliar terms', 'Ask for plain-language learning', 'Prepare clinician questions'],
    route: '/ai-assistant',
    action: 'Open Educational Tutor',
    icon: MessageCircleQuestion,
  },
  {
    id: 7,
    problem: 'Appointments are missed due to poor reminders',
    audience: ['Patients', 'Healthcare teams'],
    system: 'Appointment Follow-up Planner',
    solution:
      'Keep an appointment preparation checklist with date, place, transport, documents, and follow-up questions in one local care plan.',
    workflow: ['Confirm appointment details', 'Prepare documents', 'Schedule follow-up review'],
    route: '/care',
    action: 'Open Appointment Checklist',
    icon: CalendarCheck,
  },
  {
    id: 8,
    problem: 'Patients struggle to understand prescriptions',
    audience: ['Patients', 'Caregivers'],
    system: 'Prescription Communication Support',
    solution:
      'Create trilingual communication prompts for medicine names, dose questions, side effects, allergies, and pharmacist clarification.',
    workflow: ['Prepare medicine questions', 'Use visual communication', 'Confirm instructions with a pharmacist'],
    route: '/communication/board',
    action: 'Prepare Prescription Questions',
    icon: ClipboardList,
  },
  {
    id: 9,
    problem: 'Affordable healthcare is hard to access in remote communities',
    audience: ['Remote communities', 'Patients'],
    system: 'Remote Care Access Guide',
    solution:
      'Combine offline-first educational tools, emergency contacts, and a simple care preparation plan for communities with limited access.',
    workflow: ['Check official care resources', 'Prepare a local care summary', 'Plan transport or remote follow-up'],
    route: '/care',
    action: 'Open Care & Emergency Resources',
    icon: Hospital,
  },
  {
    id: 10,
    problem: 'Difficulty obtaining a second medical opinion',
    audience: ['Patients', 'Caregivers'],
    system: 'Second-Opinion Evidence Organizer',
    solution:
      'Organize the diagnosis questions, test names, symptoms, and treatment options to discuss with another qualified clinician.',
    workflow: ['Collect the current care summary', 'Prepare focused questions', 'Compare qualified opinions'],
    route: '/science-care',
    action: 'Open Disease & Care Hub',
    icon: Stethoscope,
  },
  {
    id: 11,
    problem: 'Diagnostic tests are repeated because results are inaccessible',
    audience: ['Patients', 'Healthcare teams'],
    system: 'Test Result Reuse Tracker',
    solution:
      'Track test names, dates, facilities, and result locations to help avoid unnecessary duplication when records can be shared.',
    workflow: ['Record test details', 'Find the result source', 'Ask whether reuse is appropriate'],
    route: '/profile',
    action: 'Open Record Profile',
    icon: FileSearch,
  },
  {
    id: 12,
    problem: 'Poor communication after discharge',
    audience: ['Patients', 'Healthcare teams', 'Caregivers'],
    system: 'Discharge Communication Companion',
    solution:
      'Prepare discharge questions, medication instructions, warning signs, follow-up dates, and caregiver support in one accessible place.',
    workflow: ['Review discharge instructions', 'Confirm warning signs', 'Plan follow-up communication'],
    route: '/communication/board',
    action: 'Open Discharge Support',
    icon: HeartPulse,
  },
  {
    id: 13,
    problem: 'Diseases are detected only after reaching advanced stages',
    audience: ['Patients', 'Doctors'],
    system: 'Early Warning & Screening Companion',
    solution:
      'Create a structured early-warning profile that connects persistent symptoms, family history, risk factors, routine screening dates, and questions for a clinician. The system helps people prepare earlier conversations, not predict or diagnose disease.',
    workflow: [
      'Record persistent symptoms and risk factors',
      'Review recommended screening questions',
      'Prepare an earlier clinician discussion',
      'Track follow-up and referral actions',
    ],
    route: '/science-care',
    action: 'Open Disease Learning Path',
    icon: Activity,
  },
  {
    id: 14,
    problem: 'Limited access to affordable diagnostic testing',
    audience: ['Patients'],
    system: 'Affordable Testing Navigator',
    solution:
      'Organize test questions, symptoms, previous reports, and facility options so patients can discuss the minimum necessary testing, public programs, and appropriate alternatives with a qualified clinician.',
    workflow: [
      'List the test and reason',
      'Gather previous reports',
      'Prepare cost and access questions',
      'Confirm the clinically appropriate option',
    ],
    route: '/care',
    action: 'Open Care Access Guide',
    icon: TestTube,
  },
  {
    id: 15,
    problem: 'Difficulty identifying rare diseases',
    audience: ['Patients', 'Specialists'],
    system: 'Rare Disease Information Organizer',
    solution:
      'Build a timeline of symptoms, family history, organ-system findings, prior tests, and specialist opinions to support a more complete rare-disease discussion.',
    workflow: [
      'Create a symptom timeline',
      'Add family and prior-test history',
      'Compare relevant educational pathways',
      'Prepare specialist questions',
    ],
    route: '/biology',
    action: 'Explore Disease Biology',
    icon: Dna,
  },
  {
    id: 16,
    problem: 'Diagnostic errors caused by incomplete patient information',
    audience: ['Doctors'],
    system: 'Complete Information Hand-off',
    solution:
      'Provide a local patient-preparation profile for symptoms, medication, allergies, past diagnoses, recent tests, and communication needs, helping clinicians receive a more complete hand-off.',
    workflow: [
      'Summarize the presenting concern',
      'List medication and allergy history',
      'Attach test and care chronology',
      'Confirm missing information',
    ],
    route: '/profile',
    action: 'Open Care Profile',
    icon: ClipboardList,
  },
  {
    id: 17,
    problem: 'Slow laboratory test turnaround times',
    audience: ['Patients', 'Laboratories'],
    system: 'Laboratory Status & Follow-up Planner',
    solution:
      'Track test type, collection date, facility, expected result date, and follow-up channel so patients and laboratories can communicate about pending or delayed results clearly.',
    workflow: [
      'Record test and collection details',
      'Set expected result date',
      'Prepare follow-up questions',
      'Review the result with a clinician',
    ],
    route: '/care',
    action: 'Open Follow-up Planning',
    icon: Clock3,
  },
  {
    id: 18,
    problem: 'Shortage of diagnostic facilities in rural areas',
    audience: ['Remote communities', 'Healthcare facilities'],
    system: 'Rural Diagnostic Access Network',
    solution:
      'Create a low-bandwidth care pathway for education, emergency contacts, referral preparation, transport planning, and identification of the nearest appropriate diagnostic facility.',
    workflow: [
      'Check official care resources',
      'Prepare a referral summary',
      'Plan transport and documents',
      'Confirm the nearest available facility',
    ],
    route: '/care',
    action: 'Open Rural Care Resources',
    icon: Hospital,
  },
  {
    id: 19,
    problem: 'Difficulty interpreting complex blood test results',
    audience: ['Patients', 'Clinicians'],
    system: 'Blood Test Learning & Question Builder',
    solution:
      'Break unfamiliar blood-test terms into educational definitions and create a clinician-ready question list. Results are never interpreted as a diagnosis by the app.',
    workflow: [
      'Identify test names and units',
      'Learn common terminology',
      'Prepare questions about trends',
      'Review interpretation with a clinician',
    ],
    route: '/ai-assistant',
    action: 'Open Laboratory Tutor',
    icon: Microscope,
  },
  {
    id: 20,
    problem: 'Early cancer detection remains challenging',
    audience: ['Patients', 'Oncologists'],
    system: 'Cancer Risk & Screening Conversation',
    solution:
      'Organize symptom duration, family history, risk factors, screening history, and clinician questions to support earlier, evidence-based screening conversations.',
    workflow: [
      'Document symptoms and duration',
      'Record family and risk history',
      'Review screening questions',
      'Prepare an oncology discussion',
    ],
    route: '/science-care',
    action: 'Open Disease Prevention Path',
    icon: ScanSearch,
  },
  {
    id: 21,
    problem: 'Lack of accessible tools for monitoring disease progression',
    audience: ['Patients', 'Clinicians'],
    system: 'Disease Progression Monitor',
    solution:
      'Use a local, easy-to-read timeline for symptoms, medication changes, appointments, test dates, and care notes to make disease progression easier to discuss.',
    workflow: [
      'Choose measurable care indicators',
      'Record changes over time',
      'Compare dates and test events',
      'Share the timeline with a clinician',
    ],
    route: '/science-care',
    action: 'Open Progression Planning',
    icon: Activity,
  },
  {
    id: 22,
    problem: 'Difficulties differentiating diseases with similar symptoms',
    audience: ['Doctors'],
    system: 'Differential Diagnosis Learning Map',
    solution:
      'Explore disease mechanisms, symptom patterns, organ-system pathways, and key diagnostic questions to support structured educational comparison—not final diagnosis.',
    workflow: [
      'Compare overlapping symptoms',
      'Review affected body systems',
      'Identify distinguishing questions',
      'Confirm findings with clinical evidence',
    ],
    route: '/ai-assistant',
    action: 'Open Differential Learning',
    icon: Search,
  },
  {
    id: 23,
    problem: 'Inconsistent interpretation of medical images',
    audience: ['Radiologists', 'Patients'],
    system: 'Medical Image Communication Bridge',
    solution:
      'Use anatomy visualization and structured image-report questions to improve understanding of imaging regions, terminology, and the need for expert review.',
    workflow: [
      'Identify the anatomical region',
      'Learn relevant imaging terminology',
      'Prepare report questions',
      'Seek qualified radiology review',
    ],
    route: '/anatomy',
    action: 'Open Anatomy Explorer',
    icon: ScanSearch,
  },
  {
    id: 24,
    problem: 'Limited availability of rapid, reliable infectious disease tests',
    audience: ['Communities', 'Healthcare facilities'],
    system: 'Rapid Infectious Disease Readiness',
    solution:
      'Support community education, symptom communication, infection-control prompts, test-result questions, and escalation pathways while respecting laboratory and public-health authority.',
    workflow: [
      'Learn infection-control basics',
      'Prepare symptoms and exposure history',
      'Ask about test reliability and timing',
      'Follow official escalation guidance',
    ],
    route: '/science-care',
    action: 'Open Infectious Disease Education',
    icon: Biohazard,
  },
  {
    id: 25,
    problem: 'Diabetes patients struggle with continuous glucose monitoring and lifestyle records',
    audience: ['Diabetic patients', 'Caregivers'],
    system: 'Diabetes Daily Control Studio',
    solution:
      'Create a local diabetes-care timeline for glucose readings, meals, activity, medication, symptoms, and clinician questions. It supports pattern awareness and preparation without interpreting readings as a diagnosis.',
    workflow: [
      'Record glucose trends and meal timing',
      'Track activity and medication adherence',
      'Note symptoms and unusual changes',
      'Prepare a clinician review',
    ],
    route: '/science-care',
    action: 'Open Diabetes Care Path',
    icon: Activity,
  },
  {
    id: 26,
    problem: 'Hypertension patients fail to monitor blood pressure regularly',
    audience: ['Patients', 'Caregivers'],
    system: 'Blood Pressure Routine Builder',
    solution:
      'Build a consistent blood-pressure routine with measurement timing, posture reminders, medication notes, and a clear follow-up summary for a qualified clinician.',
    workflow: [
      'Choose a consistent measurement routine',
      'Record readings and conditions',
      'Track medication and symptoms',
      'Review trends with a clinician',
    ],
    route: '/science-care',
    action: 'Open Blood Pressure Planning',
    icon: HeartPulse,
  },
  {
    id: 27,
    problem: 'Difficulty predicting and preventing chronic disease complications',
    audience: ['Patients', 'Doctors'],
    system: 'Chronic Complication Prevention Map',
    solution:
      'Connect risk factors, symptoms, routine checks, medication, lifestyle actions, and specialist follow-up in one educational prevention pathway.',
    workflow: [
      'Identify personal risk factors',
      'Review preventive screening questions',
      'Track symptoms and routine checks',
      'Prepare a clinician prevention plan',
    ],
    route: '/science-care',
    action: 'Open Prevention Learning',
    icon: ShieldCheck,
  },
  {
    id: 28,
    problem: 'Elderly people living alone have limited emergency assistance',
    audience: ['Elderly people', 'Caregivers'],
    system: 'Living-Alone Safety Companion',
    solution:
      'Prepare emergency phrases, trusted contacts, medication information, communication preferences, and a simple check-in plan for older adults living alone.',
    workflow: [
      'Save emergency and trusted contacts',
      'Prepare plain-language emergency phrases',
      'Record essential medication details',
      'Arrange a regular check-in plan',
    ],
    route: '/communication/board',
    action: 'Open Emergency Communication',
    icon: HouseHeart,
  },
  {
    id: 29,
    problem: 'Families struggle to coordinate elderly care',
    audience: ['Families', 'Caregivers'],
    system: 'Family Elder-Care Coordinator',
    solution:
      'Organize appointments, medication questions, caregiver responsibilities, communication preferences, and emergency instructions for a shared family care plan.',
    workflow: [
      'Assign care responsibilities',
      'Create an appointment timeline',
      'Prepare medication and emergency notes',
      'Review the plan together',
    ],
    route: '/profile',
    action: 'Open Family Care Profile',
    icon: UsersRound,
  },
  {
    id: 30,
    problem: 'Poor medication management among people taking multiple medicines',
    audience: ['Elderly patients', 'Caregivers'],
    system: 'Polypharmacy Safety Planner',
    solution:
      'Create a clear medicine, dose, timing, allergy, and pharmacist-question checklist to reduce confusion around multiple medicines.',
    workflow: [
      'List every medicine and dose',
      'Check timing and allergy information',
      'Prepare pharmacist questions',
      'Review changes with a clinician',
    ],
    route: '/communication/board',
    action: 'Open Medication Communication',
    icon: Syringe,
  },
  {
    id: 31,
    problem: 'Limited access to affordable mental health services',
    audience: ['Individuals', 'Families'],
    system: 'Mental Health Access Navigator',
    solution:
      'Prepare a private symptom and support-summary, identify safe support options, and use educational resources to discuss affordable care pathways with trusted professionals.',
    workflow: [
      'Describe current support needs',
      'Prepare questions for a professional',
      'Identify trusted local support options',
      'Plan a safe follow-up',
    ],
    route: '/care',
    action: 'Open Mental Health Support Guide',
    icon: Brain,
  },
  {
    id: 32,
    problem: 'People are reluctant to seek mental health support due to social stigma',
    audience: ['Individuals', 'Families'],
    system: 'Private Mental Wellness Conversation',
    solution:
      'Use private, plain-language communication prompts to help people express stress, mood changes, sleep concerns, and support needs without pressure.',
    workflow: [
      'Choose private communication prompts',
      'Describe what feels difficult',
      'Identify a trusted support person',
      'Prepare for a professional conversation',
    ],
    route: '/communication/board',
    action: 'Open Private Communication',
    icon: MessageCircleQuestion,
  },
  {
    id: 33,
    problem: 'Difficulty identifying early signs of cognitive decline',
    audience: ['Elderly people', 'Families', 'Caregivers'],
    system: 'Cognitive Change Observation Log',
    solution:
      'Track changes in memory, attention, language, daily tasks, and behavior over time so families can prepare clearer observations for a clinician.',
    workflow: [
      'Record changes with dates',
      'Note impact on daily tasks',
      'Avoid labeling or diagnosing',
      'Prepare a clinician discussion',
    ],
    route: '/profile',
    action: 'Open Cognitive Observation Profile',
    icon: Brain,
  },
  {
    id: 34,
    problem: 'Lack of continuous monitoring for patients recovering from strokes',
    audience: ['Patients', 'Caregivers', 'Clinicians'],
    system: 'Stroke Recovery Progress Tracker',
    solution:
      'Maintain a structured recovery timeline for mobility, speech, swallowing questions, medication, rehabilitation exercises, and warning signs.',
    workflow: [
      'Record recovery milestones',
      'Track therapy and medication notes',
      'Monitor warning signs',
      'Prepare rehabilitation follow-up',
    ],
    route: '/science-care',
    action: 'Open Stroke Recovery Planning',
    icon: Accessibility,
  },
  {
    id: 35,
    problem: 'Patients with multiple chronic conditions receive fragmented care',
    audience: ['Patients', 'Clinicians', 'Caregivers'],
    system: 'Multimorbidity Care Orchestrator',
    solution:
      'Bring conditions, medication, appointments, test dates, specialist notes, and priorities into one local care overview to reduce fragmented hand-offs.',
    workflow: [
      'Create a condition and medicine overview',
      'Combine appointments and test dates',
      'Identify conflicting instructions',
      'Prepare a unified clinician review',
    ],
    route: '/profile',
    action: 'Open Integrated Care Profile',
    icon: UsersRound,
  },
  {
    id: 36,
    problem: 'Lack of personalised nutrition and health management',
    audience: ['Individuals', 'Dietitians'],
    system: 'Personalised Nutrition Planning',
    solution:
      'Use educational nutrition pathways to organize goals, allergies, dietary preferences, activity, and questions for a qualified dietitian or clinician.',
    workflow: [
      'Record food preferences and allergies',
      'Define realistic health goals',
      'Prepare dietitian questions',
      'Review a personalized plan safely',
    ],
    route: '/biology',
    action: 'Open Nutrition & Biology Learning',
    icon: Utensils,
  },
];

const AUDIENCES: Array<'All' | Audience> = [
  'All',
  'Patients',
  'Caregivers',
  'Doctors',
  'Specialists',
  'Clinicians',
  'Radiologists',
  'Oncologists',
  'Laboratories',
  'Healthcare facilities',
  'Communities',
  'Diabetic patients',
  'Elderly people',
  'Elderly patients',
  'Individuals',
  'Families',
  'Dietitians',
  'Healthcare teams',
  'Remote communities',
];

export const HealthSolutionsPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [audience, setAudience] = useState<'All' | Audience>('All');

  const filteredSolutions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return SOLUTIONS.filter((solution) => {
      const matchesAudience = audience === 'All' || solution.audience.includes(audience);
      const searchable = `${solution.problem} ${solution.system} ${solution.solution}`.toLowerCase();
      return matchesAudience && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [audience, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="max-w-4xl space-y-4">
        <MetadataRow
          items={[
            '36 Healthcare Challenges',
            '36 Connected Solution Systems',
            'Local-First Care Planning',
          ]}
        />
        <h1 className="text-3xl sm:text-4xl font-bold text-balance" style={{ color: 'var(--text-primary)' }}>
          Healthcare Challenges, Connected Solutions
        </h1>
        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          ApexBioma turns common healthcare barriers into practical preparation, communication,
          education, and follow-up workflows. These tools support care conversations; they do not
          diagnose or replace a licensed clinician.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          ['36', 'Challenge-to-solution systems'],
          [String(AUDIENCES.length - 1), 'Audience groups'],
          ['5', 'Care stages'],
          ['Local', 'Private browser planning'],
        ].map(([value, label]) => (
          <SurfaceCard key={label} className="text-center space-y-1">
            <div className="text-2xl font-bold" style={{ color: 'var(--accent-primary)' }}>{value}</div>
            <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>{label}</div>
          </SurfaceCard>
        ))}
      </div>

      <section className="space-y-5" aria-labelledby="disease-management-heading">
        <div className="space-y-2">
          <h2 id="disease-management-heading" className="text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Disease Management Centers
          </h2>
          <p className="text-sm sm:text-base" style={{ color: 'var(--text-secondary)' }}>
            Dedicated pathways for long-term conditions, cancer screening, cardiovascular care,
            stroke recovery, mental and cognitive wellbeing, and personalized nutrition.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              title: 'Diabetes Management',
              text: 'Glucose, meals, activity, medication, and clinician-review planning.',
              target: '#solution-25',
              icon: Activity,
            },
            {
              title: 'Cancer Screening',
              text: 'Risk, symptoms, family history, and evidence-based screening conversations.',
              target: '#solution-20',
              icon: ScanSearch,
            },
            {
              title: 'Cardiovascular Care',
              text: 'Blood-pressure routines, risk factors, symptoms, and follow-up planning.',
              target: '#solution-26',
              icon: HeartPulse,
            },
            {
              title: 'Stroke Recovery',
              text: 'Mobility, speech, medication, therapy milestones, and warning signs.',
              target: '#solution-34',
              icon: Accessibility,
            },
            {
              title: 'Mental & Cognitive Health',
              text: 'Private support, stigma-safe communication, and cognitive change observation.',
              target: '#solution-31',
              icon: Brain,
            },
            {
              title: 'Personalized Nutrition',
              text: 'Preferences, allergies, goals, activity, and dietitian questions.',
              target: '#solution-36',
              icon: Utensils,
            },
          ].map((center) => {
            const Icon = center.icon;
            return (
              <a
                key={center.title}
                href={center.target}
                className="rounded-xl border p-5 space-y-3 transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}
              >
                <Icon className="w-6 h-6" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
                <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {center.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {center.text}
                </p>
                <span className="inline-flex items-center gap-1 text-sm font-semibold" style={{ color: 'var(--accent-primary)' }}>
                  Open system <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </a>
            );
          })}
        </div>
      </section>

      <section className="space-y-5" aria-labelledby="solution-filters-heading">
        <div className="space-y-2">
          <h2 id="solution-filters-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Find the right care system
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Filter by the people affected or search for a healthcare challenge.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--text-muted)' }}
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search a problem or care need..."
              aria-label="Search healthcare solutions"
              className="w-full min-h-[44px] rounded-lg border pl-10 pr-3 text-sm"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-default)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
          <select
            value={audience}
            onChange={(event) => setAudience(event.target.value as 'All' | Audience)}
            aria-label="Filter by audience"
            className="min-h-[44px] rounded-lg border px-3 text-sm"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-default)',
              color: 'var(--text-primary)',
            }}
          >
            {AUDIENCES.map((item) => (
              <option key={item} value={item}>{item === 'All' ? 'All audiences' : item}</option>
            ))}
          </select>
        </div>
      </section>

      <section className="space-y-5" aria-labelledby="solutions-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="solutions-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            36 Connected Solution Systems
          </h2>
          <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Showing {filteredSolutions.length} of {SOLUTIONS.length}
          </span>
        </div>

        {filteredSolutions.length === 0 ? (
          <SurfaceCard className="text-center space-y-2">
            <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              No matching care system
            </h3>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Clear the search or choose another audience.
            </p>
          </SurfaceCard>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredSolutions.map((solution) => {
              const Icon = solution.icon;
              return (
                <React.Fragment key={solution.id}>
                  {solution.id === 13 && (
                    <div className="lg:col-span-2 rounded-xl border p-5 sm:p-6" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}>
                      <div className="flex items-start gap-3">
                        <Microscope className="w-6 h-6 shrink-0" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
                        <div className="space-y-1">
                          <h3 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                            Early Detection &amp; Diagnostics
                          </h3>
                          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            Broad systems for earlier warning, affordable testing, rare-disease preparation,
                            complete information hand-offs, laboratory follow-up, rural access, blood-test
                            learning, cancer screening, progression monitoring, differential learning,
                            imaging communication, and infectious-disease readiness.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                  {solution.id === 25 && (
                    <div className="lg:col-span-2 rounded-xl border p-5 sm:p-6" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}>
                      <div className="flex items-start gap-3">
                        <HeartPulse className="w-6 h-6 shrink-0" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
                        <div className="space-y-1">
                          <h3 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                            Chronic Disease &amp; Daily Health Management
                          </h3>
                          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            Diabetes, blood-pressure routines, complication prevention, elder safety,
                            family coordination, medication safety, mental wellbeing, cognitive
                            observation, stroke recovery, multimorbidity, and personalized nutrition.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                  <SurfaceCard id={`solution-${solution.id}`} className="flex flex-col gap-5 scroll-mt-24">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: 'var(--bg-subtle)' }}
                      >
                        <Icon className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
                      </div>
                      <div>
                        <div className="text-xs font-mono" style={{ color: 'var(--accent-primary)' }}>
                          SYSTEM {String(solution.id).padStart(2, '0')}
                        </div>
                        <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                          {solution.system}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                      Challenge
                    </div>
                    <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                      {solution.problem}
                    </p>
                  </div>

                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {solution.solution}
                  </p>

                  <div className="space-y-2">
                    <div className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                      How the system helps
                    </div>
                    <ol className="space-y-2">
                      {solution.workflow.map((step, index) => (
                        <li key={step} className="flex items-start gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                          <span
                            className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold"
                            style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--accent-primary)' }}
                          >
                            {index + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {solution.audience.map((item) => (
                      <span
                        key={item}
                        className="rounded-full px-2.5 py-1 text-[11px]"
                        style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
                      >
                        {item}
                      </span>
                    ))}
                  </div>

                  <Link
                    to={solution.route}
                    className="inline-flex items-center gap-2 text-sm font-semibold mt-auto"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    <span>{solution.action}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  </SurfaceCard>
                </React.Fragment>
              );
            })}
          </div>
        )}
      </section>

      <section className="rounded-xl border p-6 sm:p-8" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}>
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-6 h-6 shrink-0" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
          <div className="space-y-2">
            <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              Responsible care boundary
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              ApexBioma organizes information, communication, education, and preparation. It does not
              diagnose, prescribe, book clinical appointments, replace hospital records, or decide
              emergency care. For urgent needs in Sri Lanka, call 1990 (Suwa Seriya).
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
