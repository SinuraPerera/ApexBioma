import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Dna,
  Fingerprint,
  FlaskConical,
  Globe2,
  LockKeyhole,
  Search,
  ShieldCheck,
  TestTube,
  UsersRound,
} from 'lucide-react';
import { MetadataRow, SurfaceCard } from '../components/ui/Primitives';

type GeneticsAudience =
  | 'Patients'
  | 'Families'
  | 'Genetic specialists'
  | 'Genetic researchers'
  | 'Geneticists'
  | 'Clinicians'
  | 'Underserved populations'
  | 'Research participants'
  | 'Laboratories'
  | 'Medical researchers'
  | 'Biotechnology researchers'
  | 'Regulators';

interface GeneticsSystem {
  id: number;
  problem: string;
  audience: GeneticsAudience[];
  system: string;
  solution: string;
  workflow: string[];
  route: string;
  action: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
}

const GENETICS_SYSTEMS: GeneticsSystem[] = [
  {
    id: 69,
    problem: 'People struggle to understand genetic-test results',
    audience: ['Patients', 'Families'],
    system: 'Genetic Result Plain-Language Guide',
    solution:
      'Turn complex genetic terminology into a plain-language question map covering result type, confidence, limitations, family impact, and the need for professional interpretation.',
    workflow: [
      'Identify the test and result type',
      'Learn common genetic terminology',
      'Prepare questions about uncertainty',
      'Review the result with a qualified clinician',
    ],
    route: '/biology/genetics',
    action: 'Open Genetics Learning',
    icon: Dna,
  },
  {
    id: 70,
    problem: 'Genetic diseases are difficult to identify when symptoms are uncommon',
    audience: ['Patients', 'Genetic specialists'],
    system: 'Rare Genetic Phenotype Organizer',
    solution:
      'Build a structured phenotype timeline with symptoms, family history, age of onset, organ-system findings, prior tests, and specialist questions.',
    workflow: [
      'Create a symptom and onset timeline',
      'Record family and prior-test history',
      'Organize uncommon phenotype clues',
      'Prepare a specialist discussion',
    ],
    route: '/biology/genetics',
    action: 'Explore Genetic Phenotypes',
    icon: Fingerprint,
  },
  {
    id: 71,
    problem: 'Disease-associated genetic variants are difficult to identify from sequencing data',
    audience: ['Genetic researchers'],
    system: 'Sequencing Variant Evidence Workbench',
    solution:
      'Organize variant evidence into gene, consequence, population frequency, phenotype match, functional evidence, and review status fields for transparent research hand-off.',
    workflow: [
      'Record the variant and gene',
      'Connect phenotype and population evidence',
      'Track functional and clinical evidence',
      'Prepare a review-ready summary',
    ],
    route: '/biology/molecular-biology',
    action: 'Open Molecular Biology',
    icon: FlaskConical,
  },
  {
    id: 72,
    problem: 'Many genetic variants have uncertain clinical significance',
    audience: ['Geneticists', 'Clinicians'],
    system: 'Variant Significance Confidence Tracker',
    solution:
      'Compare evidence categories, uncertainty, reclassification status, and follow-up needs without presenting uncertain variants as definitive diagnoses.',
    workflow: [
      'Record the current classification',
      'List supporting and conflicting evidence',
      'Track reclassification and follow-up',
      'Escalate uncertain cases for review',
    ],
    route: '/science-care',
    action: 'Open Evidence & Care Hub',
    icon: ShieldCheck,
  },
  {
    id: 73,
    problem: 'Accessible genetic counselling is limited before and after testing',
    audience: ['Patients', 'Families'],
    system: 'Genetic Counselling Preparation',
    solution:
      'Prepare private questions for pre-test consent, inheritance, uncertainty, family implications, privacy, and post-test interpretation.',
    workflow: [
      'Review the test purpose and alternatives',
      'Prepare family and privacy questions',
      'Document consent concerns',
      'Create a post-test follow-up plan',
    ],
    route: '/care',
    action: 'Open Care Preparation',
    icon: UsersRound,
  },
  {
    id: 74,
    problem: 'Genetic databases underrepresent certain ethnic and geographical populations',
    audience: ['Genetic researchers', 'Underserved populations'],
    system: 'Population Representation Audit',
    solution:
      'Compare dataset ancestry, geography, sample size, and missing-population coverage so research teams can identify representation gaps before drawing conclusions.',
    workflow: [
      'Describe dataset population coverage',
      'Identify underrepresented groups',
      'Flag generalization limits',
      'Plan inclusive research recruitment',
    ],
    route: '/library',
    action: 'Open Scientific Library',
    icon: Globe2,
  },
  {
    id: 75,
    problem: 'Inherited disease risks across generations are difficult to predict',
    audience: ['Families', 'Genetic specialists'],
    system: 'Family Inheritance & Risk Conversation',
    solution:
      'Organize family-history patterns, inheritance questions, testing options, and uncertainty in an educational family-conversation guide.',
    workflow: [
      'Map family-history patterns',
      'Learn inheritance concepts',
      'Prepare counselling questions',
      'Document a qualified review',
    ],
    route: '/biology/genetics',
    action: 'Open Inheritance Learning',
    icon: UsersRound,
  },
  {
    id: 76,
    problem: 'Genetic information privacy and unauthorized access are concerning',
    audience: ['Patients', 'Research participants'],
    system: 'Genetic Privacy & Consent Planner',
    solution:
      'Create a local consent checklist for data use, storage, sharing, re-contact, withdrawal, incidental findings, and family-information boundaries.',
    workflow: [
      'Define permitted data uses',
      'Record consent and sharing choices',
      'Prepare privacy questions',
      'Review withdrawal and re-contact options',
    ],
    route: '/profile',
    action: 'Open Private Profile',
    icon: LockKeyhole,
  },
  {
    id: 77,
    problem: 'Genetic testing and sequencing are costly and limited in availability',
    audience: ['Patients', 'Laboratories'],
    system: 'Genetic Testing Access Navigator',
    solution:
      'Organize test purpose, previous reports, public-program options, laboratory availability, cost questions, and the minimum clinically useful test.',
    workflow: [
      'Define the test purpose',
      'Gather previous genetic reports',
      'Compare access and cost questions',
      'Confirm the appropriate test with a clinician',
    ],
    route: '/care',
    action: 'Open Care Access Resources',
    icon: TestTube,
  },
  {
    id: 78,
    problem: 'Suitable gene therapy options for rare genetic disorders are difficult to find',
    audience: ['Patients', 'Medical researchers'],
    system: 'Gene Therapy Evidence Matcher',
    solution:
      'Prepare a structured therapy-research summary for disease, gene, therapy type, trial stage, eligibility questions, delivery route, and evidence limits.',
    workflow: [
      'Record the genetic condition',
      'Compare therapy categories',
      'Check trial evidence and stage',
      'Prepare specialist review questions',
    ],
    route: '/science-care',
    action: 'Open Gene Technology Explorer',
    icon: Dna,
  },
  {
    id: 79,
    problem: 'Gene-editing technologies are difficult to deliver accurately to target cells',
    audience: ['Biotechnology researchers'],
    system: 'Gene Delivery Evidence Review',
    solution:
      'Organize delivery method, target-cell access, tissue distribution, off-target risk, manufacturing, and validation evidence for research planning.',
    workflow: [
      'Define the target cell and tissue',
      'Compare delivery approaches',
      'Track specificity and distribution evidence',
      'Prepare regulatory and safety review',
    ],
    route: '/science-care',
    action: 'Open Gene Technology Safety',
    icon: FlaskConical,
  },
  {
    id: 80,
    problem: 'Long-term safety and effectiveness of gene therapies remain uncertain',
    audience: ['Patients', 'Medical researchers', 'Regulators'],
    system: 'Long-Term Gene Therapy Evidence Monitor',
    solution:
      'Create a long-term evidence checklist for durability, delayed adverse events, immune response, manufacturing quality, outcomes, and regulatory follow-up.',
    workflow: [
      'Record the therapy and evidence stage',
      'Track delayed safety outcomes',
      'Compare effectiveness over time',
      'Prepare regulatory and patient follow-up',
    ],
    route: '/science-care',
    action: 'Open Long-Term Safety Path',
    icon: ShieldCheck,
  },
];

const AUDIENCES: Array<'All' | GeneticsAudience> = [
  'All',
  'Patients',
  'Families',
  'Genetic specialists',
  'Genetic researchers',
  'Geneticists',
  'Clinicians',
  'Underserved populations',
  'Research participants',
  'Laboratories',
  'Medical researchers',
  'Biotechnology researchers',
  'Regulators',
];

export const GeneticsHubPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [audience, setAudience] = useState<'All' | GeneticsAudience>('All');

  const filteredSystems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return GENETICS_SYSTEMS.filter((system) => {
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
            'Genetics · Genomics · Gene Technology',
            '12 Connected Systems',
            'Evidence & Equity Focus',
          ]}
        />
        <h1 className="text-3xl sm:text-4xl font-bold text-balance" style={{ color: 'var(--text-primary)' }}>
          Genetics, Genomics &amp; Gene Technology
        </h1>
        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Understand genetic results, variants, counselling, population equity, therapy evidence,
          delivery, privacy, and long-term safety through structured educational workflows.
        </p>
      </div>

      <section className="rounded-xl border p-6 sm:p-8" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}>
        <div className="flex items-start gap-3">
          <Globe2 className="w-6 h-6 shrink-0" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
          <div className="space-y-2">
            <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              Evidence equity: WHO December 2025
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              WHO reported that more than 80% of genomic clinical studies were concentrated in
              high-income countries, while fewer than 5% took place in low- and middle-income countries.
              This unequal evidence base makes population representation, generalization limits, and
              inclusive research especially important.
            </p>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Gene technology also faces delivery, manufacturing, long-term safety, affordability,
              and ethical-oversight challenges. ApexBioma organizes these concerns for learning and
              professional preparation; it does not interpret a person&apos;s genome or approve therapy.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-5" aria-labelledby="genetics-filter-heading">
        <div className="space-y-2">
          <h2 id="genetics-filter-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Find a genetics or gene-technology system
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Filter by audience or search a genetic-care, research, or technology challenge.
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
              placeholder="Search genetic results, variants, therapy..."
              aria-label="Search genetics systems"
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
            onChange={(event) => setAudience(event.target.value as 'All' | GeneticsAudience)}
            aria-label="Filter by genetics audience"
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

      <section className="space-y-5" aria-labelledby="genetics-systems-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="genetics-systems-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            12 Genetics &amp; Gene Technology Systems
          </h2>
          <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Showing {filteredSystems.length} of {GENETICS_SYSTEMS.length}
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
              Genetic evidence boundary
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              ApexBioma provides educational organization and evidence-preparation tools. It does not
              diagnose genetic disease, classify variants, prescribe gene therapy, or replace genetic
              counselling, laboratory interpretation, regulatory review, or licensed clinical care.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
