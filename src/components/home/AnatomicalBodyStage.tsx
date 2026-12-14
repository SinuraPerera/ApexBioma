import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Compass, HeartPulse, MessageSquare } from 'lucide-react';
import { ANATOMICAL_STRUCTURES } from '../../data/anatomyStructures';
import { resolveSourceCitations } from '../../data/knowledgeRepository';
import { ResponsiveImage } from '../ui/Primitives';

interface BodyHotspot {
  structureId: string;
  label: string;
  xPercent: number;
  yPercent: number;
  metricValue: string;
  metricUnit: string;
  waveformPath: string;
}

const BODY_HOTSPOTS: BodyHotspot[] = [
  {
    structureId: 'heart',
    label: 'Heart',
    xPercent: 54,
    yPercent: 36,
    metricValue: '72',
    metricUnit: 'bpm model',
    waveformPath: 'M2 16 L14 16 L19 10 L23 22 L28 4 L33 26 L38 14 L44 16 L58 16 L63 11 L67 21 L72 5 L77 25 L82 15 L98 16',
  },
  {
    structureId: 'brain',
    label: 'Brain',
    xPercent: 50,
    yPercent: 12,
    metricValue: '10',
    metricUnit: 'Hz alpha',
    waveformPath: 'M2 15 Q10 6, 18 15 T34 15 T50 15 T66 15 T82 15 T98 15',
  },
  {
    structureId: 'lungs',
    label: 'Lungs',
    xPercent: 41,
    yPercent: 34,
    metricValue: '97.4',
    metricUnit: '% SpO₂',
    waveformPath: 'M2 22 C16 22, 22 6, 36 6 C50 6, 54 22, 68 22 C82 22, 86 8, 98 8',
  },
  {
    structureId: 'liver',
    label: 'Liver',
    xPercent: 43,
    yPercent: 47,
    metricValue: 'FMA',
    metricUnit: '7197',
    waveformPath: 'M2 18 L18 17 L30 12 L44 16 L58 10 L74 15 L88 13 L98 16',
  },
  {
    structureId: 'upper-limb-skeleton',
    label: 'Upper Limb',
    xPercent: 16,
    yPercent: 72,
    metricValue: '30',
    metricUnit: 'bones',
    waveformPath: 'M2 16 L20 16 L28 11 L38 19 L52 12 L68 18 L82 13 L98 16',
  },
];

export const AnatomicalBodyStage: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('heart');

  const activeHotspot =
    BODY_HOTSPOTS.find((h) => h.structureId === selectedId) ?? BODY_HOTSPOTS[0];

  const activeStructure = useMemo(
    () =>
      ANATOMICAL_STRUCTURES.find((s) => s.id === activeHotspot.structureId) ??
      ANATOMICAL_STRUCTURES[0],
    [activeHotspot.structureId]
  );

  const primaryCitation = useMemo(
    () => resolveSourceCitations(activeStructure.provenance.citations)[0],
    [activeStructure]
  );

  return (
    <section
      aria-label="Interactive anatomical reference figure"
      className="relative rounded-2xl bg-[#F4F7FB] dark:bg-[#102135] border border-[#E2E8F0] dark:border-[#1F354D] overflow-hidden flex flex-col justify-between"
    >
      {/* Top quiet specimen header */}
      <div className="relative z-10 flex items-center justify-between gap-2 px-5 pt-4 pb-1">
        <span className="text-xs font-semibold text-[#475569] dark:text-[#9FB1C5]">
          Interactive Anatomy Map
        </span>
        <Link
          to={`/anatomy/explorer?structure=${encodeURIComponent(activeStructure.id)}`}
          className="inline-flex items-center gap-1 min-h-[24px] text-xs font-semibold text-[#d62828ff] dark:text-[#f77f00ff] hover:underline whitespace-nowrap"
        >
          <span>Open 3D Explorer</span>
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* Central Alabaster Anatomical Figure + Interactive Hotspots */}
      <div className="relative flex items-center justify-center px-4 py-1">
        <div className="relative w-full max-w-[268px] aspect-[3/4] mx-auto">
          <ResponsiveImage
            src="/src/assets/images/clinical_anatomy_figure_1796207118252.jpg"
            alt="Clinical alabaster human anatomical reference figure with interactive organ pins"
            fallbackTitle="JeevaAtlas Human Anatomy"
            className="w-full h-full object-contain rounded-xl mix-blend-multiply dark:mix-blend-normal [mask-image:radial-gradient(ellipse_at_center,black_62%,transparent_98%)]"
          />

          {BODY_HOTSPOTS.map((spot) => {
            const selected = spot.structureId === activeHotspot.structureId;
            return (
              <button
                key={spot.structureId}
                type="button"
                onClick={() => setSelectedId(spot.structureId)}
                aria-label={`Inspect ${spot.label} anatomical details`}
                aria-pressed={selected}
                style={{ left: `${spot.xPercent}%`, top: `${spot.yPercent}%` }}
                className="group absolute -translate-x-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#d62828ff] rounded-full"
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center transition-transform duration-150 ${
                    selected
                      ? 'bg-white shadow-md scale-110 ring-2 ring-[#d62828ff]/45'
                      : 'bg-white/85 shadow-sm group-hover:scale-110'
                  }`}
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      selected ? 'bg-[#d62828ff]' : 'bg-[#E11D48]/85'
                    }`}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Selected Organ Card */}
      <div className="relative z-10 p-3.5 pt-1">
        <div
          data-testid="active-body-specimen-card"
          className="rounded-xl bg-white dark:bg-[#003049ff] border border-[#E2E8F0] dark:border-[#1F354D] p-3.5 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#eae2b7ff] dark:bg-[#162B43] text-[#d62828ff] dark:text-[#f77f00ff] flex items-center justify-center shrink-0">
                <HeartPulse className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-[#003049ff] dark:text-white truncate">
                  {activeStructure.commonName}
                </h3>
                <div className="text-[11px] text-[#475569] dark:text-[#A7B8CA] truncate">
                  {activeStructure.latinName} · {activeStructure.sinhalaName} · {activeStructure.tamilName}
                </div>
              </div>
            </div>

            {/* Mini crisp ECG / Physiology Sparkline */}
            <div className="flex items-center gap-2 shrink-0">
              <svg
                viewBox="0 0 100 30"
                className="w-20 h-7 text-[#1E293B] dark:text-[#f77f00ff]"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d={activeHotspot.waveformPath}
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="text-right font-mono tabular-nums">
                <div className="text-xs font-bold text-[#0F172A] dark:text-white">
                  {activeHotspot.metricValue}
                </div>
                <div className="text-[10px] text-[#475569] dark:text-[#A7B8CA]">
                  {activeHotspot.metricUnit}
                </div>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#475569] dark:text-[#B4C4D6] leading-relaxed line-clamp-2">
            {activeStructure.beginner.summary}
          </p>

          <div className="text-[11px] text-[#475569] dark:text-[#A7B8CA] truncate">
            {activeStructure.fmaId} · {primaryCitation?.source.title ?? 'OpenStax Anatomy & Physiology 2e'} · Reviewed {activeStructure.provenance.review.lastReviewedAt}
          </div>

          <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-[#1F354D]">
            <Link
              to={`/anatomy/explorer?structure=${encodeURIComponent(activeStructure.id)}`}
              className="inline-flex items-center gap-1.5 min-h-[24px] text-xs font-semibold text-[#d62828ff] dark:text-[#f77f00ff] hover:underline"
            >
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Inspect in 3D Explorer</span>
            </Link>
            <Link
              to={`/ai-assistant?structure=${encodeURIComponent(activeStructure.id)}`}
              className="inline-flex items-center gap-1.5 min-h-[24px] text-xs font-semibold text-[#0F172A] dark:text-white hover:underline"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#d62828ff]" aria-hidden="true" />
              <span>Ask JeevaMind</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
