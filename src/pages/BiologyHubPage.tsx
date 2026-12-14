import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bot, CheckCircle2, FlaskConical } from 'lucide-react';
import { useI18n } from '../i18n';
import { usePreferences } from '../context/PreferencesContext';
import { BIOLOGY_TOPICS } from '../data/biologyData';
import {
  DISCIPLINE_TO_ACADEMY_SUBJECT,
  filterBiologyTopics,
  INTERACTIVE_LAB_LABELS,
} from '../utils/biologyLogic';
import {
  EmptyState,
  MetadataRow,
  ResponsiveImage,
  SegmentedTabs,
  SurfaceCard,
  TextInput,
} from '../components/ui/Primitives';

export const BiologyHubPage: React.FC = () => {
  const { t } = useI18n();
  const { prefs } = usePreferences();
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('all');
  const [difficulty, setDifficulty] = useState('all');

  const filtered = useMemo(
    () => filterBiologyTopics(BIOLOGY_TOPICS, query, group, difficulty),
    [query, group, difficulty]
  );

  const completedCount = useMemo(
    () =>
      BIOLOGY_TOPICS.filter((topic) =>
        prefs.completedTopicSlugs.includes(topic.slug)
      ).length,
    [prefs.completedTopicSlugs]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-3">
          <MetadataRow
            items={[
              'JeevaBio',
              '16 Biological Disciplines',
              '16 Interactive Labs',
              `${completedCount}/${BIOLOGY_TOPICS.length} Completed`,
            ]}
          />
          <h1 className="text-3xl font-bold text-[#003049ff] dark:text-white text-balance">
            {t.biology.hubTitle}
          </h1>
          <p className="text-base text-[#64748B] dark:text-[#9FB1C5]">
            {t.biology.hubSubtitle}
          </p>
          <div className="pt-1 flex flex-wrap gap-3">
            <Link
              to="/ai-assistant?mode=general-biology"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#d62828ff] text-white text-sm font-semibold hover:bg-[#0D847B] transition-colors"
            >
              <Bot className="w-4 h-4" aria-hidden="true" />
              <span>Open Biology Tutor Studio</span>
            </Link>
            <Link
              to="/academy/quizzes"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] text-sm font-medium text-[#003049ff] dark:text-white hover:border-[#d62828ff] transition-colors"
            >
              <span>Practice Discipline Quizzes</span>
            </Link>
            <Link
              to="/library"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] text-sm font-medium text-[#003049ff] dark:text-white hover:border-[#d62828ff] transition-colors"
            >
              <span>Browse Curated Sources</span>
            </Link>
            <Link
              to="/science-care"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] text-sm font-medium text-[#003049ff] dark:text-white hover:border-[#d62828ff] transition-colors"
            >
              <span>Gene Technology &amp; Patient Care</span>
            </Link>
          </div>
        </div>
        <div className="lg:col-span-5 h-44 rounded-xl overflow-hidden border border-[#E3EAF0] dark:border-[#1F354D]">
          <ResponsiveImage
            src="/src/assets/images/jeevabio_genetics_dna_1796142000848.jpg"
            alt="DNA double helix scientific rendering"
            fallbackTitle="JeevaBio Genetics"
            className="w-full h-full object-cover"
          />
        </div>
      </header>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <SegmentedTabs
          ariaLabel="Biology discipline groups"
          activeId={group}
          onChange={setGroup}
          tabs={[
            { id: 'all', label: t.biology.allCategories },
            { id: 'Cellular & Molecular', label: 'Cellular & Molecular' },
            { id: 'Human & Medical Sciences', label: 'Human & Medical' },
            { id: 'Organismal & Environmental', label: 'Organismal & Ecology' },
          ]}
        />

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="biology-difficulty"
              className="text-xs font-semibold text-[#64748B] dark:text-[#9FB1C5]"
            >
              Level:
            </label>
            <select
              id="biology-difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="rounded-lg border border-[#CBD5E1] dark:border-[#1F354D] bg-white dark:bg-[#102135] px-3 py-2 text-sm text-[#003049ff] dark:text-[#eae2b7ff] min-h-[44px]"
            >
              <option value="all">All Levels</option>
              <option value="Foundational">Foundational</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Clinical">Clinical</option>
            </select>
          </div>

          <TextInput
            id="biology-search"
            placeholder="Search disciplines or concepts..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="sm:w-72"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={t.common.emptyTitle}
          description="No biology discipline matched your search filter. Clear the filters to view all 16 modules."
          action={
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setGroup('all');
                setDifficulty('all');
              }}
              className="px-4 py-2 rounded-lg bg-[#d62828ff] text-white text-sm font-medium cursor-pointer"
            >
              {t.common.reset}
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((topic) => {
            const completed = prefs.completedTopicSlugs.includes(topic.slug);
            const labLabel = topic.interactiveType
              ? INTERACTIVE_LAB_LABELS[topic.interactiveType]
              : undefined;
            const academySubject = DISCIPLINE_TO_ACADEMY_SUBJECT[topic.slug];

            return (
              <SurfaceCard key={topic.slug} className="flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <MetadataRow
                      items={[
                        topic.categoryGroup,
                        topic.difficulty,
                        `${topic.estimatedMinutes} min`,
                      ]}
                    />
                    {completed && (
                      <CheckCircle2
                        className="w-4 h-4 text-[#d62828ff] shrink-0"
                        aria-label="Completed lesson"
                      />
                    )}
                  </div>
                  <h2 className="text-lg font-semibold text-[#003049ff] dark:text-white">
                    {topic.title}
                  </h2>
                  <p className="text-sm text-[#64748B] dark:text-[#9FB1C5] leading-relaxed">
                    {topic.summary}
                  </p>
                  {labLabel && (
                    <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#d62828ff] dark:text-[#f77f00ff]">
                      <FlaskConical className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Lab: {labLabel}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#E3EAF0] dark:border-[#1F354D]">
                  <Link
                    to={`/biology/${topic.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#d62828ff] dark:text-[#f77f00ff] hover:underline"
                  >
                    <span>Open Lesson</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  {academySubject && (
                    <Link
                      to={`/academy/quizzes?subject=${encodeURIComponent(academySubject)}`}
                      className="text-xs font-medium text-[#64748B] dark:text-[#9FB1C5] hover:text-[#d62828ff] dark:hover:text-[#f77f00ff]"
                    >
                      Subject Quiz →
                    </Link>
                  )}
                </div>
              </SurfaceCard>
            );
          })}
        </div>
      )}
    </div>
  );
};
