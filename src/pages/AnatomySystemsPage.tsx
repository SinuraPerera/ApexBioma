import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ANATOMY_SYSTEMS } from '../data/anatomyData';
import { useI18n } from '../i18n';
import { Button, MetadataRow, SurfaceCard, TextInput } from '../components/ui/Primitives';

export const AnatomySystemsPage: React.FC = () => {
  const { t } = useI18n();
  const [query, setQuery] = useState('');

  const filtered = ANATOMY_SYSTEMS.filter((s) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      s.primaryFunction.toLowerCase().includes(q) ||
      s.keyOrgans.some((o) => o.toLowerCase().includes(q))
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <MetadataRow items={['JeevaAtlas', '12 Human Organ Systems']} />
          <h1 className="text-3xl font-bold text-[#003049ff] dark:text-white">
            {t.anatomy.systemsTitle}
          </h1>
          <p className="text-sm text-[#64748B] dark:text-[#9FB1C5]">
            Explore structural composition, primary organs, and physiological roles across all twelve human anatomical systems.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <TextInput
            id="systems-search"
            placeholder="Filter systems or organs..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-64"
          />
          <Link to="/anatomy/explorer">
            <Button variant="primary" size="md">3D Explorer</Button>
          </Link>
        </div>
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((sys, index) => (
          <SurfaceCard key={sys.id} className="flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <MetadataRow items={[`0${index + 1}`.slice(-2), `${sys.keyOrgans.length} Key Structures`]} />
              <h2 className="text-lg font-semibold text-[#003049ff] dark:text-white">
                {sys.name}
              </h2>
              <p className="text-sm text-[#003049ff] dark:text-[#eae2b7ff] leading-relaxed">
                {sys.primaryFunction}
              </p>
              <p className="text-xs text-[#64748B] dark:text-[#9FB1C5]">
                {sys.educationalSummary}
              </p>
            </div>
            <div className="pt-3 border-t border-[#E3EAF0] dark:border-[#1F354D] flex flex-col gap-2 text-xs text-[#64748B] dark:text-[#9FB1C5]">
              <div>
                <strong className="text-[#003049ff] dark:text-white">Key Organs:</strong>{' '}
                {sys.keyOrgans.join(', ')}
              </div>
              <Link
                to={`/anatomy/explorer?system=${sys.id}`}
                className="text-xs font-semibold text-[#d62828ff] hover:underline self-start"
              >
                Inspect System in 3D Lab →
              </Link>
            </div>
          </SurfaceCard>
        ))}
      </div>
    </div>
  );
};
