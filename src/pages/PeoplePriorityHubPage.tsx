import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BookOpenCheck,
  ClipboardCheck,
  Languages,
  MapPinned,
  Pill,
  Search,
  ShieldCheck,
  UsersRound,
} from 'lucide-react';
import { MetadataRow, SurfaceCard } from '../components/ui/Primitives';

type PriorityAudience = 'Patients' | 'Caregivers' | 'Clinicians' | 'Communities';

interface PrioritySystem {
  id: number;
  title: string;
  problem: string;
  whyItMatters: string;
  audience: PriorityAudience[];
  solution: string;
  workflow: string[];
  route: string;
  action: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
}

const PRIORITY_SYSTEMS: PrioritySystem[] = [
  {
    id: 1,
    title: 'Emergency Communication Under Stress',
    problem: 'People cannot explain symptoms, pain, allergies, or urgent needs quickly when stressed.',
    whyItMatters: 'A delay or misunderstanding during an emergency can make a critical handover harder.',
    audience: ['Patients', 'Caregivers', 'Communities'],
    solution:
      'Use large, plain-language visual phrases for pain, breathing difficulty, allergies, medication, and the need for help.',
    workflow: [
      'Choose the urgent phrase',
      'Show pain or body location',
      'Add allergies or medication',
      'Hand the summary to a responder',
    ],
    route: '/communication/board',
    action: 'Open Emergency Communication',
    icon: AlertTriangle,
  },
  {
    id: 2,
    title: 'Medication Safety & Polypharmacy',
    problem: 'People taking several medicines can confuse dose, timing, purpose, or interactions.',
    whyItMatters: 'Medication mistakes can cause avoidable harm, especially for older adults and caregivers.',
    audience: ['Patients', 'Caregivers', 'Clinicians'],
    solution:
      'Build a clear medicine checklist with name, dose, timing, purpose, allergies, and pharmacist questions.',
    workflow: [
      'List every medicine',
      'Confirm dose and timing',
      'Record allergies and reactions',
      'Prepare pharmacist questions',
    ],
    route: '/communication/board',
    action: 'Open Medication Communication',
    icon: Pill,
  },
  {
    id: 3,
    title: 'Discharge & Follow-up Handover',
    problem: 'After discharge, patients and caregivers may forget warning signs, instructions, or follow-up dates.',
    whyItMatters: 'A clear handover supports safer recovery and prevents avoidable readmission or confusion.',
    audience: ['Patients', 'Caregivers', 'Clinicians'],
    solution:
      'Prepare a discharge companion for medicines, warning signs, appointments, care tasks, and urgent escalation.',
    workflow: [
      'Review discharge instructions',
      'Confirm medicines and warning signs',
      'Record follow-up dates',
      'Share the plan with a caregiver',
    ],
    route: '/care',
    action: 'Open Care Preparation',
    icon: ClipboardCheck,
  },
  {
    id: 4,
    title: 'Medical Report & Lab Literacy',
    problem: 'Patients receive reports containing unfamiliar terms, numbers, and uncertainty.',
    whyItMatters: 'Understanding the report helps people ask better questions and participate in care decisions.',
    audience: ['Patients', 'Caregivers', 'Clinicians'],
    solution:
      'Use educational explanations and a question-builder to prepare plain-language discussion with a clinician.',
    workflow: [
      'Identify unfamiliar terms',
      'Learn the general meaning',
      'Prepare questions about trends',
      'Review interpretation with a clinician',
    ],
    route: '/ai-assistant',
    action: 'Open Educational Tutor',
    icon: BookOpenCheck,
  },
  {
    id: 5,
    title: 'Long-Term Chronic Care Tracking',
    problem: 'Symptoms, tests, medicine changes, and appointments are difficult to track over time.',
    whyItMatters: 'A timeline makes gradual change visible and helps clinicians understand the full care story.',
    audience: ['Patients', 'Caregivers', 'Clinicians'],
    solution:
      'Create a private care timeline for symptoms, readings, medicines, tests, appointments, and clinician questions.',
    workflow: [
      'Choose important care indicators',
      'Record changes over time',
      'Connect tests and appointments',
      'Share the timeline with a clinician',
    ],
    route: '/science-care',
    action: 'Open Chronic Care Planning',
    icon: Activity,
  },
  {
    id: 6,
    title: 'Family & Caregiver Coordination',
    problem: 'Families struggle to divide responsibilities and keep care information consistent.',
    whyItMatters: 'Clear coordination reduces missed tasks, repeated explanations, and caregiver burden.',
    audience: ['Caregivers', 'Patients', 'Clinicians'],
    solution:
      'Maintain a shared local care summary with responsibilities, appointments, medicines, preferences, and emergency contacts.',
    workflow: [
      'Assign care responsibilities',
      'Create an appointment timeline',
      'Record medicine and emergency notes',
      'Review the plan together',
    ],
    route: '/profile',
    action: 'Open Care Profile',
    icon: UsersRound,
  },
  {
    id: 7,
    title: 'Rural Access, Transport & Referral',
    problem: 'People in remote communities struggle to identify the right service, transport, and referral path.',
    whyItMatters: 'A practical access plan can reduce delays and make limited resources easier to use.',
    audience: ['Communities', 'Patients', 'Caregivers'],
    solution:
      'Prepare a rural care plan with official contacts, symptoms, documents, transport, nearest service, and referral follow-up.',
    workflow: [
      'Prepare a concise care summary',
      'Identify the appropriate service',
      'Plan transport and documents',
      'Confirm referral and follow-up',
    ],
    route: '/care',
    action: 'Open Rural Care Resources',
    icon: MapPinned,
  },
  {
    id: 8,
    title: 'Language & Accessibility Barriers',
    problem: 'People with limited literacy, language, speech, motor, or cognitive access cannot communicate needs equally.',
    whyItMatters: 'Accessible communication protects dignity and helps people participate in their own care.',
    audience: ['Patients', 'Caregivers', 'Communities'],
    solution:
      'Use trilingual visual communication, large controls, simplified mode, keyboard access, and saved personal phrases.',
    workflow: [
      'Choose language and display needs',
      'Use visual or speech communication',
      'Save frequently used phrases',
      'Confirm understanding with the care team',
    ],
    route: '/communication',
    action: 'Open Accessible Communication',
    icon: Languages,
  },
];

const AUDIENCES: Array<'All' | PriorityAudience> = [
  'All',
  'Patients',
  'Caregivers',
  'Clinicians',
  'Communities',
];

export const PeoplePriorityHubPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [audience, setAudience] = useState<'All' | PriorityAudience>('All');

  const filteredSystems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return PRIORITY_SYSTEMS.filter((system) => {
      const matchesAudience = audience === 'All' || system.audience.includes(audience);
      const searchable = `${system.title} ${system.problem} ${system.solution}`.toLowerCase();
      return matchesAudience && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [audience, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="max-w-4xl space-y-4">
        <MetadataRow
          items={[
            'People-Centered Priorities',
            '8 High-Impact Problems',
            'Practical Daily Workflows',
          ]}
        />
        <h1 className="text-3xl sm:text-4xl font-bold text-balance" style={{ color: 'var(--text-primary)' }}>
          The Healthcare Problems That Matter Most in Daily Life
        </h1>
        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          These priorities focus on moments where people most need clarity, safety, access, and
          support: emergencies, medicines, discharge, reports, chronic care, caregivers, rural
          access, and communication barriers.
        </p>
      </div>

      <section className="rounded-xl border p-6 sm:p-8" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}>
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-6 h-6 shrink-0" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
          <div className="space-y-2">
            <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              Why these eight problems came first
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              They are common, visible in everyday care, and directly affected by communication,
              continuity, literacy, access, and caregiver support. They also have practical
              workflows that ApexBioma can support today without pretending to replace clinical care.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-5" aria-labelledby="priority-filter-heading">
        <div className="space-y-2">
          <h2 id="priority-filter-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Find a people-centered priority
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Filter by audience or search a daily healthcare problem.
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
              placeholder="Search a daily care problem..."
              aria-label="Search people-centered priorities"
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
            onChange={(event) => setAudience(event.target.value as 'All' | PriorityAudience)}
            aria-label="Filter priority by audience"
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

      <section className="space-y-5" aria-labelledby="priority-systems-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="priority-systems-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            8 People-Centered Systems
          </h2>
          <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Showing {filteredSystems.length} of {PRIORITY_SYSTEMS.length}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredSystems.map((system) => {
            const Icon = system.icon;
            return (
              <SurfaceCard key={system.id} className="flex flex-col gap-5">
                <div className="flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'var(--bg-subtle)' }}
                  >
                    <Icon className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-xs font-mono" style={{ color: 'var(--accent-primary)' }}>
                      PRIORITY {String(system.id).padStart(2, '0')}
                    </div>
                    <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {system.title}
                    </h3>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                    Problem
                  </div>
                  <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    {system.problem}
                  </p>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    Why it matters: {system.whyItMatters}
                  </p>
                </div>

                <div className="rounded-lg p-3" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                  <div className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                    ApexBioma solution
                  </div>
                  <p className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {system.solution}
                  </p>
                </div>

                <ol className="space-y-2">
                  {system.workflow.map((step, index) => (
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

                <div className="flex flex-wrap gap-2">
                  {system.audience.map((item) => (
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
                  to={system.route}
                  className="inline-flex items-center gap-2 text-sm font-semibold mt-auto"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  <span>{system.action}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </SurfaceCard>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border p-6 sm:p-8" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}>
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-6 h-6 shrink-0" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
          <div className="space-y-2">
            <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              Support, not clinical authority
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              These systems help people prepare, communicate, organize, and understand. They do not
              diagnose, prescribe, decide emergency care, or replace a licensed clinician.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
