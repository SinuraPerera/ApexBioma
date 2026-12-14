import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Bird,
  BookOpenCheck,
  Dna,
  FlaskConical,
  HeartHandshake,
  MapPinned,
  Network,
  Search,
  ShieldCheck,
  Siren,
  Sprout,
} from 'lucide-react';
import { MetadataRow, SurfaceCard } from '../components/ui/Primitives';

type OpportunityAudience =
  | 'Patients'
  | 'Farmers'
  | 'Veterinary teams'
  | 'Wildlife officers'
  | 'Laboratories'
  | 'Researchers'
  | 'Students'
  | 'Clinicians'
  | 'Communities'
  | 'Public health'
  | 'Government';

interface Opportunity {
  id: number;
  title: string;
  problem: string;
  audience: OpportunityAudience[];
  solution: string;
  system: string;
  workflow: string[];
  route: string;
  action: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
}

const OPPORTUNITIES: Opportunity[] = [
  {
    id: 1,
    title: 'Digital Animal Health Passport',
    problem: 'No unified animal medical history',
    audience: ['Veterinary teams', 'Farmers'],
    system: 'Animal Health Identity & History',
    solution:
      'Create a portable, locally stored animal-health profile with identity, vaccination, diagnosis, medication, laboratory, treatment, and follow-up history.',
    workflow: [
      'Register animal identity and owner',
      'Add vaccination and medical history',
      'Link laboratory and treatment records',
      'Prepare a portable handover summary',
    ],
    route: '/pet-care/health-records',
    action: 'Open Animal Health Records',
    icon: HeartHandshake,
  },
  {
    id: 2,
    title: 'AI-Assisted Crop Health Platform',
    problem: 'Difficulty identifying crop diseases',
    audience: ['Farmers', 'Researchers'],
    system: 'Crop Evidence & Diagnostic Preparation',
    solution:
      'Combine crop, location, weather, symptom, image, sample, and field-history records to prepare an evidence-rich agricultural review without claiming a final diagnosis.',
    workflow: [
      'Record crop, location and symptoms',
      'Attach field observations and images',
      'Compare disease and pest evidence',
      'Prepare an expert or extension review',
    ],
    route: '/plant-agriculture',
    action: 'Open Plant & Crop Systems',
    icon: Sprout,
  },
  {
    id: 3,
    title: 'Wildlife Health Network',
    problem: 'Fragmented wildlife disease reporting',
    audience: ['Wildlife officers', 'Public health'],
    system: 'Wildlife Incident & Surveillance Network',
    solution:
      'Standardize wildlife incident, specimen, location, observation, laboratory, and escalation fields for coordinated reporting across authorities.',
    workflow: [
      'Create a structured incident report',
      'Link observation and specimen evidence',
      'Assign responsible authorities',
      'Track investigation and follow-up',
    ],
    route: '/one-health',
    action: 'Open One Health Network',
    icon: Bird,
  },
  {
    id: 4,
    title: 'Smart Laboratory Management',
    problem: 'Sample tracking and inventory problems',
    audience: ['Laboratories', 'Researchers'],
    system: 'Laboratory Traceability & Inventory',
    solution:
      'Unify sample identity, chain-of-custody, storage, test status, equipment, reagents, expiry, and procurement in a traceable local workflow.',
    workflow: [
      'Create unique sample identities',
      'Track collection to testing',
      'Monitor equipment and consumables',
      'Flag expiry and missing hand-offs',
    ],
    route: '/laboratory-research',
    action: 'Open Smart Laboratory Systems',
    icon: FlaskConical,
  },
  {
    id: 5,
    title: 'Genetic Information Platform',
    problem: 'Difficulty interpreting genetic reports',
    audience: ['Patients', 'Clinicians'],
    system: 'Genetic Report Understanding & Counselling',
    solution:
      'Prepare plain-language genetic questions, uncertainty, family implications, consent, privacy, and counselling follow-up without interpreting a genome.',
    workflow: [
      'Identify the test and report terms',
      'Prepare uncertainty and family questions',
      'Review consent and privacy concerns',
      'Plan qualified counselling follow-up',
    ],
    route: '/genetics',
    action: 'Open Genetics Platform',
    icon: Dna,
  },
  {
    id: 6,
    title: 'Rural Healthcare Coordination',
    problem: 'Difficulty accessing healthcare services',
    audience: ['Communities', 'Patients'],
    system: 'Rural Care Access & Referral Planner',
    solution:
      'Combine official emergency contacts, care preparation, transport planning, referral information, and offline-first communication for underserved communities.',
    workflow: [
      'Prepare symptoms and care summary',
      'Identify the nearest appropriate service',
      'Plan transport and documents',
      'Confirm referral and follow-up',
    ],
    route: '/care',
    action: 'Open Rural Care Resources',
    icon: MapPinned,
  },
  {
    id: 7,
    title: 'One Health Surveillance System',
    problem: 'Human, animal and environmental health data silos',
    audience: ['Public health', 'Government', 'Veterinary teams'],
    system: 'Cross-Sector One Health Case Handover',
    solution:
      'Use shared case fields for human exposure, animal observations, environmental context, laboratory evidence, responsible authority, and action status.',
    workflow: [
      'Connect human, animal and environment evidence',
      'Assign inter-sector case ownership',
      'Record laboratory and field actions',
      'Document coordinated hand-over',
    ],
    route: '/one-health',
    action: 'Open One Health Coordination',
    icon: Network,
  },
  {
    id: 8,
    title: 'Personal Chronic Care Manager',
    problem: 'Poor long-term disease management',
    audience: ['Patients', 'Clinicians'],
    system: 'Long-Term Care Timeline & Profile',
    solution:
      'Create a private timeline for symptoms, medication, tests, appointments, lifestyle, progress, warning signs, and clinician questions.',
    workflow: [
      'Record condition and treatment history',
      'Track symptoms and routine checks',
      'Prepare medication and test summaries',
      'Review progress with a clinician',
    ],
    route: '/science-care',
    action: 'Open Chronic Care Planning',
    icon: Activity,
  },
  {
    id: 9,
    title: 'Biomedical Research Assistant',
    problem: 'Research data and literature management',
    audience: ['Researchers', 'Students'],
    system: 'Research Evidence & Data Navigator',
    solution:
      'Connect research questions, papers, datasets, methods, results, limitations, citations, and workflow versions in one evidence-focused workspace.',
    workflow: [
      'Define the research question',
      'Organize papers and datasets',
      'Link methods, results and limitations',
      'Prepare a reproducible evidence summary',
    ],
    route: '/bioinformatics',
    action: 'Open Bioinformatics Systems',
    icon: BookOpenCheck,
  },
  {
    id: 10,
    title: 'Veterinary Emergency Network',
    problem: 'Difficulty finding emergency veterinary care',
    audience: ['Farmers', 'Veterinary teams', 'Communities'],
    system: 'Emergency Veterinary Care Finder',
    solution:
      'Prepare urgent animal-care questions, location, species, symptoms, transport, and trusted clinic or authority contacts for faster emergency hand-off.',
    workflow: [
      'Identify species and urgent symptoms',
      'Record location and transport options',
      'Prepare emergency care questions',
      'Contact the appropriate veterinary service',
    ],
    route: '/pet-care/clinics',
    action: 'Open Veterinary Clinic Finder',
    icon: Siren,
  },
];

const AUDIENCES: Array<'All' | OpportunityAudience> = [
  'All',
  'Patients',
  'Farmers',
  'Veterinary teams',
  'Wildlife officers',
  'Laboratories',
  'Researchers',
  'Students',
  'Clinicians',
  'Communities',
  'Public health',
  'Government',
];

export const SriLankaOpportunitiesPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [audience, setAudience] = useState<'All' | OpportunityAudience>('All');

  const filteredOpportunities = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return OPPORTUNITIES.filter((item) => {
      const matchesAudience = audience === 'All' || item.audience.includes(audience);
      const searchable = `${item.title} ${item.problem} ${item.solution} ${item.system}`.toLowerCase();
      return matchesAudience && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [audience, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="max-w-4xl space-y-4">
        <MetadataRow
          items={[
            'Sri Lanka Opportunity Map',
            '10 Priority Platforms',
            'Local-First Health Technology',
          ]}
        />
        <h1 className="text-3xl sm:text-4xl font-bold text-balance" style={{ color: 'var(--text-primary)' }}>
          Sri Lanka Health, Biology &amp; Technology Opportunities
        </h1>
        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Ten practical platforms address fragmented records, workforce gaps, procurement delays,
          rural access, diagnostic needs, surveillance, chronic care, research, and emergency care.
        </p>
      </div>

      <section className="rounded-xl border p-6 sm:p-8" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}>
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-6 h-6 shrink-0" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
          <div className="space-y-2">
            <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              Sri Lanka policy and preparedness evidence
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Sri Lanka&apos;s 2026 National Health Policy identifies fragmented health-information
              systems, continued paper records, healthcare-professional shortages, medicine and
              diagnostic procurement delays, and high out-of-pocket expenditure. Out-of-pocket
              spending represented 54.8% of current health expenditure in 2023.
            </p>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              The World Bank has identified gaps in Sri Lanka&apos;s preparedness for diseases affecting
              humans and animals, including laboratory capacity, surveillance, and workforce availability.
              ApexBioma focuses on coordination, preparation, education, and local-first evidence.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-5" aria-labelledby="opportunity-filter-heading">
        <div className="space-y-2">
          <h2 id="opportunity-filter-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Find a Sri Lanka opportunity
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Filter by audience or search a healthcare, animal, crop, laboratory, genetics, or research problem.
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
              placeholder="Search an opportunity or problem..."
              aria-label="Search Sri Lanka opportunities"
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
            onChange={(event) => setAudience(event.target.value as 'All' | OpportunityAudience)}
            aria-label="Filter by opportunity audience"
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

      <section className="space-y-5" aria-labelledby="opportunity-systems-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="opportunity-systems-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            10 Priority Opportunity Systems
          </h2>
          <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Showing {filteredOpportunities.length} of {OPPORTUNITIES.length}
          </span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredOpportunities.map((item) => {
            const Icon = item.icon;
            return (
              <SurfaceCard key={item.id} className="flex flex-col gap-5">
                <div className="flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'var(--bg-subtle)' }}
                  >
                    <Icon className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-xs font-mono" style={{ color: 'var(--accent-primary)' }}>
                      OPPORTUNITY {String(item.id).padStart(2, '0')}
                    </div>
                    <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {item.title}
                    </h3>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                    Main problem
                  </div>
                  <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    {item.problem}
                  </p>
                </div>
                <div className="rounded-lg p-3" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                  <div className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                    {item.system}
                  </div>
                  <p className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {item.solution}
                  </p>
                </div>
                <ol className="space-y-2">
                  {item.workflow.map((step, index) => (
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
                  {item.audience.map((person) => (
                    <span
                      key={person}
                      className="rounded-full px-2.5 py-1 text-[11px]"
                      style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
                    >
                      {person}
                    </span>
                  ))}
                </div>
                <Link
                  to={item.route}
                  className="inline-flex items-center gap-2 text-sm font-semibold mt-auto"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  <span>{item.action}</span>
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
              Responsible implementation boundary
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              These platforms support coordination, education, preparation, and local-first evidence.
              They do not diagnose, prescribe, declare outbreaks, replace official health systems,
              or substitute for qualified clinical, veterinary, laboratory, or public-health authority.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
