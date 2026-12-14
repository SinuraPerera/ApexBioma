import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, ExternalLink, Search, ShieldAlert } from 'lucide-react';
import { ANATOMICAL_ASSET_REGISTRY } from '../data/anatomyData';
import {
  AI_NON_AUTHORITY_POLICY,
  CURATED_SOURCES,
  EDITORIAL_REVIEW_WORKFLOW,
  PRODUCT_SCOPE_BOUNDARY,
  formatReviewStatusLabel,
} from '../data/knowledgeRepository';
import {
  auditKnowledgeProvenance,
  searchCuratedRepository,
} from '../utils/knowledgeRetrieval';
import {
  EmptyState,
  InfoPanel,
  MetadataRow,
  SurfaceCard,
  TextInput,
} from '../components/ui/Primitives';

export const LibraryPage: React.FC = () => {
  const [repoQuery, setRepoQuery] = useState('');
  const [selectedSourceId, setSelectedSourceId] = useState('all');

  const provenanceAudit = useMemo(() => auditKnowledgeProvenance(), []);
  const curatedEntries = useMemo(
    () =>
      searchCuratedRepository({
        query: repoQuery,
        sourceId: selectedSourceId,
      }),
    [repoQuery, selectedSourceId]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <header className="max-w-3xl space-y-2">
        <MetadataRow
          items={[
            'Curated Educational Repository',
            `${CURATED_SOURCES.length} Verified Sources`,
            provenanceAudit.healthy ? '0 Unresolved Citations' : 'Audit Pending',
          ]}
        />
        <h1 className="text-3xl font-bold text-[#003049ff] dark:text-white">
          Scientific Reference Library &amp; Asset Registry
        </h1>
        <p className="text-base text-[#64748B] dark:text-[#9FB1C5]">
          ApexBioma anchors JeevaMind, JeevaBio, JeevaAcademy, and JeevaAtlas in transparent, reviewed educational sources with explicit publishers, publication dates, licenses, and URLs.
        </p>
      </header>

      <InfoPanel title="AI Non-Authority, WHO Guidance & Scope Boundary" tone="warning">
        <div className="flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold">{PRODUCT_SCOPE_BOUNDARY}</p>
            <p>{AI_NON_AUTHORITY_POLICY}</p>
          </div>
        </div>
      </InfoPanel>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold text-[#003049ff] dark:text-white">
            Editorial Review Process
          </h2>
          <Link to="/admin" className="inline-flex items-center min-h-[24px] text-sm font-medium text-[#d62828ff] dark:text-[#f77f00ff] hover:underline">
            Open Governance Audit →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {EDITORIAL_REVIEW_WORKFLOW.map((stage) => (
            <SurfaceCard key={stage.step} className="space-y-1.5">
              <div className="font-mono text-xs font-bold text-[#d62828ff] dark:text-[#f77f00ff]">
                STAGE {stage.step}
              </div>
              <h3 className="text-sm font-semibold text-[#003049ff] dark:text-white">
                {stage.title}
              </h3>
              <p className="text-xs text-[#64748B] dark:text-[#9FB1C5] leading-relaxed">
                {stage.detail}
              </p>
            </SurfaceCard>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-[#003049ff] dark:text-white">
              Searchable Curated Knowledge Entries ({curatedEntries.length})
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#9FB1C5]">
              Every JeevaMind Tutor response retrieves directly from these source-cited entries before generating educational explanations.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="library-source-filter" className="sr-only">
              Filter by source reference
            </label>
            <select
              id="library-source-filter"
              value={selectedSourceId}
              onChange={(e) => setSelectedSourceId(e.target.value)}
              className="rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-white dark:bg-[#102135] px-3 py-2 text-xs text-[#003049ff] dark:text-[#eae2b7ff]"
            >
              <option value="all">All Verified Sources ({CURATED_SOURCES.length})</option>
              {CURATED_SOURCES.map((src) => (
                <option key={src.id} value={src.id}>
                  {src.title}
                </option>
              ))}
            </select>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <TextInput
                id="library-knowledge-search"
                value={repoQuery}
                onChange={(e) => setRepoQuery(e.target.value)}
                placeholder="Search concepts (e.g., Bohr, ADME, Rubisco)..."
                className="pl-8 sm:w-64 text-xs"
              />
            </div>
          </div>
        </div>

        {curatedEntries.length === 0 ? (
          <EmptyState
            title="No Curated Entries Matched"
            description="Try a broader biological term or clear the selected primary source filter."
            action={
              <button
                type="button"
                onClick={() => {
                  setRepoQuery('');
                  setSelectedSourceId('all');
                }}
                className="px-4 py-2 rounded-lg bg-[#d62828ff] text-white text-xs font-semibold cursor-pointer"
              >
                Reset Filter
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {curatedEntries.map((entry) => {
              const primaryMode = entry.modes[0] ?? 'general-biology';
              return (
                <SurfaceCard key={entry.id} className="space-y-2.5 flex flex-col justify-between">
                  <div className="space-y-2">
                    <MetadataRow
                      items={[
                        formatReviewStatusLabel(entry.reviewStatus),
                        `Reviewed ${entry.lastReviewedAt}`,
                      ]}
                    />
                    <h3 className="text-base font-semibold text-[#003049ff] dark:text-white">
                      {entry.title}
                    </h3>
                    <p className="text-xs text-[#475569] dark:text-[#9FB1C5] leading-relaxed">
                      {entry.reviewedSummary}
                    </p>
                    <div className="text-[11px] font-mono text-[#64748B] dark:text-[#9FB1C5]">
                      {entry.source.title} · {entry.sectionReference}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E3EAF0] dark:border-[#1F354D]">
                    <Link
                      to={`/ai-assistant?mode=${primaryMode}&q=${encodeURIComponent(`Explain ${entry.title}`)}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#d62828ff] dark:text-[#f77f00ff] hover:underline"
                    >
                      <Bot className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Study with JeevaMind Tutor</span>
                    </Link>
                    <a
                      href={entry.source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] dark:text-[#9FB1C5] hover:underline"
                    >
                      <span>Source</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                </SurfaceCard>
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-[#003049ff] dark:text-white">
            Curated Educational Sources ({CURATED_SOURCES.length})
          </h2>
          <Link to="/ai-assistant" className="inline-flex items-center min-h-[24px] text-sm font-medium text-[#d62828ff] dark:text-[#f77f00ff] hover:underline">
            Ask JeevaMind Tutor
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {CURATED_SOURCES.map((src) => (
            <SurfaceCard key={src.id} className="space-y-2.5">
              <MetadataRow
                items={[
                  src.license,
                  `Published ${src.publicationDate}`,
                  formatReviewStatusLabel(src.reviewStatus),
                  `Checked ${src.lastChecked}`,
                ]}
              />
              <h3 className="text-base sm:text-lg font-semibold text-[#003049ff] dark:text-white">
                {src.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#475569] dark:text-[#9FB1C5]">
                {src.publisher} — {src.editionOrSection}
              </p>
              <a
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center min-h-[24px] gap-1.5 text-xs font-medium text-[#d62828ff] dark:text-[#f77f00ff] hover:underline"
              >
                <span>{src.url}</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </SurfaceCard>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-[#003049ff] dark:text-white">
            3D Anatomical Asset Registry
          </h2>
          <Link to="/anatomy/explorer" className="inline-flex items-center min-h-[24px] text-sm font-medium text-[#d62828ff] dark:text-[#f77f00ff] hover:underline">
            Open 3D Explorer
          </Link>
        </div>

        <SurfaceCard className="p-0 overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E3EAF0] dark:border-[#1F354D] text-xs text-[#64748B] dark:text-[#9FB1C5]">
                <th className="py-3 px-4 font-semibold">Asset</th>
                <th className="py-3 px-4 font-semibold">Format</th>
                <th className="py-3 px-4 font-semibold">Mapped Meshes</th>
                <th className="py-3 px-4 font-semibold">License</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3EAF0] dark:divide-[#1F354D]">
              {ANATOMICAL_ASSET_REGISTRY.map((item) => (
                <tr key={item.id}>
                  <td className="py-3.5 px-4 font-medium text-[#003049ff] dark:text-white">
                    {item.title}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs">{item.fileFormat}</td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-xs">
                    {item.meshMappings.length}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-[#64748B] dark:text-[#9FB1C5]">
                    {item.license}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </SurfaceCard>
      </section>
    </div>
  );
};
