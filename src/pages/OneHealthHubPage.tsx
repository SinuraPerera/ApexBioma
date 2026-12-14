import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Bird,
  Binoculars,
  Building2,
  FileSearch,
  HeartPulse,
  MapPinned,
  Network,
  Radar,
  Search,
  ShieldCheck,
  Siren,
  Stethoscope,
  Trees,
  UsersRound,
} from 'lucide-react';
import { MetadataRow, SurfaceCard } from '../components/ui/Primitives';

type OneHealthAudience =
  | 'Public'
  | 'Wildlife officers'
  | 'Wildlife veterinarians'
  | 'Researchers'
  | 'Conservationists'
  | 'Communities'
  | 'Public health'
  | 'Government'
  | 'Wildlife organisations';

interface OneHealthSystem {
  id: number;
  problem: string;
  audience: OneHealthAudience[];
  system: string;
  solution: string;
  workflow: string[];
  route: string;
  action: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
}

const ONE_HEALTH_SYSTEMS: OneHealthSystem[] = [
  {
    id: 61,
    problem: 'Injured wild animals are difficult to report, locate and rescue quickly',
    audience: ['Public', 'Wildlife officers'],
    system: 'Rapid Wildlife Incident Reporting',
    solution:
      'Create a structured incident starter for species, location, injury, urgency, access notes, observer safety, and photo or evidence references. It helps a public report become actionable without asking anyone to approach a dangerous animal.',
    workflow: [
      'Record the location and incident type',
      'Describe the animal and visible injury',
      'Mark urgency and observer safety',
      'Share the structured report with authorities',
    ],
    route: '/pet-care',
    action: 'Open Animal Care Support',
    icon: Siren,
  },
  {
    id: 62,
    problem: 'There is no centralised medical history for rescued wild animals',
    audience: ['Wildlife veterinarians'],
    system: 'Wildlife Medical History Registry',
    solution:
      'Maintain a local, chronological rescue record for examination findings, tests, treatment notes, medication, rehabilitation milestones, and release decisions.',
    workflow: [
      'Create a rescue identity record',
      'Add examination and treatment history',
      'Track medication and observations',
      'Prepare a veterinary handover',
    ],
    route: '/pet-care/health-records',
    action: 'Open Health Record System',
    icon: FileSearch,
  },
  {
    id: 63,
    problem: 'Wild animal diseases are difficult to monitor across populations',
    audience: ['Researchers', 'Wildlife officers'],
    system: 'Population Disease Surveillance',
    solution:
      'Organize field observations, location, date, species, symptoms, samples, laboratory status, and escalation actions to reveal patterns without treating the app as a diagnostic authority.',
    workflow: [
      'Standardize field observations',
      'Map location and time patterns',
      'Track sample and laboratory status',
      'Escalate confirmed public-health concerns',
    ],
    route: '/livestock/disease-identification',
    action: 'Open Disease Identification Tools',
    icon: Radar,
  },
  {
    id: 64,
    problem: 'Endangered species health is difficult to monitor in real time',
    audience: ['Conservationists', 'Researchers'],
    system: 'Endangered Species Health Monitor',
    solution:
      'Create a conservation observation timeline for behavior, habitat, body condition, movement, symptoms, and repeat sightings, while protecting sensitive location details.',
    workflow: [
      'Record repeat observations',
      'Track behavior and habitat changes',
      'Flag unusual patterns',
      'Coordinate expert review',
    ],
    route: '/biology',
    action: 'Open Biological Learning',
    icon: Binoculars,
  },
  {
    id: 65,
    problem: 'Human–wildlife conflict incidents are difficult to predict and manage',
    audience: ['Communities', 'Wildlife officers'],
    system: 'Conflict Risk & Response Planner',
    solution:
      'Use location, season, species, land-use, crop or livestock impact, previous incidents, and safety actions to prepare prevention and response plans.',
    workflow: [
      'Record incident and location',
      'Identify repeat-risk patterns',
      'Prepare community safety guidance',
      'Coordinate a wildlife response',
    ],
    route: '/care',
    action: 'Open Community Care Resources',
    icon: MapPinned,
  },
  {
    id: 66,
    problem: 'Wildlife diseases that can spread to humans or livestock are difficult to identify',
    audience: ['Public health', 'Wildlife veterinarians'],
    system: 'Zoonotic Risk Awareness Scanner',
    solution:
      'Prepare educational comparisons of animal symptoms, exposure, livestock impact, human symptoms, and official reporting routes. It supports recognition and referral—not diagnosis.',
    workflow: [
      'Record exposure and animal signs',
      'Learn common zoonotic risk concepts',
      'Prepare official reporting information',
      'Refer for veterinary/public-health review',
    ],
    route: '/science-care',
    action: 'Open One Health Disease Education',
    icon: Stethoscope,
  },
  {
    id: 67,
    problem: 'Wildlife departments, veterinary professionals and public health organisations coordinate poorly',
    audience: ['Government', 'Researchers', 'Wildlife officers'],
    system: 'Cross-Sector One Health Coordination',
    solution:
      'Use a shared coordination checklist for the responsible department, field evidence, case status, veterinary action, public-health escalation, and documented hand-over.',
    workflow: [
      'Assign a case owner',
      'Connect human, animal and environment evidence',
      'Record inter-sector actions',
      'Document the final hand-over',
    ],
    route: '/health-solutions',
    action: 'Open Connected Care Systems',
    icon: Network,
  },
  {
    id: 68,
    problem: 'Injured, rescued, rehabilitated and released animals are difficult to track',
    audience: ['Wildlife organisations', 'Wildlife veterinarians'],
    system: 'Wildlife Rescue-to-Release Tracker',
    solution:
      'Maintain one case timeline from incident to rescue, examination, treatment, rehabilitation, release readiness, release, and post-release follow-up.',
    workflow: [
      'Create the rescue case',
      'Track medical and rehabilitation stages',
      'Approve release readiness',
      'Record release and follow-up',
    ],
    route: '/pet-care/health-records',
    action: 'Open Rescue Case Tracking',
    icon: Bird,
  },
];

const AUDIENCES: Array<'All' | OneHealthAudience> = [
  'All',
  'Public',
  'Wildlife officers',
  'Wildlife veterinarians',
  'Researchers',
  'Conservationists',
  'Communities',
  'Public health',
  'Government',
  'Wildlife organisations',
];

export const OneHealthHubPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [audience, setAudience] = useState<'All' | OneHealthAudience>('All');

  const filteredSystems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return ONE_HEALTH_SYSTEMS.filter((system) => {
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
            'One Health',
            'Human · Animal · Plant · Environment',
            'Wildlife Disease Coordination',
          ]}
        />
        <h1 className="text-3xl sm:text-4xl font-bold text-balance" style={{ color: 'var(--text-primary)' }}>
          One Health &amp; Wildlife Care Coordination
        </h1>
        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Human, animal, plant, and environmental health are interconnected. ApexBioma organizes
          wildlife incidents, health histories, surveillance, conflict response, zoonotic awareness,
          cross-sector hand-offs, and rescue-to-release tracking.
        </p>
      </div>

      <section className="rounded-xl border p-6 sm:p-8" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}>
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-6 h-6 shrink-0" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
          <div className="space-y-2">
            <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              Sri Lankan field evidence
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              A study involving 315 field officers across all 25 districts identified shortages of
              transport, skilled staff, infrastructure, human resources, and training as obstacles to
              wildlife disease surveillance. A digital coordination system can improve standardization,
              hand-offs, and follow-up, but it cannot replace transport, trained personnel, laboratory
              capacity, or official authority.
            </p>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              WHO identifies cross-sector coordination and disease surveillance as important
              requirements for One Health.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-5" aria-labelledby="one-health-pillars-heading">
        <div className="space-y-2">
          <h2 id="one-health-pillars-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            One Health coordination pillars
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            The same case can involve several sectors, so the system keeps their evidence and actions connected.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: 'Human Health', text: 'Exposure, symptoms, public-health escalation', icon: HeartPulse },
            { title: 'Animal Health', text: 'Wildlife signs, veterinary examination, treatment', icon: Bird },
            { title: 'Plant Health', text: 'Crop, habitat, and ecosystem impacts', icon: Trees },
            { title: 'Environment', text: 'Location, season, land-use, and habitat change', icon: Building2 },
          ].map((pillar) => {
            const Icon = pillar.icon;
            return (
              <SurfaceCard key={pillar.title} className="space-y-3">
                <Icon className="w-6 h-6" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
                <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>{pillar.title}</h3>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{pillar.text}</p>
              </SurfaceCard>
            );
          })}
        </div>
      </section>

      <section className="space-y-5" aria-labelledby="one-health-filter-heading">
        <div className="space-y-2">
          <h2 id="one-health-filter-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Find a wildlife-health system
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Filter by audience or search for a field, surveillance, or rescue challenge.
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
              placeholder="Search wildlife or One Health challenges..."
              aria-label="Search One Health systems"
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
            onChange={(event) => setAudience(event.target.value as 'All' | OneHealthAudience)}
            aria-label="Filter by One Health audience"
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

      <section className="space-y-5" aria-labelledby="one-health-systems-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="one-health-systems-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            8 Wildlife &amp; One Health Systems
          </h2>
          <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Showing {filteredSystems.length} of {ONE_HEALTH_SYSTEMS.length}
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
          <UsersRound className="w-6 h-6 shrink-0" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
          <div className="space-y-2">
            <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              Responsible One Health boundary
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              This hub supports reporting, observation, education, coordination, and care planning.
              It does not diagnose wildlife disease, authorize rescue, replace veterinary or public-health
              authorities, or send emergency alerts. For a live emergency, contact the appropriate
              wildlife, veterinary, or public-health authority.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
