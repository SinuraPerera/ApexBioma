import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Binary,
  BookOpen,
  ChartNoAxesCombined,
  Database,
  Dna,
  Fingerprint,
  GitBranch,
  Network,
  ScanLine,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { MetadataRow, SurfaceCard } from '../components/ui/Primitives';

type BioinformaticsAudience =
  | 'Bioinformaticians'
  | 'Computational biologists'
  | 'Molecular biologists'
  | 'Research institutions'
  | 'Laboratory researchers'
  | 'Genomics researchers'
  | 'Students'
  | 'Researchers'
  | 'Ecologists'
  | 'Biodiversity researchers'
  | 'Scientists'
  | 'Research teams';

interface BioinformaticsSystem {
  id: number;
  problem: string;
  audience: BioinformaticsAudience[];
  system: string;
  solution: string;
  workflow: string[];
  route: string;
  action: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
}

const BIOINFORMATICS_SYSTEMS: BioinformaticsSystem[] = [
  {
    id: 121,
    problem: 'Large DNA sequencing datasets are difficult to process and analyse',
    audience: ['Bioinformaticians'],
    system: 'Sequencing Data Processing Pipeline',
    solution:
      'Organize raw reads, quality control, trimming, alignment, variant calling, annotation, and analysis version in a reproducible pipeline checklist.',
    workflow: [
      'Record input and reference versions',
      'Track quality-control steps',
      'Document alignment and calling',
      'Prepare analysis provenance',
    ],
    route: '/biology/molecular-biology',
    action: 'Open Molecular Biology',
    icon: Dna,
  },
  {
    id: 122,
    problem: 'Biological patterns are difficult to identify in complex genomic datasets',
    audience: ['Computational biologists'],
    system: 'Genomic Pattern Discovery Workspace',
    solution:
      'Use a structured pattern-review workflow for feature selection, normalization, cohort definition, statistical checks, and uncertainty reporting.',
    workflow: [
      'Define cohort and features',
      'Record normalization and filtering',
      'Compare patterns and uncertainty',
      'Prepare a reproducible review',
    ],
    route: '/biology/genetics',
    action: 'Open Genetics Learning',
    icon: ChartNoAxesCombined,
  },
  {
    id: 123,
    problem: 'Protein structures and functions are difficult to analyse with accessible tools',
    audience: ['Molecular biologists'],
    system: 'Protein Structure & Function Explorer',
    solution:
      'Connect sequence, structure, domain, residue, ligand, function, evidence, and uncertainty fields for educational protein analysis.',
    workflow: [
      'Record the protein and sequence',
      'Identify domains and residues',
      'Compare structure and function evidence',
      'Prepare a research question',
    ],
    route: '/biology/molecular-biology',
    action: 'Open Molecular Biology',
    icon: Fingerprint,
  },
  {
    id: 124,
    problem: 'Biological datasets use incompatible formats and are difficult to integrate',
    audience: ['Research institutions'],
    system: 'Biological Data Interoperability Map',
    solution:
      'Create a metadata and format map for genomics, proteomics, imaging, clinical, and sample data to plan secure multi-omics integration.',
    workflow: [
      'Inventory datasets and formats',
      'Map identifiers and metadata',
      'Define conversion and quality rules',
      'Document integration limitations',
    ],
    route: '/laboratory-research',
    action: 'Open Laboratory Data Systems',
    icon: Network,
  },
  {
    id: 125,
    problem: 'Microscopic image analysis and cell identification are difficult to automate',
    audience: ['Laboratory researchers'],
    system: 'Microscopy Image Analysis Pipeline',
    solution:
      'Organize image acquisition, annotation, preprocessing, segmentation, cell classification, quality control, and expert validation.',
    workflow: [
      'Record acquisition and scale',
      'Prepare annotation and controls',
      'Track segmentation and classification',
      'Require expert validation',
    ],
    route: '/biology/histology',
    action: 'Open Histology Learning',
    icon: ScanLine,
  },
  {
    id: 126,
    problem: 'Gene expression is difficult to analyse and compare across samples',
    audience: ['Genomics researchers'],
    system: 'Gene Expression Comparison Workbench',
    solution:
      'Track sample groups, normalization, batch effects, differential expression, replication, statistical confidence, and biological interpretation.',
    workflow: [
      'Define sample groups and replicates',
      'Record normalization and batch correction',
      'Compare expression and uncertainty',
      'Prepare a biological review',
    ],
    route: '/biology/genetics',
    action: 'Open Genomics Learning',
    icon: ChartNoAxesCombined,
  },
  {
    id: 127,
    problem: 'Well-annotated biological datasets are limited for local research',
    audience: ['Students', 'Researchers'],
    system: 'Local Dataset Annotation Registry',
    solution:
      'Create a local dataset catalog with provenance, population, geography, method, annotation, license, quality, and missing-information fields.',
    workflow: [
      'Register dataset provenance',
      'Describe population and geography',
      'Record annotation and quality',
      'Flag access and licensing limits',
    ],
    route: '/library',
    action: 'Open Scientific Library',
    icon: Database,
  },
  {
    id: 128,
    problem: 'Species identification from images, observations and genetic information is difficult',
    audience: ['Ecologists', 'Biodiversity researchers'],
    system: 'Species Evidence Cross-Check',
    solution:
      'Combine image, observation, habitat, morphology, location, and genetic evidence while preserving uncertainty and expert-review needs.',
    workflow: [
      'Record observation and location',
      'Compare morphology and habitat',
      'Link genetic evidence',
      'Prepare expert confirmation',
    ],
    route: '/one-health',
    action: 'Open One Health Evidence',
    icon: Fingerprint,
  },
  {
    id: 129,
    problem: 'Biological research papers are difficult to search, compare and connect',
    audience: ['Students', 'Scientists'],
    system: 'Cross-Discipline Research Navigator',
    solution:
      'Build a searchable evidence map for question, method, population, organism, data type, finding, limitation, citation, and related disciplines.',
    workflow: [
      'Define the research question',
      'Extract method and finding',
      'Compare limitations and evidence',
      'Connect related disciplines',
    ],
    route: '/library',
    action: 'Open Reference Library',
    icon: BookOpen,
  },
  {
    id: 130,
    problem: 'Research workflows are difficult to reproduce across environments and versions',
    audience: ['Research teams'],
    system: 'Reproducible Computational Workflow',
    solution:
      'Document software, container, dependencies, dataset version, parameters, code commit, environment, outputs, and rerun instructions.',
    workflow: [
      'Record environment and dependencies',
      'Pin data and code versions',
      'Capture parameters and outputs',
      'Prepare a rerun checklist',
    ],
    route: '/laboratory-research',
    action: 'Open Reproducibility Systems',
    icon: GitBranch,
  },
];

const AUDIENCES: Array<'All' | BioinformaticsAudience> = [
  'All',
  'Bioinformaticians',
  'Computational biologists',
  'Molecular biologists',
  'Research institutions',
  'Laboratory researchers',
  'Genomics researchers',
  'Students',
  'Researchers',
  'Ecologists',
  'Biodiversity researchers',
  'Scientists',
  'Research teams',
];

export const BioinformaticsHubPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [audience, setAudience] = useState<'All' | BioinformaticsAudience>('All');

  const filteredSystems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return BIOINFORMATICS_SYSTEMS.filter((system) => {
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
            'Bioinformatics',
            'Computational Biology',
            'Biological Data',
          ]}
        />
        <h1 className="text-3xl sm:text-4xl font-bold text-balance" style={{ color: 'var(--text-primary)' }}>
          Bioinformatics, Computational Biology &amp; Biological Data
        </h1>
        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Connect biology, computer science, mathematics, AI, and statistics through secure
          sequencing, pattern discovery, protein analysis, data integration, imaging, expression,
          species identification, research navigation, and reproducible workflows.
        </p>
      </div>

      <section className="rounded-xl border p-6 sm:p-8" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}>
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-6 h-6 shrink-0" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
          <div className="space-y-2">
            <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              Biomedical discovery data challenges
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Biomedical discovery depends on secure data storage, data quality, multi-omics
              integration, reproducibility, version control, and sharing between research teams.
              These concerns become more important as datasets grow and analysis workflows become
              increasingly computational.
            </p>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              ApexBioma supports workflow organization and learning. It does not execute validated
              genomic pipelines, claim biological discoveries, or replace institutional data governance.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-5" aria-labelledby="bioinformatics-pillars-heading">
        <div className="space-y-2">
          <h2 id="bioinformatics-pillars-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Computational biology pillars
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Reliable biological analysis requires governed data, transparent methods, quality
            control, reproducible environments, and clear evidence.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            ['Secure data', 'Storage, access, backups'],
            ['Data quality', 'Metadata, validation, provenance'],
            ['Multi-omics', 'Format and identifier integration'],
            ['Reproducibility', 'Versions, environments, reruns'],
            ['Evidence sharing', 'Methods, findings, limitations'],
          ].map(([title, text]) => (
            <SurfaceCard key={title} className="space-y-2">
              <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{title}</h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{text}</p>
            </SurfaceCard>
          ))}
        </div>
      </section>

      <section className="space-y-5" aria-labelledby="bioinformatics-filter-heading">
        <div className="space-y-2">
          <h2 id="bioinformatics-filter-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Find a bioinformatics system
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Filter by audience or search a DNA, protein, imaging, expression, dataset, or reproducibility challenge.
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
              placeholder="Search DNA, proteins, datasets..."
              aria-label="Search bioinformatics systems"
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
            onChange={(event) => setAudience(event.target.value as 'All' | BioinformaticsAudience)}
            aria-label="Filter by bioinformatics audience"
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

      <section className="space-y-5" aria-labelledby="bioinformatics-systems-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="bioinformatics-systems-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            10 Bioinformatics Systems
          </h2>
          <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Showing {filteredSystems.length} of {BIOINFORMATICS_SYSTEMS.length}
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
              Computational evidence boundary
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              ApexBioma supports workflow organization and educational explanation. It does not
              execute production pipelines, claim biological discoveries, validate AI predictions,
              or replace institutional data governance and qualified computational review.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
