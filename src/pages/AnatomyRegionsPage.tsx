import React from 'react';
import { Link } from 'react-router-dom';
import { ANATOMY_REGIONS } from '../data/anatomyData';
import { useI18n } from '../i18n';
import { Button, MetadataRow, SurfaceCard } from '../components/ui/Primitives';

export const AnatomyRegionsPage: React.FC = () => {
  const { t } = useI18n();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <MetadataRow items={['JeevaAtlas', 'Topographic Navigation', '7 Regions']} />
          <h1 className="text-3xl font-bold text-[#003049ff] dark:text-white">
            {t.anatomy.regionsTitle}
          </h1>
          <p className="text-sm text-[#64748B] dark:text-[#9FB1C5]">
            Regional anatomy organizes surface landmarks, vasculature, and viscera by clinical body compartment.
          </p>
        </div>
        <Link to="/anatomy/explorer">
          <Button variant="primary" size="md">Open in 3D Explorer</Button>
        </Link>
      </div>

      <div className="rounded-xl border border-[#E3EAF0] dark:border-[#1F354D] bg-white dark:bg-[#102135] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B] dark:text-[#9FB1C5]">
        <span>
          Anchored to <strong className="text-[#003049ff] dark:text-white">UW Foundational Model of Anatomy (FMA)</strong> &amp; <strong className="text-[#003049ff] dark:text-white">OpenStax Anatomy and Physiology 2e</strong> · Reviewed 2026-11-15
        </span>
        <div className="flex items-center gap-3 font-medium text-[#d62828ff] dark:text-[#f77f00ff]">
          <Link to="/library" className="hover:underline">Reference Library</Link>
          <Link to="/admin" className="hover:underline">Review Process</Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {ANATOMY_REGIONS.map((region, idx) => (
          <SurfaceCard key={region.id} className="space-y-4">
            <MetadataRow items={[`Region 0${idx + 1}`, `${region.landmarks.length} Landmarks`]} />
            <h2 className="text-xl font-semibold text-[#003049ff] dark:text-white">
              {region.name}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-xs font-semibold text-[#64748B] dark:text-[#9FB1C5] mb-1">
                  Surface Landmarks
                </div>
                <ul className="space-y-1 text-[#003049ff] dark:text-[#eae2b7ff]">
                  {region.landmarks.map((lm) => (
                    <li key={lm}>· {lm}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="text-xs font-semibold text-[#64748B] dark:text-[#9FB1C5] mb-1">
                  Major Structures
                </div>
                <ul className="space-y-1 text-[#003049ff] dark:text-[#eae2b7ff]">
                  {region.majorStructures.map((st) => (
                    <li key={st}>· {st}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="pt-3 border-t border-[#E3EAF0] dark:border-[#1F354D]">
              <Link
                to={`/anatomy/explorer?region=${region.id}`}
                className="text-xs font-semibold text-[#d62828ff] hover:underline"
              >
                Focus Region in 3D Lab →
              </Link>
            </div>
          </SurfaceCard>
        ))}
      </div>
    </div>
  );
};
