import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Check,
  Compass,
  Copy,
  Crosshair,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Focus,
  Ghost,
  GitCompare,
  HelpCircle,
  Layers,
  Link2,
  Scissors,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  AnatomicalStructureRecord,
  AnatomyExplanationLevel,
  SectionPlaneType,
} from '../../utils/anatomyLogic';
import { ANATOMICAL_STRUCTURES } from '../../data/anatomyStructures';
import { ANATOMY_EXPLORER_SUPPLEMENTS } from '../../data/anatomyExplorerEnhancements';
import {
  formatReviewStatusLabel,
  resolveSourceCitations,
} from '../../data/knowledgeRepository';
import { saveStudyNote } from '../../utils/knowledgeRetrieval';
import { OrganThumbnailPreview, type SpecimenThumbnailVariant } from './OrganThumbnailPreview';

type DossierTabId = 'overview' | 'relations' | 'neurovascular' | 'clinical' | 'sources';

interface AnatomyInfoPanelProps {
  record: AnatomicalStructureRecord | null;
  rawMeshName: string | null;
  selectedSubPartId?: string | null;
  onSelectSubPart?: (subPartId: string | null) => void;
  explanationLevel: AnatomyExplanationLevel;
  onChangeLevel: (level: AnatomyExplanationLevel) => void;
  isHidden: boolean;
  isIsolated: boolean;
  contextDimMode?: boolean;
  sectionPlane: SectionPlaneType;
  explodeFactor: number;
  onToggleHide: () => void;
  onToggleIsolate: () => void;
  onToggleContextDim?: () => void;
  onFocusCamera?: () => void;
  onSliceRecommended?: (plane: Exclude<SectionPlaneType, 'none'>, offset: number) => void;
  onSelectViewPreset: (preset: Exclude<SpecimenThumbnailVariant, 'callout'>) => void;
  onBindRawMesh: (meshName: string, structureId: string) => void;
  onAskAboutStructure?: (initialPrompt?: string) => void;
  nextStructure?: AnatomicalStructureRecord | null;
  onSelectStructure?: (structureId: string) => void;
  isDemoCalibration: boolean;
}

const InfoField: React.FC<{
  label: string;
  value: string;
}> = ({ label, value }) => (
  <div className="py-2.5 border-b border-white/[0.06] last:border-b-0">
    <dt className="text-[11px] font-medium tracking-wide text-[#7E8C9B] uppercase">
      {label}
    </dt>
    <dd className="mt-1 text-xs leading-relaxed text-[#D8E1EB]">{value}</dd>
  </div>
);

export const AnatomyInfoPanel: React.FC<AnatomyInfoPanelProps> = ({
  record,
  rawMeshName,
  selectedSubPartId,
  onSelectSubPart,
  explanationLevel,
  onChangeLevel,
  isHidden,
  isIsolated,
  contextDimMode = false,
  sectionPlane,
  explodeFactor,
  onToggleHide,
  onToggleIsolate,
  onToggleContextDim,
  onFocusCamera,
  onSliceRecommended,
  onSelectViewPreset,
  onBindRawMesh,
  onAskAboutStructure,
  nextStructure,
  onSelectStructure,
  isDemoCalibration,
}) => {
  const [savedStructureId, setSavedStructureId] = useState<string | null>(null);
  const [copiedFma, setCopiedFma] = useState(false);
  const [activeTab, setActiveTab] = useState<DossierTabId>('overview');

  useEffect(() => {
    setCopiedFma(false);
  }, [record?.id]);

  const activeViewVariant: Exclude<SpecimenThumbnailVariant, 'callout'> = isIsolated
    ? 'isolated'
    : sectionPlane !== 'none'
    ? 'section'
    : explodeFactor > 0.1
    ? 'exploded'
    : 'in-situ';

  const handleCopyFma = async (fmaId: string) => {
    try {
      await navigator.clipboard.writeText(fmaId);
      setCopiedFma(true);
      window.setTimeout(() => setCopiedFma(false), 1800);
    } catch {
      // Clipboard API may be blocked in restricted contexts
    }
  };

  const handleSaveToNotes = () => {
    if (!record) return;
    const depth = explanationLevel === 'beginner' ? record.beginner : record.medical;
    const resolvedCitations = resolveSourceCitations(record.provenance.citations);
    saveStudyNote({
      id: `atlas-${record.id}-${explanationLevel}`,
      createdAt: new Date().toISOString(),
      title: `${record.commonName} (${record.latinName})`,
      tutorMode: 'human-anatomy',
      level: explanationLevel === 'beginner' ? 'beginner' : 'medical-student',
      language: 'en',
      structureId: record.id,
      notes: [
        depth.summary,
        `Location: ${record.location}`,
        `Blood Supply: ${depth.bloodSupply}`,
        `Nerve Supply: ${depth.nerveSupply}`,
        `Clinical Anatomy: ${depth.clinicalAnatomy}`,
      ],
      sources:
        resolvedCitations.length > 0
          ? resolvedCitations.map((c) => ({
              title: `${c.source.title} (${c.section})`,
              publisher: c.source.publisher,
              url: c.source.url,
            }))
          : [
              {
                title: `JeevaAtlas Reviewed Record (${record.fmaId})`,
                publisher: 'Foundational Model of Anatomy / ApexBioma Editorial Audit',
                url: 'https://openstax.org/details/books/anatomy-and-physiology-2e',
              },
            ],
    });
    setSavedStructureId(record.id);
    window.setTimeout(() => {
      setSavedStructureId((cur) => (cur === record.id ? null : cur));
    }, 2400);
  };

  const viewTiles: Array<{ id: Exclude<SpecimenThumbnailVariant, 'callout'>; label: string }> = [
    { id: 'in-situ', label: 'In-Situ' },
    { id: 'isolated', label: 'Isolated' },
    { id: 'section', label: 'Section' },
    { id: 'exploded', label: 'Exploded' },
  ];

  const dossierTabs: Array<{ id: DossierTabId; label: string }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'relations', label: 'Relations' },
    { id: 'neurovascular', label: 'Vessels' },
    { id: 'clinical', label: 'Clinical' },
    { id: 'sources', label: 'Sources' },
  ];

  const supplement = record ? ANATOMY_EXPLORER_SUPPLEMENTS[record.id] : undefined;
  const activeSubPart =
    supplement?.subParts.find((sp) => sp.id === selectedSubPartId) ?? null;

  return (
    <div className="flex flex-col h-full bg-[#111519] text-[#E6EDF5] border-l border-white/[0.08]">
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {record ? (
          <>
            {/* Organ Title + System + Quick Action Buttons */}
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-xl font-bold text-white tracking-tight leading-tight">
                    {record.commonName}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-[#8D9AA8] mt-1">
                    <span className="capitalize">{record.systemId} System</span>
                    <span aria-hidden="true">·</span>
                    <span className="italic text-[#d62828ff]">{record.latinName}</span>
                    <button
                      type="button"
                      onClick={() => handleCopyFma(record.fmaId)}
                      title="Copy FMA ontology identifier"
                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/[0.06] hover:bg-white/[0.12] font-mono text-[10px] text-[#CBD5E1] cursor-pointer"
                    >
                      <span>{record.fmaId}</span>
                      {copiedFma ? (
                        <Check className="w-2.5 h-2.5 text-[#5EEAD4]" aria-hidden="true" />
                      ) : (
                        <Copy className="w-2.5 h-2.5 text-[#7E8C9B]" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {onFocusCamera && (
                    <button
                      type="button"
                      onClick={onFocusCamera}
                      title="Focus 3D camera on structure"
                      aria-label="Focus 3D camera on structure"
                      className="min-w-[28px] min-h-[28px] p-1.5 rounded-lg border bg-[#171C22] border-white/[0.08] text-[#9BA8B6] hover:text-white hover:border-[#d62828ff]/60 cursor-pointer transition-colors"
                    >
                      <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                  {onToggleContextDim && (
                    <button
                      type="button"
                      onClick={onToggleContextDim}
                      aria-pressed={contextDimMode}
                      title={
                        contextDimMode
                          ? 'Restore full opacity of surrounding organs'
                          : 'Ghost surrounding organs to focus in-situ'
                      }
                      aria-label="Ghost surrounding organs"
                      className={`min-w-[28px] min-h-[28px] p-1.5 rounded-lg border cursor-pointer transition-colors ${
                        contextDimMode
                          ? 'bg-[#d62828ff]/20 border-[#d62828ff] text-[#5EEAD4]'
                          : 'bg-[#171C22] border-white/[0.08] text-[#9BA8B6] hover:text-white hover:border-white/20'
                      }`}
                    >
                      <Ghost className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onToggleIsolate}
                    aria-pressed={isIsolated}
                    title={isIsolated ? 'Exit isolation' : 'Isolate structure'}
                    aria-label={isIsolated ? 'Exit isolation' : 'Isolate structure'}
                    className={`min-w-[28px] min-h-[28px] p-1.5 rounded-lg border cursor-pointer transition-colors ${
                      isIsolated
                        ? 'bg-[#d62828ff]/20 border-[#d62828ff] text-[#d62828ff]'
                        : 'bg-[#171C22] border-white/[0.08] text-[#9BA8B6] hover:text-white hover:border-white/20'
                    }`}
                  >
                    <Focus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={onToggleHide}
                    aria-pressed={isHidden}
                    title={isHidden ? 'Show structure' : 'Hide structure'}
                    aria-label={isHidden ? 'Show structure' : 'Hide structure'}
                    className={`min-w-[28px] min-h-[28px] p-1.5 rounded-lg border cursor-pointer transition-colors ${
                      isHidden
                        ? 'bg-rose-500/15 border-rose-400/50 text-rose-300'
                        : 'bg-[#171C22] border-white/[0.08] text-[#9BA8B6] hover:text-white hover:border-white/20'
                    }`}
                  >
                    {isHidden ? (
                      <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {/* Active Sub-Part Feedback Chip if a specific organ sub-mesh was picked */}
              {activeSubPart && (
                <div
                  data-testid="active-subpart-banner"
                  className="rounded-lg bg-[#0E2427] border border-[#d62828ff]/50 px-2.5 py-2 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#5EEAD4]">
                      Sub-Part: {activeSubPart.label}
                    </span>
                    {onSelectSubPart && (
                      <button
                        type="button"
                        onClick={() => onSelectSubPart(null)}
                        aria-label="Clear sub-part highlight"
                        className="p-0.5 rounded text-[#8D9AA8] hover:text-white cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  {activeSubPart.fmaTerm && (
                    <div className="text-[10px] italic text-[#9BA8B6]">{activeSubPart.fmaTerm}</div>
                  )}
                  <p className="text-[11px] text-[#D8E1EB] leading-relaxed">
                    {activeSubPart.note}
                  </p>
                </div>
              )}

              {/* 4 Specimen View Thumbnails (In-Situ, Isolated, Section, Exploded) */}
              <div className="grid grid-cols-4 gap-2" role="group" aria-label="Specimen view modes">
                {viewTiles.map((tile) => {
                  const active = activeViewVariant === tile.id;
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={() => onSelectViewPreset(tile.id)}
                      aria-pressed={active}
                      className={`group relative rounded-lg overflow-hidden border bg-[#0A0E12] text-left cursor-pointer transition-all ${
                        active
                          ? 'border-[#d62828ff] ring-1 ring-[#d62828ff]/40'
                          : 'border-white/[0.1] hover:border-white/30'
                      }`}
                    >
                      <div className="aspect-[112/64] w-full">
                        <OrganThumbnailPreview structureId={record.id} variant={tile.id} />
                      </div>
                      <div
                        className={`px-1.5 py-1 text-[10px] font-medium text-center border-t border-white/[0.06] ${
                          active ? 'text-[#5EEAD4] bg-[#102629]' : 'text-[#9BA8B6] bg-[#0D1116]'
                        }`}
                      >
                        {tile.label}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Beginner / Medical Student Depth Switcher */}
              <div
                role="tablist"
                aria-label="Explanation level"
                className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#0B0E12] border border-white/[0.08]"
              >
                {(
                  [
                    { id: 'beginner', label: 'Beginner Mode' },
                    { id: 'medical', label: 'Medical Student' },
                  ] as const
                ).map((tab) => {
                  const selected = explanationLevel === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => onChangeLevel(tab.id)}
                      className={`py-1.5 px-2 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                        selected
                          ? 'bg-[#19222B] text-white border border-white/[0.12]'
                          : 'text-[#8D9AA8] hover:text-white border border-transparent'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Trilingual Nomenclature Strip */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-[#0D1116] border border-white/[0.07] px-2.5 py-1.5">
                  <div className="text-[10px] text-[#7E8C9B]">Sinhala</div>
                  <div className="font-semibold text-[#E2E8F0] mt-0.5 truncate">
                    {record.sinhalaName}
                  </div>
                </div>
                <div className="rounded-lg bg-[#0D1116] border border-white/[0.07] px-2.5 py-1.5">
                  <div className="text-[10px] text-[#7E8C9B]">Tamil</div>
                  <div className="font-semibold text-[#E2E8F0] mt-0.5 truncate">
                    {record.tamilName}
                  </div>
                </div>
              </div>
            </div>

            {(() => {
              const depth = explanationLevel === 'beginner' ? record.beginner : record.medical;
              const noteSaved = savedStructureId === record.id;
              const resolvedCitations = resolveSourceCitations(record.provenance.citations);

              return (
                <>
                  {/* Interactive Sub-Structures Selector */}
                  {supplement && supplement.subParts.length > 0 && onSelectSubPart && (
                    <div className="rounded-xl bg-[#0D1116] border border-white/[0.08] p-2.5 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[#CBD5E1] flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5 text-[#d62828ff]" aria-hidden="true" />
                          <span>Anatomical Sub-Parts ({supplement.subParts.length})</span>
                        </span>
                        {onSliceRecommended && (
                          <button
                            type="button"
                            onClick={() =>
                              onSliceRecommended(
                                supplement.recommendedSectionPlane,
                                supplement.recommendedSectionOffset
                              )
                            }
                            className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#5EEAD4] hover:underline cursor-pointer"
                          >
                            <Scissors className="w-3 h-3" aria-hidden="true" />
                            <span>Slice {supplement.recommendedSectionPlane}</span>
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1 max-h-[96px] overflow-y-auto pr-0.5">
                        {supplement.subParts.map((sp) => {
                          const isSpActive = selectedSubPartId === sp.id;
                          return (
                            <button
                              key={sp.id}
                              type="button"
                              onClick={() => onSelectSubPart(isSpActive ? null : sp.id)}
                              aria-pressed={isSpActive}
                              className={`px-2 py-0.5 rounded-md text-[10.5px] font-medium border cursor-pointer transition-colors ${
                                isSpActive
                                  ? 'bg-[#102629] border-[#d62828ff] text-[#5EEAD4]'
                                  : 'bg-[#151B22] border-white/[0.08] text-[#CBD5E1] hover:border-white/25 hover:text-white'
                              }`}
                            >
                              {sp.label}
                              {sp.isInternal ? ' · Internal' : ''}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Structured Dossier Navigation Tabs */}
                  <div className="rounded-xl bg-[#0D1116] border border-white/[0.08] overflow-hidden">
                    <div
                      role="tablist"
                      aria-label="Detailed anatomical dossier sections"
                      className="grid grid-cols-5 gap-1 p-1 border-b border-white/[0.06] bg-[#0A0D11]"
                    >
                      {dossierTabs.map((tab) => {
                        const isCurrent = activeTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={isCurrent}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-1.5 py-1.5 rounded-md text-[11px] font-semibold text-center whitespace-nowrap cursor-pointer transition-colors ${
                              isCurrent
                                ? 'bg-[#d62828ff] text-[#041312]'
                                : 'text-[#9BA8B6] hover:text-white hover:bg-white/[0.04]'
                            }`}
                          >
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>

                    <div className="p-3.5 space-y-3" role="tabpanel">
                      {activeTab === 'overview' && (
                        <>
                          <p className="text-[13px] text-[#CBD5E1] leading-relaxed">
                            {depth.summary}
                          </p>

                          {supplement && (
                            <div className="grid grid-cols-1 gap-2 rounded-lg bg-[#12171E] border border-white/[0.07] p-2.5 text-[11px]">
                              <div>
                                <span className="text-[#7E8C9B] font-semibold uppercase tracking-wide text-[10px]">
                                  Landmarks &amp; Levels:{' '}
                                </span>
                                <span className="text-[#E2E8F0]">
                                  {supplement.vertebralOrLandmarks}
                                </span>
                              </div>
                              <div>
                                <span className="text-[#7E8C9B] font-semibold uppercase tracking-wide text-[10px]">
                                  Morphometry:{' '}
                                </span>
                                <span className="text-[#E2E8F0]">
                                  {supplement.typicalMeasurements}
                                </span>
                              </div>
                            </div>
                          )}

                          <div className="py-2 border-y border-white/[0.06]">
                            <h3 className="text-[11px] font-medium tracking-wide text-[#7E8C9B] uppercase">
                              Main Functions
                            </h3>
                            <ul className="mt-1.5 space-y-1 text-xs text-[#D8E1EB]">
                              {depth.mainFunctions.map((fn) => (
                                <li key={fn} className="leading-relaxed">
                                  · {fn}
                                </li>
                              ))}
                            </ul>
                          </div>

                          <dl>
                            <InfoField label="Anatomical Location" value={record.location} />
                            <InfoField label="Anatomical Classification" value={record.classification} />
                          </dl>
                        </>
                      )}

                      {activeTab === 'relations' && (
                        <>
                          <dl>
                            <InfoField label="External Features" value={depth.externalFeatures} />
                            <InfoField label="Internal Features" value={depth.internalFeatures} />
                            <InfoField label="Anatomical Relations" value={depth.anatomicalRelations} />
                          </dl>

                          {supplement && supplement.neighborIds.length > 0 && onSelectStructure && (
                            <div className="pt-2 border-t border-white/[0.06] space-y-2">
                              <div className="text-[11px] font-semibold text-[#8D9AA8] flex items-center gap-1.5">
                                <Compass className="w-3.5 h-3.5 text-[#d62828ff]" aria-hidden="true" />
                                <span>Adjacent Structures (Click to Inspect)</span>
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {supplement.neighborIds.map((nid) => {
                                  const neighbor = ANATOMICAL_STRUCTURES.find((s) => s.id === nid);
                                  if (!neighbor) return null;
                                  return (
                                    <button
                                      key={nid}
                                      type="button"
                                      onClick={() => onSelectStructure(nid)}
                                      className="px-2.5 py-1 rounded-lg bg-[#151B22] border border-white/[0.08] hover:border-[#d62828ff]/70 text-[11px] font-medium text-[#E2E8F0] hover:text-[#5EEAD4] cursor-pointer transition-colors"
                                    >
                                      {neighbor.commonName}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </>
                      )}

                      {activeTab === 'neurovascular' && (
                        <dl>
                          <InfoField label="Blood Supply (Arterial)" value={depth.bloodSupply} />
                          <InfoField label="Venous Drainage" value={depth.venousDrainage} />
                          <InfoField label="Nerve Supply (Innervation)" value={depth.nerveSupply} />
                        </dl>
                      )}

                      {activeTab === 'clinical' && (
                        <dl>
                          <InfoField label="Clinical Anatomy" value={depth.clinicalAnatomy} />
                          <InfoField label="Histology" value={depth.histology} />
                          <InfoField label="Embryological Information" value={depth.embryology} />
                        </dl>
                      )}

                      {activeTab === 'sources' && (
                        <div className="space-y-3 text-xs">
                          <div className="rounded-lg bg-[#0F181D] border border-[#d62828ff]/35 p-3 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 font-semibold text-[#5EEAD4]">
                                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                                <span>Source Traceability &amp; Review Process</span>
                              </div>
                              <span className="font-mono text-[10px] text-[#8D9AA8]">
                                Reviewed {record.provenance.review.lastReviewedAt}
                              </span>
                            </div>

                            <div className="text-[11px] text-[#CBD5E1] space-y-1 leading-relaxed">
                              <div>
                                <span className="text-[#7E8C9B]">Status: </span>
                                <span className="font-medium text-white">
                                  {formatReviewStatusLabel(record.provenance.review.status)}
                                </span>
                              </div>
                              <div>
                                <span className="text-[#7E8C9B]">Audit Role: </span>
                                <span>{record.provenance.review.reviewedByRole}</span>
                              </div>
                              <div>
                                <span className="text-[#7E8C9B]">Process: </span>
                                <span>{record.provenance.review.reviewProcess}</span>
                              </div>
                              <div className="text-[10px] text-[#7E8C9B] font-mono">
                                Next scheduled review: {record.provenance.review.nextReviewDue}
                              </div>
                            </div>

                            {resolvedCitations.length > 0 && (
                              <ul className="pt-2 border-t border-white/[0.06] space-y-2">
                                {resolvedCitations.map((citation) => (
                                  <li
                                    key={`${citation.sourceId}-${citation.section}`}
                                    className="flex items-start justify-between gap-2 text-[11px]"
                                  >
                                    <div className="min-w-0">
                                      <div className="font-medium text-white">
                                        {citation.source.title}
                                      </div>
                                      <div className="text-[#8D9AA8]">
                                        {citation.section} · {citation.source.publisher}
                                      </div>
                                    </div>
                                    <a
                                      href={citation.source.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 min-h-[24px] py-0.5 font-medium text-[#5EEAD4] hover:underline shrink-0"
                                    >
                                      <span>Verify Source</span>
                                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                    </a>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>

                          {/* Warm-Amber Supplementary AI Study Aid Card */}
                          <div className="rounded-xl border border-amber-500/35 bg-[#19140C] p-3 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Supplementary AI Study Aid</span>
                              </div>
                              {noteSaved && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5EEAD4]">
                                  <Check className="w-3 h-3" aria-hidden="true" />
                                  Saved to Notes
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-amber-100/80 leading-relaxed">
                              AI outputs are unreviewed study drafts—use the reviewed dossier and cited sources above as primary authority.
                            </p>

                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  onAskAboutStructure?.(
                                    `Explain the clinical anatomy, common pathology correlations, and surface examination landmarks of ${record.commonName} (${record.latinName}).`
                                  )
                                }
                                className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#14191F] border border-white/[0.08] hover:border-[#d62828ff]/60 text-xs font-medium text-[#E2E8F0] cursor-pointer transition-colors"
                              >
                                <FileText className="w-3.5 h-3.5 text-[#9BA8B6] shrink-0" aria-hidden="true" />
                                <span className="truncate">Explain clinically</span>
                              </button>

                              <button
                                type="button"
                                onClick={handleSaveToNotes}
                                className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#14191F] border border-white/[0.08] hover:border-[#d62828ff]/60 text-xs font-medium text-[#E2E8F0] cursor-pointer transition-colors"
                              >
                                <BookOpen className="w-3.5 h-3.5 text-[#9BA8B6] shrink-0" aria-hidden="true" />
                                <span className="truncate">{noteSaved ? 'Saved!' : 'Add to notes'}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  onAskAboutStructure?.(
                                    `Compare the anatomical relations, blood supply, and structural organization of ${record.commonName} with its immediate neighboring organs.`
                                  )
                                }
                                className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#14191F] border border-white/[0.08] hover:border-[#d62828ff]/60 text-xs font-medium text-[#E2E8F0] cursor-pointer transition-colors"
                              >
                                <GitCompare className="w-3.5 h-3.5 text-[#9BA8B6] shrink-0" aria-hidden="true" />
                                <span className="truncate">Compare anatomy</span>
                              </button>

                              <Link
                                to="/academy/quizzes"
                                className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#14191F] border border-white/[0.08] hover:border-[#d62828ff]/60 text-xs font-medium text-[#E2E8F0] transition-colors"
                              >
                                <HelpCircle className="w-3.5 h-3.5 text-[#9BA8B6] shrink-0" aria-hidden="true" />
                                <span className="truncate">Quiz me</span>
                              </Link>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Persistent Compact Provenance & Quick Save Strip (always visible across tabs) */}
                  <div className="rounded-lg bg-[#0D1116] border border-[#d62828ff]/25 px-3 py-2 flex items-center justify-between gap-2 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setActiveTab('sources')}
                      className="inline-flex items-center gap-1.5 text-[#5EEAD4] hover:underline font-medium cursor-pointer text-left min-w-0"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        Reviewed {record.provenance.review.lastReviewedAt} ·{' '}
                        {resolvedCitations.length} verified sources
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveToNotes}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#CBD5E1] hover:text-white shrink-0 cursor-pointer"
                    >
                      {noteSaved ? (
                        <>
                          <Check className="w-3 h-3 text-[#5EEAD4]" aria-hidden="true" />
                          <span className="text-[#5EEAD4]">Saved</span>
                        </>
                      ) : (
                        <>
                          <BookOpen className="w-3 h-3 text-[#9BA8B6]" aria-hidden="true" />
                          <span>Save note</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Primary Clinical Teal CTA */}
                  {onAskAboutStructure && (
                    <button
                      type="button"
                      onClick={() => onAskAboutStructure()}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#d62828ff] hover:bg-[#d62828ff] text-[#041312] text-xs font-bold tracking-wide uppercase cursor-pointer transition-colors"
                    >
                      <Bot className="w-4 h-4" aria-hidden="true" />
                      <span>Open JeevaMind Tutor</span>
                    </button>
                  )}

                  {/* Honest Specimen Labeling Notice */}
                  {isDemoCalibration && (
                    <p className="text-[11px] text-[#8D9AA8] bg-[#0D1116] border border-white/[0.07] rounded-lg px-2.5 py-2 leading-relaxed">
                      Procedural anatomical reference model active. Import a local{' '}
                      <span className="text-[#CBD5E1] font-mono">.GLB</span> /{' '}
                      <span className="text-[#CBD5E1] font-mono">.glTF</span> scan via Import GLB for custom clinical meshes.
                    </p>
                  )}

                  {/* Next Path Sequential Step */}
                  {nextStructure && onSelectStructure && (
                    <div className="rounded-xl bg-[#0D1116] border border-white/[0.08] p-3 space-y-2">
                      <div className="text-[11px] font-semibold text-[#8D9AA8] flex items-center gap-1.5">
                        <ArrowRight className="w-3.5 h-3.5 text-[#d62828ff]" aria-hidden="true" />
                        <span>Next Path</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectStructure(nextStructure.id)}
                        className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#151B22] border border-white/[0.08] hover:border-[#d62828ff]/60 text-left cursor-pointer transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white truncate">
                            {nextStructure.commonName}
                          </div>
                          <div className="text-[10px] text-[#8D9AA8] truncate capitalize">
                            {nextStructure.systemId} · {nextStructure.latinName}
                          </div>
                        </div>
                        <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded bg-[#d62828ff]/15 text-[#5EEAD4] shrink-0">
                          Inspect
                        </span>
                      </button>
                    </div>
                  )}
                </>
              );
            })()}
          </>
        ) : rawMeshName ? (
          <div className="space-y-4">
            <div className="text-[11px] font-medium text-[#d62828ff] uppercase tracking-wide">
              Imported GLB Mesh · Unmapped Node
            </div>
            <h2 className="text-lg font-bold text-white break-all">{rawMeshName}</h2>
            <p className="text-xs text-[#9BA8B6] leading-relaxed">
              This 3D mesh identifier does not yet match a reviewed record in the active asset package. JeevaAtlas never guesses or fabricates anatomical facts for unrecognized meshes.
            </p>
            <div className="rounded-xl border border-white/[0.08] bg-[#0D1116] p-3 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                <Link2 className="w-4 h-4 text-[#d62828ff]" aria-hidden="true" />
                <span>Bind Mesh ID to Reviewed Record</span>
              </div>
              <label htmlFor="manual-mesh-bind" className="sr-only">
                Select reviewed anatomical record to bind to {rawMeshName}
              </label>
              <select
                id="manual-mesh-bind"
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) {
                    onBindRawMesh(rawMeshName, e.target.value);
                  }
                }}
                className="w-full rounded-lg border border-white/[0.1] bg-[#161C22] px-2.5 py-2 text-xs text-white"
              >
                <option value="">Choose an anatomical record...</option>
                {ANATOMICAL_STRUCTURES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.commonName} ({s.latinName} · {s.fmaId})
                  </option>
                ))}
              </select>
            </div>
          </div>
        ) : (
          <div className="py-12 text-center space-y-2">
            <h2 className="text-base font-semibold text-white">Select a 3D Structure</h2>
            <p className="text-xs text-[#8D9AA8] max-w-xs mx-auto leading-relaxed">
              Click any organ or skeletal landmark in the 3D laboratory stage, or choose a structure from the left directory.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
