import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bug,
  CalendarClock,
  CloudSun,
  Database,
  FileSpreadsheet,
  Leaf,
  PackageOpen,
  Search,
  ShieldCheck,
  Sprout,
  TestTube,
  Wheat,
} from 'lucide-react';
import { MetadataRow, SurfaceCard } from '../components/ui/Primitives';

type PlantAudience =
  | 'Farmers'
  | 'Agricultural scientists'
  | 'Research teams'
  | 'Scientists'
  | 'Crop technicians'
  | 'Extension officers'
  | 'Plant breeders'
  | 'Agricultural laboratories'
  | 'Research institutions'
  | 'Agricultural managers';

interface PlantSystem {
  id: number;
  problem: string;
  audience: PlantAudience[];
  system: string;
  solution: string;
  workflow: string[];
  route: string;
  action: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
}

const PLANT_SYSTEMS: PlantSystem[] = [
  {
    id: 91,
    problem: 'Crop samples are difficult to identify and prevent from being mixed',
    audience: ['Crop technicians', 'Agricultural laboratories'],
    system: 'Crop Sample Identity & Chain-of-Custody',
    solution:
      'Assign a unique crop-sample identity for field location, plot, variety, date, collector, tissue type, storage, and laboratory hand-off.',
    workflow: [
      'Create a unique field-sample ID',
      'Record plot, variety and tissue',
      'Link storage and transport details',
      'Confirm every laboratory hand-off',
    ],
    route: '/livestock/traceability',
    action: 'Open Traceability Workflow',
    icon: TestTube,
  },
  {
    id: 92,
    problem: 'Plant samples are poorly tracked from field collection to diagnosis',
    audience: ['Agricultural scientists', 'Agricultural laboratories'],
    system: 'Field-to-Lab Plant Sample Tracker',
    solution:
      'Track collection, transport, receipt, preparation, diagnosis, storage, and disposal with timestamps and responsible staff.',
    workflow: [
      'Record field collection details',
      'Confirm transport and receipt',
      'Track preparation and diagnosis',
      'Close the sample lifecycle',
    ],
    route: '/livestock/traceability',
    action: 'Open Plant Sample Lifecycle',
    icon: Leaf,
  },
  {
    id: 93,
    problem: 'Crop test results are scattered across notebooks and separate systems',
    audience: ['Research teams', 'Agricultural scientists'],
    system: 'Crop Diagnostic Result Registry',
    solution:
      'Use one structured registry for crop, variety, plot, test, date, result, review status, image location, and linked field protocol.',
    workflow: [
      'Standardize crop-result fields',
      'Link results to plot and sample',
      'Record review and exceptions',
      'Prepare a clean seasonal summary',
    ],
    route: '/profile',
    action: 'Open Agricultural Profile',
    icon: FileSpreadsheet,
  },
  {
    id: 94,
    problem: 'Field and laboratory equipment maintenance is difficult to schedule',
    audience: ['Agricultural managers', 'Agricultural laboratories'],
    system: 'Agricultural Equipment Maintenance Planner',
    solution:
      'Maintain a single schedule for sensors, microscopes, meters, drones, irrigation controls, calibration, service, and field readiness.',
    workflow: [
      'Register equipment and certificates',
      'Schedule calibration and service',
      'Record downtime and repairs',
      'Confirm field readiness',
    ],
    route: '/profile',
    action: 'Open Equipment Planner',
    icon: CalendarClock,
  },
  {
    id: 95,
    problem: 'Plant sample contamination affects crop diagnosis and research',
    audience: ['Scientists', 'Crop technicians'],
    system: 'Crop Sample Contamination Control',
    solution:
      'Use clean-handling controls for tool sterilization, sample separation, reagent lot, negative controls, field hygiene, and exception logging.',
    workflow: [
      'Complete pre-sampling controls',
      'Separate healthy and diseased samples',
      'Record reagent and tool checks',
      'Stop and document anomalies',
    ],
    route: '/biology/botany',
    action: 'Open Plant Biology Learning',
    icon: ShieldCheck,
  },
  {
    id: 96,
    problem: 'Crop experiments and field trials are difficult to reproduce',
    audience: ['Agricultural scientists', 'Research institutions'],
    system: 'Reproducible Crop Trial Protocol',
    solution:
      'Capture exact treatment, variety, plot, fertilizer, irrigation, weather, equipment, timing, deviations, raw data, and analysis settings.',
    workflow: [
      'Document the complete trial protocol',
      'Record seed, input and equipment versions',
      'Log weather and field deviations',
      'Prepare a reproducibility review',
    ],
    route: '/biology/botany',
    action: 'Open Crop Trial Learning',
    icon: Sprout,
  },
  {
    id: 97,
    problem: 'Seeds, reagents and agricultural consumables are unavailable when needed',
    audience: ['Agricultural laboratories', 'Farmers'],
    system: 'Crop Input Availability Alert',
    solution:
      'Track stock thresholds, supplier lead time, approved alternatives, seasonal demand, and critical field or laboratory activities.',
    workflow: [
      'Set minimum stock thresholds',
      'Monitor supplier lead time',
      'Identify approved alternatives',
      'Prioritize critical crop activities',
    ],
    route: '/profile',
    action: 'Open Crop Input Planner',
    icon: PackageOpen,
  },
  {
    id: 98,
    problem: 'Seed, reagent and consumable inventory, expiry and procurement are poorly managed',
    audience: ['Agricultural managers', 'Agricultural laboratories'],
    system: 'Agricultural Inventory & Expiry Control',
    solution:
      'Organize seed, reagent, kit, fertilizer, pesticide, lot, expiry, storage, quantity, supplier, procurement, and disposal records.',
    workflow: [
      'Register item, lot and expiry',
      'Track quantity and storage',
      'Flag expiring and low-stock items',
      'Prepare procurement and disposal actions',
    ],
    route: '/profile',
    action: 'Open Agricultural Inventory',
    icon: PackageOpen,
  },
  {
    id: 99,
    problem: 'Crop trials lack appropriate controls, plots and replicates',
    audience: ['Plant breeders', 'Agricultural scientists'],
    system: 'Crop Trial Design Quality Check',
    solution:
      'Guide researchers through hypothesis, controls, plot design, replicates, randomization, blocking, variables, and planned analysis.',
    workflow: [
      'Define the crop hypothesis',
      'Select controls and replicates',
      'Plan randomization and blocking',
      'Review analysis before planting',
    ],
    route: '/biology/botany',
    action: 'Open Crop Trial Design',
    icon: Wheat,
  },
  {
    id: 100,
    problem: 'Large agricultural datasets are difficult to store, share and analyse securely',
    audience: ['Research institutions', 'Agricultural scientists'],
    system: 'Secure Agricultural Data Workspace',
    solution:
      'Use a local-first governance checklist for field metadata, access roles, backups, provenance, sharing approval, and reproducible analysis.',
    workflow: [
      'Define field metadata and ownership',
      'Assign access and sharing roles',
      'Plan secure backup and retention',
      'Document analysis and provenance',
    ],
    route: '/library',
    action: 'Open Agricultural Data Library',
    icon: Database,
  },
];

const AUDIENCES: Array<'All' | PlantAudience> = [
  'All',
  'Farmers',
  'Agricultural scientists',
  'Research teams',
  'Scientists',
  'Crop technicians',
  'Extension officers',
  'Plant breeders',
  'Agricultural laboratories',
  'Research institutions',
  'Agricultural managers',
];

export const PlantAgricultureHubPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [audience, setAudience] = useState<'All' | PlantAudience>('All');

  const filteredSystems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return PLANT_SYSTEMS.filter((system) => {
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
            'Plant Biology',
            'Agricultural Biotechnology',
            'Crop Healthcare',
          ]}
        />
        <h1 className="text-3xl sm:text-4xl font-bold text-balance" style={{ color: 'var(--text-primary)' }}>
          Plant Biology, Agricultural Biotechnology &amp; Crop Healthcare
        </h1>
        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Support farmers, crop technicians, agricultural scientists, and plant breeders with
          traceable field samples, crop diagnostics, trial quality, inputs, equipment, inventory,
          and secure agricultural data.
        </p>
      </div>

      <section className="rounded-xl border p-6 sm:p-8" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}>
        <div className="flex items-start gap-3">
          <Sprout className="w-6 h-6 shrink-0" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
          <div className="space-y-2">
            <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              Crop health is a biological and field-management challenge
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Plant health depends on accurate field observations, sample quality, disease and pest
              evidence, weather, soil, variety, inputs, and reproducible trials. ApexBioma organizes
              these records for education and professional preparation; it does not diagnose crop
              disease or replace an agricultural authority.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-5" aria-labelledby="plant-pillars-heading">
        <div className="space-y-2">
          <h2 id="plant-pillars-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Crop healthcare pillars
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Reliable crop decisions need strong field evidence, standardized samples, controlled trials,
            ready resources, and governed agricultural data.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            ['Field evidence', 'Location, plot, weather, symptoms'],
            ['Sample quality', 'Identity, transport, contamination'],
            ['Trial control', 'Replicates, controls, blocking'],
            ['Crop resources', 'Seed, inputs, equipment, inventory'],
            ['Agricultural data', 'Metadata, access, provenance'],
          ].map(([title, text]) => (
            <SurfaceCard key={title} className="space-y-2">
              <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{title}</h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{text}</p>
            </SurfaceCard>
          ))}
        </div>
      </section>

      <section className="space-y-5" aria-labelledby="plant-filter-heading">
        <div className="space-y-2">
          <h2 id="plant-filter-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Find a crop-health system
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Filter by audience or search a field, sample, trial, equipment, or agricultural-data challenge.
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
              placeholder="Search crop samples, trials, inventory..."
              aria-label="Search plant and agriculture systems"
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
            onChange={(event) => setAudience(event.target.value as 'All' | PlantAudience)}
            aria-label="Filter by plant and agriculture audience"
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

      <section className="space-y-5" aria-labelledby="plant-systems-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="plant-systems-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            10 Plant &amp; Crop Healthcare Systems
          </h2>
          <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Showing {filteredSystems.length} of {PLANT_SYSTEMS.length}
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
              Agricultural evidence boundary
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              ApexBioma supports field documentation, crop learning, trial planning, and data
              organization. It does not diagnose crop disease, recommend pesticide use, approve
              biotechnology, or replace qualified agricultural, veterinary, or plant-health authority.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
