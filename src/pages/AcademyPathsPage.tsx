import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Circle,
  ExternalLink,
  Layers,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { ACADEMY_MODULES, LEARNER_TRACKS } from '../data/academyData';
import { formatReviewStatusLabel, getCuratedSourceById } from '../data/knowledgeRepository';
import {
  buildTrackLearningStages,
  type LearnerTrackId,
} from '../utils/academyLogic';
import { AcademySubNav } from '../components/academy/AcademySubNav';
import { Button, MetadataRow, SurfaceCard } from '../components/ui/Primitives';

export const AcademyPathsPage: React.FC = () => {
  const {
    academy,
    setSelectedTrack,
    toggleModuleCompleted,
    toggleBookmark,
    isBookmarked,
  } = useAcademy();

  const [subjectFilter, setSubjectFilter] = useState<string>('all');

  const activeTrack =
    LEARNER_TRACKS.find((t) => t.id === academy.selectedTrack) ?? LEARNER_TRACKS[0];

  const trackModules = useMemo(
    () => ACADEMY_MODULES.filter((m) => m.tracks.includes(activeTrack.id)),
    [activeTrack.id]
  );

  const subjectsInTrack = useMemo(
    () => Array.from(new Set(trackModules.map((m) => m.subject))).sort(),
    [trackModules]
  );

  const filteredTrackModules = useMemo(
    () =>
      subjectFilter === 'all'
        ? trackModules
        : trackModules.filter((m) => m.subject === subjectFilter),
    [trackModules, subjectFilter]
  );

  const stages = useMemo(
    () =>
      buildTrackLearningStages(
        filteredTrackModules,
        activeTrack.id,
        academy.completedModuleIds
      ),
    [filteredTrackModules, activeTrack.id, academy.completedModuleIds]
  );

  const completedCount = trackModules.filter((m) =>
    academy.completedModuleIds.includes(m.id)
  ).length;
  const pct =
    trackModules.length > 0 ? Math.round((completedCount / trackModules.length) * 100) : 0;

  const remainingMinutes = trackModules
    .filter((m) => !academy.completedModuleIds.includes(m.id))
    .reduce((sum, m) => sum + m.estimatedMinutes, 0);

  const nextModule = useMemo(
    () => trackModules.find((m) => !academy.completedModuleIds.includes(m.id)) ?? trackModules[0],
    [trackModules, academy.completedModuleIds]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <header className="space-y-4">
        <div className="space-y-2 max-w-3xl">
          <MetadataRow
            items={[
              'Subject-Wise Learning Paths',
              activeTrack.title,
              `${completedCount} / ${trackModules.length} Completed (${pct}%)`,
              `${Math.round((remainingMinutes / 60) * 10) / 10} hrs remaining`,
            ]}
          />
          <h1 className="text-3xl font-bold text-[#003049ff] dark:text-white">
            Structured Curriculum Tracks &amp; Milestones
          </h1>
          <p className="text-base text-[#64748B] dark:text-[#9FB1C5]">
            Progress through progressive Foundational, Quantitative, and Clinical stages tailored to your pathway, with direct links to Biology lessons, Quizzes, and Spaced Flashcards.
          </p>
        </div>
        <AcademySubNav />
      </header>

      {/* Track Tabs */}
      <div className="flex flex-wrap gap-2">
        {LEARNER_TRACKS.map((track) => {
          const active = track.id === academy.selectedTrack;
          return (
            <button
              key={track.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setSelectedTrack(track.id as LearnerTrackId);
                setSubjectFilter('all');
              }}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active
                  ? 'bg-[#003049ff] text-white border-[#003049ff] dark:bg-[#d62828ff] dark:border-[#d62828ff]'
                  : 'bg-white dark:bg-[#102135] text-[#003049ff] dark:text-[#eae2b7ff] border-[#E3EAF0] dark:border-[#1F354D] hover:border-[#d62828ff]'
              }`}
            >
              {track.title}
            </button>
          );
        })}
      </div>

      {/* Track Summary & Recommended Next Card */}
      <SurfaceCard className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-xl font-semibold text-[#003049ff] dark:text-white">
              {activeTrack.title} — {activeTrack.audience}
            </h2>
            <p className="text-sm text-[#64748B] dark:text-[#9FB1C5]">
              {activeTrack.description}
            </p>
          </div>
          <div className="text-right font-mono tabular-nums">
            <div className="text-2xl font-bold text-[#d62828ff] dark:text-[#f77f00ff]">{pct}%</div>
            <div className="text-xs text-[#64748B] dark:text-[#9FB1C5]">
              Target {activeTrack.weeklyHoursTarget} hrs/week · {remainingMinutes} min left
            </div>
          </div>
        </div>
        <div className="h-2.5 rounded-sm bg-[#EFF4F9] dark:bg-[#162B43] overflow-hidden">
          <div className="h-full bg-[#d62828ff] transition-all" style={{ width: `${pct}%` }} />
        </div>

        {nextModule && (
          <div className="pt-2 border-t border-[#E3EAF0] dark:border-[#1F354D] flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-[#64748B] dark:text-[#9FB1C5]">
              Recommended Next:{' '}
              <strong className="text-[#003049ff] dark:text-white">{nextModule.title}</strong>{' '}
              <span className="font-mono tabular-nums">({nextModule.estimatedMinutes} min · {nextModule.level})</span>
            </div>
            <div className="flex items-center gap-3">
              <Link
                to={`/academy/quizzes?subject=${encodeURIComponent(nextModule.subject)}`}
                className="text-xs font-semibold text-[#d62828ff] dark:text-[#f77f00ff] hover:underline"
              >
                Drill {nextModule.subject} Quiz
              </Link>
              <Link
                to={nextModule.studyLink}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#003049ff] dark:bg-[#d62828ff] text-white text-xs font-semibold hover:opacity-90"
              >
                <span>Open Next Lesson</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </SurfaceCard>

      {/* Subject Filter */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSubjectFilter('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
            subjectFilter === 'all'
              ? 'bg-[#d62828ff] text-white border-[#d62828ff]'
              : 'bg-white dark:bg-[#102135] text-[#64748B] dark:text-[#9FB1C5] border-[#E3EAF0] dark:border-[#1F354D]'
          }`}
        >
          All Subjects ({trackModules.length})
        </button>
        {subjectsInTrack.map((subj) => (
          <button
            key={subj}
            type="button"
            onClick={() => setSubjectFilter(subj)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
              subjectFilter === subj
                ? 'bg-[#d62828ff] text-white border-[#d62828ff]'
                : 'bg-white dark:bg-[#102135] text-[#64748B] dark:text-[#9FB1C5] border-[#E3EAF0] dark:border-[#1F354D]'
            }`}
          >
            {subj}
          </button>
        ))}
      </div>

      {/* Progressive Milestone Stages */}
      <div className="space-y-8">
        {stages.map((stage) => (
          <section key={stage.stageNumber} className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E3EAF0] dark:border-[#1F354D] pb-3">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-[#003049ff] dark:text-white">
                  {stage.title}
                </h2>
                <p className="text-xs text-[#64748B] dark:text-[#9FB1C5]">
                  {stage.description}
                </p>
              </div>
              <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                <span className="text-[#64748B] dark:text-[#9FB1C5]">
                  {stage.completedCount}/{stage.modules.length} modules ({stage.completionPercent}%)
                </span>
                <span className="text-[#d62828ff] dark:text-[#f77f00ff]">
                  {stage.remainingMinutes} min remaining
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {stage.modules.map((mod) => {
                const isCompleted = academy.completedModuleIds.includes(mod.id);
                const bookmarked = isBookmarked('module', mod.id);
                const isRecommended = nextModule?.id === mod.id && !isCompleted;
                const slugMatch = mod.studyLink.startsWith('/biology/')
                  ? mod.studyLink.replace('/biology/', '')
                  : undefined;

                return (
                  <SurfaceCard
                    key={mod.id}
                    className={`flex flex-col justify-between gap-4 ${
                      isRecommended
                        ? 'border-[#d62828ff] dark:border-[#f77f00ff]'
                        : ''
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <MetadataRow
                          items={[
                            mod.subject,
                            mod.level,
                            `${mod.estimatedMinutes} min`,
                            ...(isRecommended ? ['Next Up'] : []),
                          ]}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            toggleBookmark({
                              kind: 'module',
                              targetId: mod.id,
                              title: mod.title,
                              subject: mod.subject,
                            })
                          }
                          aria-label={bookmarked ? `Remove bookmark for ${mod.title}` : `Bookmark ${mod.title}`}
                          className={`p-1.5 rounded-lg border cursor-pointer ${
                            bookmarked
                              ? 'border-[#d62828ff] bg-[#eae2b7ff] text-[#d62828ff] dark:bg-[#3A1515] dark:text-[#f77f00ff]'
                              : 'border-[#E3EAF0] dark:border-[#1F354D] text-[#64748B] dark:text-[#9FB1C5]'
                          }`}
                        >
                          <Bookmark className="w-4 h-4" />
                        </button>
                      </div>

                      <h3 className="text-lg font-semibold text-[#003049ff] dark:text-white">
                        {mod.title}
                      </h3>
                      <p className="text-sm text-[#64748B] dark:text-[#9FB1C5] leading-relaxed">
                        {mod.summary}
                      </p>
                      {(() => {
                        const modSource = getCuratedSourceById(mod.sourceId);
                        return (
                          <div className="text-xs text-[#64748B] dark:text-[#9FB1C5] space-y-1">
                            <div>
                              Source: <span className="font-medium text-[#003049ff] dark:text-white">{mod.sourceRef}</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                              <span>{formatReviewStatusLabel(mod.reviewStatus)}</span>
                              <span>· Reviewed {mod.lastReviewedAt}</span>
                              {modSource && (
                                <a
                                  href={modSource.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-medium text-[#d62828ff] dark:text-[#f77f00ff] hover:underline"
                                >
                                  <span>Verify Source</span>
                                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                </a>
                              )}
                            </div>
                          </div>
                        );
                      })()}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E3EAF0] dark:border-[#1F354D]">
                      <Button
                        variant={isCompleted ? 'primary' : 'secondary'}
                        size="sm"
                        onClick={() => toggleModuleCompleted(mod.id, slugMatch)}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Circle className="w-4 h-4" aria-hidden="true" />
                        )}
                        <span>{isCompleted ? 'Completed' : 'Mark Complete'}</span>
                      </Button>

                      <div className="flex flex-wrap items-center gap-3">
                        <Link
                          to={`/academy/flashcards?subject=${encodeURIComponent(mod.subject)}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] dark:text-[#9FB1C5] hover:text-[#d62828ff] dark:hover:text-[#f77f00ff]"
                        >
                          <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Cards</span>
                        </Link>
                        <Link
                          to={`/academy/quizzes?subject=${encodeURIComponent(mod.subject)}`}
                          className="text-xs font-medium text-[#d62828ff] dark:text-[#f77f00ff] hover:underline"
                        >
                          Quiz
                        </Link>
                        <Link
                          to={mod.studyLink}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#003049ff] dark:text-[#eae2b7ff] hover:underline"
                        >
                          <span>Study Lesson</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </SurfaceCard>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
