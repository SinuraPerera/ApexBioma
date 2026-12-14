import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarClock,
  Database,
  Dna,
  FileSpreadsheet,
  FlaskConical,
  PackageOpen,
  ScanLine,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { MetadataRow, SurfaceCard } from '../components/ui/Primitives';

type LabAudience =
  | 'Lab technicians'
  | 'Researchers'
  | 'Laboratories'
  | 'Research teams'
  | 'Laboratory managers'
  | 'Scientists'
  | 'Research scientists'
  | 'Research institutions';

interface LabSystem {
  id: number;
  problem: string;
  audience: LabAudience[];
  system: string;
  solution: string;
  workflow: string[];
  route: string;
  action: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
}

const LAB_SYSTEMS: LabSystem[] = [
  {
    id: 81,
    problem: 'Laboratory samples are difficult to manage without mix-ups',
    audience: ['Lab technicians'],
    system: 'Sample Identity & Chain-of-Custody',
    solution:
      'Create a standard sample identity workflow with unique IDs, collection details, aliquot links, operator, timestamps, storage location, and transfer hand-offs.',
    workflow: [
      'Create a unique sample ID',
      'Record collection and operator',
      'Link aliquots and storage location',
      'Confirm every hand-off',
    ],
    route: '/pet-care/health-records',
    action: 'Open Sample Record Model',
    icon: ScanLine,
  },
  {
    id: 82,
    problem: 'Biological samples are poorly tracked from collection to testing',
    audience: ['Researchers', 'Laboratories'],
    system: 'Sample Lifecycle Tracker',
    solution:
      'Track every stage from collection, transport, receipt, processing, storage, analysis, to disposal or return with timestamps and responsible staff.',
    workflow: [
      'Record collection and transport',
      'Confirm receipt and processing',
      'Track storage and test status',
      'Close the lifecycle with disposal or return',
    ],
    route: '/livestock/traceability',
    action: 'Open Traceability Workflow',
    icon: Dna,
  },
  {
    id: 83,
    problem: 'Laboratory results are scattered across spreadsheets and notebooks',
    audience: ['Research teams'],
    system: 'Unified Research Result Registry',
    solution:
      'Use a structured result registry for experiment ID, assay, sample, date, method, result, review status, file location, and linked protocol.',
    workflow: [
      'Standardize result fields',
      'Link each result to a sample and protocol',
      'Record review and exceptions',
      'Export a clean research summary',
    ],
    route: '/profile',
    action: 'Open Research Profile',
    icon: FileSpreadsheet,
  },
  {
    id: 84,
    problem: 'Equipment, maintenance and calibration schedules are difficult to manage',
    audience: ['Laboratory managers'],
    system: 'Equipment Maintenance Calendar',
    solution:
      'Maintain a centralized equipment schedule with service dates, calibration, validation, downtime, operator, certificate, and next-action reminders.',
    workflow: [
      'Register equipment and certificates',
      'Schedule maintenance and calibration',
      'Record service and downtime',
      'Verify readiness before use',
    ],
    route: '/profile',
    action: 'Open Laboratory Planner',
    icon: CalendarClock,
  },
  {
    id: 85,
    problem: 'Sample contamination affects experimental reliability',
    audience: ['Scientists'],
    system: 'Contamination Prevention Checklist',
    solution:
      'Use pre-run controls for clean workspace, reagent lot, PPE, decontamination, negative controls, sample separation, and exception documentation.',
    workflow: [
      'Complete pre-run controls',
      'Separate sample and reagent workflows',
      'Record lot and contamination checks',
      'Stop and document unexpected results',
    ],
    route: '/biology/molecular-biology',
    action: 'Open Molecular Biology Lab',
    icon: ShieldCheck,
  },
  {
    id: 86,
    problem: 'Experiments are difficult to reproduce',
    audience: ['Researchers'],
    system: 'Reproducible Protocol & Method Registry',
    solution:
      'Capture the exact method, reagent lot, equipment, software, parameters, deviations, raw-data location, and analysis version for repeatable experiments.',
    workflow: [
      'Document the complete protocol',
      'Record reagent and equipment versions',
      'Log deviations and analysis settings',
      'Prepare a reproducibility review',
    ],
    route: '/biology/molecular-biology',
    action: 'Open Protocol Learning',
    icon: FlaskConical,
  },
  {
    id: 87,
    problem: 'Reagent, kit and consumable shortages disrupt experiments',
    audience: ['Laboratories'],
    system: 'Reagent Availability Alert',
    solution:
      'Track stock thresholds, supplier lead time, alternate reagents, critical experiments, and reorder status to reduce avoidable experiment interruption.',
    workflow: [
      'Set minimum stock thresholds',
      'Monitor supplier lead time',
      'Identify alternatives',
      'Prioritize critical experiments',
    ],
    route: '/profile',
    action: 'Open Inventory Planning',
    icon: PackageOpen,
  },
  {
    id: 88,
    problem: 'Inventory, expiry dates and procurement are poorly managed',
    audience: ['Laboratory managers'],
    system: 'Laboratory Inventory & Expiry Control',
    solution:
      'Organize reagent, kit, consumable, lot, expiry, storage, quantity, supplier, procurement, and disposal records in a searchable inventory.',
    workflow: [
      'Register item, lot and expiry',
      'Track quantities and storage',
      'Flag expiring and low-stock items',
      'Prepare procurement and disposal actions',
    ],
    route: '/profile',
    action: 'Open Inventory Registry',
    icon: PackageOpen,
  },
  {
    id: 89,
    problem: 'Experiments lack appropriate controls, samples and replicates',
    audience: ['Research scientists'],
    system: 'Experimental Design Quality Check',
    solution:
      'Guide researchers through hypothesis, controls, sample size, replicates, randomization, blinding, variables, and planned statistical analysis.',
    workflow: [
      'Define hypothesis and variables',
      'Select controls and replicates',
      'Plan randomization and blinding',
      'Review analysis before execution',
    ],
    route: '/biology/molecular-biology',
    action: 'Open Experimental Design',
    icon: FlaskConical,
  },
  {
    id: 90,
    problem: 'Large biological datasets are difficult to store, share and analyse securely',
    audience: ['Research institutions'],
    system: 'Secure Biological Data Workspace',
    solution:
      'Use a local-first data-governance checklist for metadata, access roles, encryption, backups, provenance, sharing approvals, and analysis reproducibility.',
    workflow: [
      'Define metadata and ownership',
      'Assign access and sharing roles',
      'Plan secure backup and retention',
      'Document analysis and provenance',
    ],
    route: '/library',
    action: 'Open Data & Provenance Library',
    icon: Database,
  },
];

const AUDIENCES: Array<'All' | LabAudience> = [
  'All',
  'Lab technicians',
  'Researchers',
  'Laboratories',
  'Research teams',
  'Laboratory managers',
  'Scientists',
  'Research scientists',
  'Research institutions',
];

export const LaboratoryResearchHubPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [audience, setAudience] = useState<'All' | LabAudience>('All');

  const filteredSystems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return LAB_SYSTEMS.filter((system) => {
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
            'Molecular Biology',
            'Biotechnology',
            'Laboratory Research',
          ]}
        />
        <h1 className="text-3xl sm:text-4xl font-bold text-balance" style={{ color: 'var(--text-primary)' }}>
          Molecular Biology, Biotechnology &amp; Laboratory Research
        </h1>
        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Standardize sample identity, protocol documentation, experimental design, inventory,
          equipment, contamination prevention, and secure biological-data workflows.
        </p>
      </div>

      <section className="rounded-xl border p-6 sm:p-8" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}>
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-6 h-6 shrink-0" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
          <div className="space-y-2">
            <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              Evidence-based laboratory concerns
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Biomedical research literature repeatedly identifies sample quality, experimental
              design, protocol standardization, and documentation as recurring reliability concerns.
              A 2025 biobanking study also describes fragmented sample-management systems and
              interoperability problems.
            </p>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              These systems improve traceability and preparation. They do not replace validated
              laboratory methods, biosafety authority, institutional review, or qualified scientific
              oversight.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-5" aria-labelledby="lab-research-pillars-heading">
        <div className="space-y-2">
          <h2 id="lab-research-pillars-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Research reliability pillars
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Strong research depends on traceable samples, repeatable methods, controlled experiments,
            reliable inventory, and governed data.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            ['Sample quality', 'Identity, storage, contamination'],
            ['Protocol control', 'Exact methods and deviations'],
            ['Experimental design', 'Controls, replicates, randomization'],
            ['Resource readiness', 'Equipment, reagents, inventory'],
            ['Data governance', 'Security, sharing, provenance'],
          ].map(([title, text]) => (
            <SurfaceCard key={title} className="space-y-2">
              <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{title}</h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{text}</p>
            </SurfaceCard>
          ))}
        </div>
      </section>

      <section className="space-y-5" aria-labelledby="lab-filter-heading">
        <div className="space-y-2">
          <h2 id="lab-filter-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Find a laboratory research system
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Filter by audience or search a sample, protocol, equipment, inventory, or data challenge.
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
              placeholder="Search sample, protocol, inventory..."
              aria-label="Search laboratory research systems"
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
            onChange={(event) => setAudience(event.target.value as 'All' | LabAudience)}
            aria-label="Filter by laboratory audience"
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

      <section className="space-y-5" aria-labelledby="lab-systems-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="lab-systems-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            10 Laboratory Research Systems
          </h2>
          <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Showing {filteredSystems.length} of {LAB_SYSTEMS.length}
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
              Research and biosafety boundary
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              ApexBioma supports documentation, planning, traceability, and learning. It does not
              validate laboratory methods, authorize biosafety work, replace institutional review,
              or determine scientific conclusions.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
