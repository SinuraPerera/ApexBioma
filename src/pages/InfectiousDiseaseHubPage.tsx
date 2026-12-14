import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Biohazard,
  Bug,
  MapPinned,
  Network,
  Radar,
  Search,
  ShieldAlert,
  ShieldCheck,
  Syringe,
  TestTube,
  UsersRound,
} from 'lucide-react';
import { MetadataRow, SurfaceCard } from '../components/ui/Primitives';

type InfectiousAudience =
  | 'Public health authorities'
  | 'Epidemiologists'
  | 'Doctors'
  | 'Researchers'
  | 'Patients'
  | 'Healthcare systems'
  | 'Veterinary authorities'
  | 'Communities'
  | 'Hospitals'
  | 'Health authorities'
  | 'Consumers'
  | 'Food regulators';

interface InfectiousSystem {
  id: number;
  problem: string;
  audience: InfectiousAudience[];
  system: string;
  solution: string;
  workflow: string[];
  route: string;
  action: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
}

const INFECTIOUS_SYSTEMS: InfectiousSystem[] = [
  {
    id: 101,
    problem: 'Disease outbreaks are detected after infections have already spread',
    audience: ['Public health authorities'],
    system: 'Early Outbreak Signal Dashboard',
    solution:
      'Standardize symptom, location, date, test, and cluster reporting so unusual patterns can be reviewed earlier by authorized public-health teams.',
    workflow: [
      'Record cases using common fields',
      'Flag unusual clusters and timing',
      'Validate with laboratory evidence',
      'Escalate to public-health review',
    ],
    route: '/one-health',
    action: 'Open One Health Surveillance',
    icon: Radar,
  },
  {
    id: 102,
    problem: 'The spread of infectious diseases is difficult to predict',
    audience: ['Epidemiologists'],
    system: 'Transmission Pattern & Scenario Planner',
    solution:
      'Organize location, movement, contact, season, population, laboratory, and control-measure evidence for transparent epidemiological scenario review.',
    workflow: [
      'Define the population and location',
      'Connect cases and exposure pathways',
      'Compare control scenarios',
      'Review uncertainty with epidemiologists',
    ],
    route: '/science-care',
    action: 'Open Disease Learning Path',
    icon: Network,
  },
  {
    id: 103,
    problem: 'Local antimicrobial resistance patterns are insufficient',
    audience: ['Doctors', 'Researchers'],
    system: 'AMR Local Pattern Registry',
    solution:
      'Create a local, de-identified resistance-pattern registry linking organism, antibiotic, susceptibility, specimen, date, facility, and reporting quality.',
    workflow: [
      'Standardize organism and antibiotic fields',
      'Link specimen and facility evidence',
      'Track resistance trends over time',
      'Prepare local stewardship review',
    ],
    route: '/laboratory-research',
    action: 'Open Laboratory Research Systems',
    icon: TestTube,
  },
  {
    id: 104,
    problem: 'Antibiotics are used unnecessarily or incorrectly',
    audience: ['Patients', 'Healthcare systems'],
    system: 'Antibiotic Stewardship Conversation',
    solution:
      'Prepare patients and clinicians with culture, diagnosis, allergy, dose, duration, adherence, and follow-up questions to support appropriate antibiotic use.',
    workflow: [
      'Confirm the reason for treatment',
      'Review allergy and prior antibiotic history',
      'Prepare dose and duration questions',
      'Plan follow-up and reassessment',
    ],
    route: '/communication/board',
    action: 'Open Prescription Communication',
    icon: Syringe,
  },
  {
    id: 105,
    problem: 'The origin of infectious disease outbreaks is difficult to trace',
    audience: ['Epidemiologists'],
    system: 'Outbreak Source & Exposure Timeline',
    solution:
      'Build a transparent timeline of exposure, location, travel, food, animal, environmental, and laboratory evidence to support source investigation.',
    workflow: [
      'Create a case exposure timeline',
      'Connect shared locations and sources',
      'Link laboratory and environmental evidence',
      'Document investigation uncertainty',
    ],
    route: '/one-health',
    action: 'Open One Health Coordination',
    icon: MapPinned,
  },
  {
    id: 106,
    problem: 'Human and animal disease surveillance are poorly coordinated',
    audience: ['Public health authorities', 'Veterinary authorities'],
    system: 'Human–Animal Surveillance Bridge',
    solution:
      'Use one cross-sector case hand-off for human symptoms, animal observations, exposure, specimen, laboratory, and public-health actions.',
    workflow: [
      'Connect human and animal observations',
      'Record shared exposure evidence',
      'Assign veterinary and public-health actions',
      'Document coordinated follow-up',
    ],
    route: '/one-health',
    action: 'Open Cross-Sector One Health',
    icon: Network,
  },
  {
    id: 107,
    problem: 'Geographical dengue outbreak risk is difficult to identify',
    audience: ['Public health authorities'],
    system: 'Dengue Risk Map & Alert Planner',
    solution:
      'Organize location, season, mosquito-control, case, rainfall, population, and response evidence to prepare transparent high-risk area review.',
    workflow: [
      'Map cases and seasonal conditions',
      'Connect mosquito-control evidence',
      'Flag high-risk locations',
      'Prepare community response actions',
    ],
    route: '/one-health',
    action: 'Open Geographical Risk Planning',
    icon: MapPinned,
  },
  {
    id: 108,
    problem: 'Infectious disease reporting is fragmented between medical institutions',
    audience: ['Hospitals', 'Health authorities'],
    system: 'Inter-Hospital Outbreak Reporting',
    solution:
      'Standardize report fields, urgency, laboratory confirmation, facility, case status, and follow-up so institutions can hand off outbreak information consistently.',
    workflow: [
      'Use common report fields',
      'Confirm laboratory and facility status',
      'Assign follow-up responsibility',
      'Share with authorized health authorities',
    ],
    route: '/health-solutions',
    action: 'Open Care Coordination Systems',
    icon: UsersRound,
  },
  {
    id: 109,
    problem: 'Foodborne contamination is difficult to trace to its source',
    audience: ['Consumers', 'Food regulators'],
    system: 'Foodborne Contamination Trace',
    solution:
      'Create a structured trace for product, batch, supplier, location, time, symptoms, sample, laboratory, and recall or regulator hand-off.',
    workflow: [
      'Record product and batch details',
      'Connect symptoms and exposure timing',
      'Link laboratory and supplier evidence',
      'Prepare regulator or recall follow-up',
    ],
    route: '/plant-agriculture',
    action: 'Open Agricultural Traceability',
    icon: Bug,
  },
  {
    id: 110,
    problem: 'Disease outbreaks are communicated too slowly to vulnerable communities',
    audience: ['Communities', 'Public health authorities'],
    system: 'Vulnerable Community Alert Planner',
    solution:
      'Prepare plain-language, trilingual alert templates for symptoms, prevention, testing, official contacts, and urgent escalation with accessible community channels.',
    workflow: [
      'Confirm official public-health facts',
      'Prepare plain-language alert content',
      'Choose accessible community channels',
      'Track acknowledgment and follow-up',
    ],
    route: '/communication',
    action: 'Open Accessible Communication',
    icon: ShieldAlert,
  },
];

const AUDIENCES: Array<'All' | InfectiousAudience> = [
  'All',
  'Public health authorities',
  'Epidemiologists',
  'Doctors',
  'Researchers',
  'Patients',
  'Healthcare systems',
  'Veterinary authorities',
  'Communities',
  'Hospitals',
  'Health authorities',
  'Consumers',
  'Food regulators',
];

export const InfectiousDiseaseHubPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [audience, setAudience] = useState<'All' | InfectiousAudience>('All');

  const filteredSystems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return INFECTIOUS_SYSTEMS.filter((system) => {
      const matchesAudience = audience === 'All' || system.audience.includes(audience);
      const searchable = `${system.problem} ${system.system} ${system.solution}`.toLowerCase();
      return matchesAudience && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [audience, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="max-w-4xl space-y-4">
        <MetadataRow
          items={[
            'Infectious Diseases',
            'Epidemiology',
            'Public Health',
            'AMR & STD Focus',
          ]}
        />
        <h1 className="text-3xl sm:text-4xl font-bold text-balance" style={{ color: 'var(--text-primary)' }}>
          Infectious Diseases, Epidemiology &amp; Public Health
        </h1>
        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Coordinate outbreak awareness, antimicrobial resistance, sexually transmitted infection
          education, dengue risk, source tracing, hospital reporting, foodborne investigation, and
          accessible public-health communication.
        </p>
      </div>

      <section className="rounded-xl border p-6 sm:p-8" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}>
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-6 h-6 shrink-0" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
          <div className="space-y-2">
            <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              WHO surveillance evidence
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              WHO&apos;s 2025 antimicrobial-resistance surveillance report analysed more than 23 million
              laboratory-confirmed infections from 104 reporting countries. Its 2026 update highlights
              continuing gaps in diagnostic testing and surveillance.
            </p>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              These gaps make locally relevant AMR monitoring, diagnostic readiness, and cross-sector
              reporting especially important. ApexBioma supports preparation and education; it does
              not declare an outbreak or prescribe antibiotics.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-5" aria-labelledby="std-amr-heading">
        <div className="space-y-2">
          <h2 id="std-amr-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            AMR &amp; STD Priority Centers
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            High-priority pathways for antimicrobial resistance, sexually transmitted infection
            education, privacy-safe communication, testing questions, and follow-up.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            ['AMR Pattern Monitoring', 'Local resistance trends, organism, antibiotic, specimen and facility evidence.', '#system-103'],
            ['Antibiotic Stewardship', 'Reason, allergy, dose, duration, adherence and reassessment questions.', '#system-104'],
            ['STD Education & Privacy', 'Plain-language testing, consent, partner communication and confidential support.', '/communication/board'],
            ['Testing & Follow-up', 'Test timing, result questions, treatment review and safe follow-up planning.', '/care'],
          ].map(([title, text, target]) => (
            <Link
              key={title}
              to={target.startsWith('#') ? '/infectious-diseases' : target}
              className="rounded-xl border p-5 space-y-3 transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}
            >
              <ShieldAlert className="w-6 h-6" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
              <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>{title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{text}</p>
              <span className="inline-flex items-center gap-1 text-sm font-semibold" style={{ color: 'var(--accent-primary)' }}>
                Open pathway <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-5" aria-labelledby="infectious-filter-heading">
        <div className="space-y-2">
          <h2 id="infectious-filter-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Find an infectious-disease system
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Filter by audience or search an outbreak, AMR, STD, dengue, source-tracing, or reporting challenge.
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
              placeholder="Search outbreak, AMR, STD, dengue..."
              aria-label="Search infectious disease systems"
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
            onChange={(event) => setAudience(event.target.value as 'All' | InfectiousAudience)}
            aria-label="Filter by infectious disease audience"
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

      <section className="space-y-5" aria-labelledby="infectious-systems-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="infectious-systems-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            10 Infectious Disease Systems
          </h2>
          <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Showing {filteredSystems.length} of {INFECTIOUS_SYSTEMS.length}
          </span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredSystems.map((system) => {
            const Icon = system.icon;
            return (
              <SurfaceCard id={`system-${system.id}`} key={system.id} className="flex flex-col gap-5 scroll-mt-24">
                <div className="flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'var(--bg-subtle)' }}
                  >
                    <Icon className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-xs font-mono" style={{ color: 'var(--accent-primary)' }}>
                      SYSTEM {system.id}
                    </div>
                    <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {system.system}
                    </h3>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>Challenge</div>
                  <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{system.problem}</p>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{system.solution}</p>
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
              Public-health and clinical boundary
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              ApexBioma supports education, structured reporting, and preparation. It does not
              diagnose infectious disease, prescribe antibiotics, declare an outbreak, replace
              laboratory confirmation, or substitute for public-health authority.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
