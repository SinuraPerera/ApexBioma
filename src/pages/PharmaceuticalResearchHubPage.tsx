import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ClipboardCheck,
  Database,
  Factory,
  FlaskConical,
  PackageCheck,
  Pill,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  UsersRound,
} from 'lucide-react';
import { MetadataRow, SurfaceCard } from '../components/ui/Primitives';

type PharmaceuticalAudience =
  | 'Pharmaceutical researchers'
  | 'Drug developers'
  | 'Researchers'
  | 'Pharmacists'
  | 'Doctors'
  | 'Patients'
  | 'Regulators'
  | 'Pharmacies'
  | 'Research organisations'
  | 'Clinical researchers'
  | 'Medical researchers'
  | 'Pharmaceutical companies';

interface PharmaceuticalSystem {
  id: number;
  problem: string;
  audience: PharmaceuticalAudience[];
  system: string;
  solution: string;
  workflow: string[];
  route: string;
  action: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
}

const PHARMACEUTICAL_SYSTEMS: PharmaceuticalSystem[] = [
  {
    id: 111,
    problem: 'Promising drug candidates are difficult to identify efficiently',
    audience: ['Pharmaceutical researchers'],
    system: 'Drug Candidate Evidence Workbench',
    solution:
      'Organize target, mechanism, assay, selectivity, potency, toxicity, pharmacology, and evidence quality to prioritize promising candidates transparently.',
    workflow: [
      'Define the molecular target',
      'Compare mechanism and assay evidence',
      'Score selectivity and potency',
      'Prepare a candidate review',
    ],
    route: '/biology/biochemistry',
    action: 'Open Biochemistry Learning',
    icon: FlaskConical,
  },
  {
    id: 112,
    problem: 'Potential drug toxicity is difficult to predict before human testing',
    audience: ['Drug developers'],
    system: 'Preclinical Toxicity Evidence Planner',
    solution:
      'Combine in-vitro, in-vivo, metabolism, organ-risk, dose, and uncertainty evidence in a structured preclinical safety review.',
    workflow: [
      'Record exposure and dose evidence',
      'Compare organ and metabolism risks',
      'Flag missing safety evidence',
      'Prepare a preclinical review',
    ],
    route: '/biology/pharmacology',
    action: 'Open Pharmacology Learning',
    icon: ShieldAlert,
  },
  {
    id: 113,
    problem: 'Interactions between multiple medicines are difficult to identify',
    audience: ['Pharmacists', 'Doctors'],
    system: 'Medicine Interaction Review',
    solution:
      'Prepare a medication list with dose, timing, renal/hepatic function, allergies, duplication, and clinician or pharmacist questions.',
    workflow: [
      'List every medicine and dose',
      'Record timing and relevant health factors',
      'Prepare interaction questions',
      'Confirm with a pharmacist or clinician',
    ],
    route: '/communication/board',
    action: 'Open Medication Communication',
    icon: Pill,
  },
  {
    id: 114,
    problem: 'Adverse drug reactions are difficult to monitor after market release',
    audience: ['Patients', 'Regulators'],
    system: 'Post-Marketing Safety Reporting',
    solution:
      'Create a structured adverse-event summary for medicine, dose, timing, symptoms, outcome, previous reactions, and authorized reporting channels.',
    workflow: [
      'Record the medicine and timing',
      'Describe symptoms and outcome',
      'Add previous reaction history',
      'Prepare official reporting information',
    ],
    route: '/care',
    action: 'Open Safety & Care Resources',
    icon: ShieldAlert,
  },
  {
    id: 115,
    problem: 'Medicine traceability is limited throughout the supply chain',
    audience: ['Pharmacies', 'Regulators'],
    system: 'Medicine Supply Traceability',
    solution:
      'Track batch, manufacturer, shipment, facility, storage, expiry, dispensing, recall status, and hand-over evidence across the chain.',
    workflow: [
      'Register medicine and batch',
      'Track shipment and storage',
      'Record dispensing or recall status',
      'Prepare regulator hand-off',
    ],
    route: '/livestock/traceability',
    action: 'Open Traceability Model',
    icon: PackageCheck,
  },
  {
    id: 116,
    problem: 'Patients who qualify for clinical trials are difficult to identify',
    audience: ['Researchers', 'Patients'],
    system: 'Clinical Trial Eligibility Organizer',
    solution:
      'Organize diagnosis, stage, age, prior treatment, laboratory, exclusion criteria, and trial questions so patients can discuss eligibility with qualified teams.',
    workflow: [
      'Record the trial criteria',
      'Compare patient evidence',
      'Flag missing information',
      'Prepare a clinical-team discussion',
    ],
    route: '/science-care',
    action: 'Open Disease & Care Hub',
    icon: ClipboardCheck,
  },
  {
    id: 117,
    problem: 'Clinical trials struggle to recruit sufficient representative participants',
    audience: ['Research organisations'],
    system: 'Representative Trial Recruitment Planner',
    solution:
      'Plan recruitment by age, sex, geography, ethnicity, language, disability, access, and community trust while protecting informed consent and privacy.',
    workflow: [
      'Define representation goals',
      'Map access and language barriers',
      'Plan inclusive outreach',
      'Monitor recruitment diversity',
    ],
    route: '/genetics',
    action: 'Open Population Equity Hub',
    icon: UsersRound,
  },
  {
    id: 118,
    problem: 'Clinical trial data is difficult to collect, validate and manage',
    audience: ['Clinical researchers'],
    system: 'Clinical Trial Data Quality Registry',
    solution:
      'Standardize participant, visit, endpoint, adverse-event, laboratory, source, query, and validation fields for consistent trial data review.',
    workflow: [
      'Define required trial fields',
      'Link source and endpoint evidence',
      'Track queries and corrections',
      'Prepare data-quality review',
    ],
    route: '/laboratory-research',
    action: 'Open Research Data Systems',
    icon: Database,
  },
  {
    id: 119,
    problem: 'Treatment outcomes across clinical studies are difficult to compare',
    audience: ['Medical researchers'],
    system: 'Cross-Study Outcome Comparator',
    solution:
      'Compare study population, design, endpoint, duration, control, effect, uncertainty, bias, and follow-up to avoid misleading cross-study conclusions.',
    workflow: [
      'Record study design and population',
      'Compare endpoint and duration',
      'Assess bias and uncertainty',
      'Prepare a transparent comparison',
    ],
    route: '/library',
    action: 'Open Scientific Reference Library',
    icon: Scale,
  },
  {
    id: 120,
    problem: 'Advanced treatments are expensive and complex to manufacture and distribute',
    audience: ['Pharmaceutical companies', 'Patients'],
    system: 'Advanced Therapy Manufacturing & Access Planner',
    solution:
      'Organize manufacturing, quality, cold-chain, capacity, cost, distribution, availability, and patient-access evidence for realistic planning.',
    workflow: [
      'Map manufacturing and quality steps',
      'Identify capacity and cold-chain risks',
      'Compare cost and access barriers',
      'Prepare a responsible access plan',
    ],
    route: '/genetics',
    action: 'Open Gene Technology Safety',
    icon: Factory,
  },
];

const AUDIENCES: Array<'All' | PharmaceuticalAudience> = [
  'All',
  'Pharmaceutical researchers',
  'Drug developers',
  'Researchers',
  'Pharmacists',
  'Doctors',
  'Patients',
  'Regulators',
  'Pharmacies',
  'Research organisations',
  'Clinical researchers',
  'Medical researchers',
  'Pharmaceutical companies',
];

export const PharmaceuticalResearchHubPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [audience, setAudience] = useState<'All' | PharmaceuticalAudience>('All');

  const filteredSystems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return PHARMACEUTICAL_SYSTEMS.filter((system) => {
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
            'Pharmaceutical Research',
            'Drug Discovery',
            'Clinical Trials',
          ]}
        />
        <h1 className="text-3xl sm:text-4xl font-bold text-balance" style={{ color: 'var(--text-primary)' }}>
          Pharmaceutical Research, Drug Discovery &amp; Clinical Trials
        </h1>
        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Improve candidate evidence, toxicity planning, medicine interaction review, pharmacovigilance,
          supply traceability, trial eligibility, recruitment diversity, data quality, outcome
          comparison, and advanced-treatment access.
        </p>
      </div>

      <section className="rounded-xl border p-6 sm:p-8" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}>
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-6 h-6 shrink-0" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
          <div className="space-y-2">
            <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              Clinical-trial evidence challenges
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              WHO identifies poor trial design, limited participant diversity, and insufficient
              research infrastructure as important clinical-trial challenges. Strong trial planning
              therefore needs clear protocols, representative recruitment, quality data, and
              reliable research capacity.
            </p>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              ApexBioma organizes evidence and preparation. It does not select trial participants,
              approve drugs, predict clinical outcomes, or replace regulatory, ethics, or licensed
              clinical review.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-5" aria-labelledby="clinical-trial-pillars-heading">
        <div className="space-y-2">
          <h2 id="clinical-trial-pillars-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Clinical-trial quality pillars
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Reliable trials require strong design, representative participants, quality data,
            infrastructure, transparent outcomes, and ethical oversight.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            ['Trial design', 'Protocol, controls, endpoints'],
            ['Participant diversity', 'Inclusive recruitment and access'],
            ['Data quality', 'Validation, queries, provenance'],
            ['Research infrastructure', 'Staff, equipment, capacity'],
            ['Ethical oversight', 'Consent, privacy, review'],
          ].map(([title, text]) => (
            <SurfaceCard key={title} className="space-y-2">
              <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{title}</h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{text}</p>
            </SurfaceCard>
          ))}
        </div>
      </section>

      <section className="space-y-5" aria-labelledby="pharma-filter-heading">
        <div className="space-y-2">
          <h2 id="pharma-filter-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Find a pharmaceutical research system
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Filter by audience or search a drug-discovery, safety, trial, supply, or manufacturing challenge.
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
              placeholder="Search candidates, toxicity, trials..."
              aria-label="Search pharmaceutical research systems"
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
            onChange={(event) => setAudience(event.target.value as 'All' | PharmaceuticalAudience)}
            aria-label="Filter by pharmaceutical audience"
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

      <section className="space-y-5" aria-labelledby="pharma-systems-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="pharma-systems-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            10 Pharmaceutical Research Systems
          </h2>
          <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Showing {filteredSystems.length} of {PHARMACEUTICAL_SYSTEMS.length}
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
              Pharmaceutical evidence boundary
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              ApexBioma supports research organization, education, and preparation. It does not
              approve drug candidates, predict toxicity, prescribe medicine, enroll patients,
              validate clinical-trial data, or replace regulatory, ethics, or licensed clinical review.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
