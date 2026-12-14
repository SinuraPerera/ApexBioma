import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookCheck,
  Download,
  Flame,
  Layers,
  Search,
  Timer,
  TrendingUp,
  X,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import {
  ACADEMY_MODULES,
  ACADEMY_SRS_CARDS,
  LEARNER_TRACKS,
} from '../data/academyData';
import {
  buildAcademyProgressMarkdown,
  buildWeeklyRevisionPlan,
  computeFlashcardDeckStats,
  computeLearningProgressSummary,
  computeSubjectAnalytics,
  evaluateAchievements,
  filterAcademyModules,
  getDueFlashcards,
  identifyWeakTopics,
  OFFICIAL_EXAM_DISCLAIMER,
  summarizeTrackModules,
  type ModuleStatusFilter,
} from '../utils/academyLogic';
import { AcademySubNav } from '../components/academy/AcademySubNav';
import {
  LearningPathBoard,
  type LearningViewMode,
} from '../components/academy/LearningPathBoard';
import { RevisionEventsSidebar } from '../components/academy/RevisionEventsSidebar';
import { Button, InfoPanel, MetadataRow, SurfaceCard } from '../components/ui/Primitives';

export const AcademyDashboardPage: React.FC = () => {
  const {
    academy,
    setSelectedTrack,
    toggleModuleCompleted,
    toggleBookmark,
    isBookmarked,
    toggleScheduleSlotCompleted,
    addCustomScheduleSlot,
    removeCustomScheduleSlot,
  } = useAcademy();

  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<LearningViewMode>('path');
  const [statusFilter, setStatusFilter] = useState<ModuleStatusFilter>('all');

  const currentTrack =
    LEARNER_TRACKS.find((t) => t.id === academy.selectedTrack) ?? LEARNER_TRACKS[0];

  const trackSummary = useMemo(
    () =>
      summarizeTrackModules(
        ACADEMY_MODULES,
        currentTrack.id,
        academy.completedModuleIds
      ),
    [currentTrack.id, academy.completedModuleIds]
  );

  const visibleModules = useMemo(
    () =>
      filterAcademyModules(ACADEMY_MODULES, {
        trackId: currentTrack.id,
        searchQuery,
        statusFilter,
        completedModuleIds: academy.completedModuleIds,
      }),
    [currentTrack.id, searchQuery, statusFilter, academy.completedModuleIds]
  );

  const nextIncompleteModule = useMemo(() => {
    const trackMods = ACADEMY_MODULES.filter((m) => m.tracks.includes(currentTrack.id));
    return trackMods.find((m) => !academy.completedModuleIds.includes(m.id)) ?? trackMods[0];
  }, [currentTrack.id, academy.completedModuleIds]);

  const subjectAnalytics = useMemo(
    () =>
      computeSubjectAnalytics(
        academy.attempts,
        academy.completedModuleIds,
        ACADEMY_MODULES
      ),
    [academy.attempts, academy.completedModuleIds]
  );

  const weakTopics = useMemo(
    () => identifyWeakTopics(subjectAnalytics, 70),
    [subjectAnalytics]
  );

  const allFlashcards = useMemo(
    () => [...(academy.customFlashcards ?? []), ...ACADEMY_SRS_CARDS],
    [academy.customFlashcards]
  );

  const dueCards = useMemo(
    () => getDueFlashcards(allFlashcards, academy.srsMap),
    [allFlashcards, academy.srsMap]
  );

  const deckStats = useMemo(
    () => computeFlashcardDeckStats(allFlashcards, academy.srsMap),
    [allFlashcards, academy.srsMap]
  );

  const progressSummary = useMemo(
    () => computeLearningProgressSummary(academy, ACADEMY_MODULES),
    [academy]
  );

  const weeklyPlan = useMemo(
    () =>
      buildWeeklyRevisionPlan({
        trackId: currentTrack.id,
        modules: ACADEMY_MODULES,
        completedModuleIds: academy.completedModuleIds,
        weakTopics,
        dueCardCount: dueCards.length,
        completedScheduleIds: academy.completedScheduleIds,
      }),
    [
      currentTrack.id,
      academy.completedModuleIds,
      weakTopics,
      dueCards.length,
      academy.completedScheduleIds,
    ]
  );

  const achievements = useMemo(() => evaluateAchievements(academy), [academy]);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  const overallAccuracy = useMemo(() => {
    const totals = subjectAnalytics.reduce(
      (acc, row) => ({
        answered: acc.answered + row.questionsAnswered,
        correct: acc.correct + row.correctAnswers,
      }),
      { answered: 0, correct: 0 }
    );
    return totals.answered > 0
      ? Math.round((totals.correct / totals.answered) * 100)
      : 0;
  }, [subjectAnalytics]);

  const trackSubjectRows = useMemo(() => {
    const trackSet = new Set(currentTrack.coreSubjects);
    return subjectAnalytics.filter(
      (row) => trackSet.has(row.subject) || row.questionsAnswered > 0
    );
  }, [currentTrack.coreSubjects, subjectAnalytics]);

  const handleExportReport = () => {
    const markdown = buildAcademyProgressMarkdown({
      snapshot: academy,
      trackTitle: currentTrack.title,
      modules: ACADEMY_MODULES,
      flashcards: ACADEMY_SRS_CARDS,
    });
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jeeva-academy-progress-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-[#F7F7F5] dark:bg-[#003049ff] min-h-[calc(100vh-4rem)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-7">
        {/* Top Workspace Header: Title + Search + SubNav */}
        <header className="space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="space-y-1">
              <MetadataRow
                items={[
                  'JeevaAcademy',
                  currentTrack.title,
                  `${currentTrack.weeklyHoursTarget} hrs/week pace`,
                  `${trackSummary.completionPercent}% track mastery`,
                ]}
              />
              <h1 className="text-3xl font-bold tracking-tight text-[#003049ff] dark:text-white">
                My Learning Plan
              </h1>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 w-full lg:w-auto">
              <div className="relative w-full sm:w-64 lg:w-72">
                <Search
                  className="w-4 h-4 text-[#64748B] dark:text-[#9FB1C5] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  id="learning-plan-search"
                  aria-label="Search modules, subjects, or topics"
                  placeholder="Search subjects, modules..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-full bg-[#EFEFEA] dark:bg-[#162B43] border border-[#E4E4DD] dark:border-[#1F354D] pl-10 pr-9 py-2.5 text-sm text-[#003049ff] dark:text-white placeholder:text-[#64748B] dark:placeholder:text-[#9FB1C5]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#003049ff] dark:hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <Button variant="secondary" size="sm" onClick={handleExportReport} className="self-start sm:self-auto">
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Export Report</span>
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <AcademySubNav />
            <Link
              to="/academy/paths"
              className="text-sm font-semibold text-[#d62828ff] dark:text-[#f77f00ff] hover:underline whitespace-nowrap"
            >
              Full Curriculum View →
            </Link>
          </div>
        </header>

        {/* Executive Progress Overview Strip */}
        <section
          aria-label="Study progress metrics"
          className="grid grid-cols-2 lg:grid-cols-4 gap-3"
        >
          <div className="rounded-2xl bg-white dark:bg-[#102135] border border-[#E7E7E2] dark:border-[#1F354D] p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs text-[#64748B] dark:text-[#9FB1C5]">Study Streak</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#003049ff] dark:text-white mt-0.5">
                {progressSummary.streakDays}d
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[#64748B] dark:text-[#9FB1C5]">
                {progressSummary.activeDaysCount} active day(s)
              </div>
            </div>
            <Flame className="w-5 h-5 text-amber-500 shrink-0" aria-hidden="true" />
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#102135] border border-[#E7E7E2] dark:border-[#1F354D] p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs text-[#64748B] dark:text-[#9FB1C5]">Time Logged</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#003049ff] dark:text-white mt-0.5">
                {progressSummary.totalStudyMinutes}m
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[#64748B] dark:text-[#9FB1C5]">
                {academy.completedModuleIds.length} module(s) done
              </div>
            </div>
            <Timer className="w-5 h-5 text-[#d62828ff] shrink-0" aria-hidden="true" />
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#102135] border border-[#E7E7E2] dark:border-[#1F354D] p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs text-[#64748B] dark:text-[#9FB1C5]">Assessment Avg</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#003049ff] dark:text-white mt-0.5">
                {progressSummary.averageScorePercent}%
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[#64748B] dark:text-[#9FB1C5]">
                {progressSummary.assessmentsCount} attempt(s)
                {progressSummary.scoreTrendDelta !== 0
                  ? ` · ${progressSummary.scoreTrendDelta > 0 ? '+' : ''}${progressSummary.scoreTrendDelta}% trend`
                  : ''}
              </div>
            </div>
            <TrendingUp className="w-5 h-5 text-[#22C55E] shrink-0" aria-hidden="true" />
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#102135] border border-[#E7E7E2] dark:border-[#1F354D] p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs text-[#64748B] dark:text-[#9FB1C5]">Flashcard Mastery</div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#003049ff] dark:text-white mt-0.5">
                {deckStats.masteredCount}/{deckStats.total}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[#d62828ff] dark:text-[#f77f00ff]">
                {deckStats.dueToday} due today
              </div>
            </div>
            <Layers className="w-5 h-5 text-[#d62828ff] shrink-0" aria-hidden="true" />
          </div>
        </section>

        {/* 5 Learner Track Switcher */}
        <section
          aria-label="Select Learner Track"
          className="flex overflow-x-auto pb-1 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-5 gap-2.5"
        >
          {LEARNER_TRACKS.map((track) => {
            const active = track.id === academy.selectedTrack;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => setSelectedTrack(track.id)}
                aria-pressed={active}
                className={`min-w-[215px] sm:min-w-0 shrink-0 text-left px-4 py-3 rounded-2xl border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#d62828ff] dark:bg-[#d62828ff] border-[#d62828ff] dark:border-[#d62828ff] text-white shadow-xs'
                    : 'bg-white dark:bg-[#102135] border-[#E7E7E2] dark:border-[#1F354D] text-[#003049ff] dark:text-white hover:border-[#d62828ff]'
                }`}
              >
                <div className="text-sm font-semibold truncate">{track.title}</div>
                <div
                  className={`text-xs mt-0.5 truncate ${
                    active ? 'text-white/80' : 'text-[#64748B] dark:text-[#9FB1C5]'
                  }`}
                >
                  {track.audience}
                </div>
                <div
                  className={`mt-1.5 text-[11px] font-mono tabular-nums ${
                    active ? 'text-[#86EFAC] dark:text-white' : 'text-[#d62828ff] dark:text-[#f77f00ff]'
                  }`}
                >
                  {track.coreSubjects.length} subjects · {track.weeklyHoursTarget}h/wk
                </div>
              </button>
            );
          })}
        </section>

        {/* Primary Split Workspace: Connected Learning Path (Left/Center) + My Events & Revision (Right) */}
        <section
          aria-label="Learning path and revision events"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          <div className="lg:col-span-8 min-w-0">
            <LearningPathBoard
              modules={visibleModules}
              completedModuleIds={academy.completedModuleIds}
              totalCount={trackSummary.total}
              completedCount={trackSummary.completed}
              upcomingCount={trackSummary.upcoming}
              overallAccuracy={overallAccuracy}
              dueCardsCount={dueCards.length}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              onToggleModuleCompleted={toggleModuleCompleted}
              onToggleBookmark={(mod) =>
                toggleBookmark({
                  kind: 'module',
                  targetId: mod.id,
                  title: mod.title,
                  subject: mod.subject,
                })
              }
              isModuleBookmarked={(moduleId) => isBookmarked('module', moduleId)}
              onClearSearchOrFilter={() => {
                setSearchQuery('');
                setStatusFilter('all');
              }}
            />
          </div>

          <div className="lg:col-span-4 min-w-0">
            <RevisionEventsSidebar
              dueCardsCount={dueCards.length}
              nextModule={nextIncompleteModule}
              weakTopics={weakTopics}
              weeklyPlan={weeklyPlan}
              customSlots={academy.customScheduleSlots}
              notesCount={academy.notes.length}
              bookmarksCount={academy.bookmarks.length}
              onToggleSlotCompleted={toggleScheduleSlotCompleted}
              onAddCustomSlot={addCustomScheduleSlot}
              onRemoveCustomSlot={removeCustomScheduleSlot}
            />
          </div>
        </section>

        {/* Subject-Wise Progress Analytics & Recent Assessments */}
        <section
          aria-label="Academic progress analytics"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          <SurfaceCard className="lg:col-span-8 rounded-3xl border-[#E7E7E2] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-lg font-bold text-[#003049ff] dark:text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[#d62828ff]" aria-hidden="true" />
                <span>Subject-Wise Progress Analytics</span>
              </h2>
              <span className="text-xs font-mono tabular-nums text-[#64748B] dark:text-[#9FB1C5]">
                {trackSubjectRows.length} subjects · {academy.attempts.length} recorded assessments
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
              {trackSubjectRows.map((row) => {
                const modulePct =
                  row.totalModules > 0
                    ? Math.round((row.completedModules / row.totalModules) * 100)
                    : 0;
                const barWidth =
                  row.questionsAnswered > 0 ? row.accuracyPercent : modulePct;
                const isWeak = row.questionsAnswered > 0 && row.accuracyPercent < 70;

                return (
                  <div key={row.subject} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <Link
                        to={`/academy/quizzes?subject=${encodeURIComponent(row.subject)}`}
                        className="font-semibold text-[#003049ff] dark:text-white hover:text-[#d62828ff] dark:hover:text-[#f77f00ff] truncate"
                      >
                        {row.subject}
                      </Link>
                      <div className="flex items-center gap-2 shrink-0 text-xs font-mono tabular-nums text-[#64748B] dark:text-[#9FB1C5]">
                        <span>
                          {row.questionsAnswered > 0
                            ? `${row.accuracyPercent}% (${row.correctAnswers}/${row.questionsAnswered})`
                            : `${row.completedModules}/${row.totalModules} mod`}
                        </span>
                        <Link
                          to={`/academy/flashcards?subject=${encodeURIComponent(row.subject)}`}
                          className="text-[#d62828ff] dark:text-[#f77f00ff] hover:underline"
                        >
                          Cards
                        </Link>
                      </div>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#EFEFEA] dark:bg-[#162B43] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isWeak ? 'bg-amber-500' : 'bg-[#22C55E]'
                        }`}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Flashcard Maturity Distribution */}
            <div className="pt-4 border-t border-[#E7E7E2] dark:border-[#1F354D] space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#003049ff] dark:text-white">
                  Spaced Repetition Maturity
                </span>
                <span className="font-mono tabular-nums text-[#64748B] dark:text-[#9FB1C5]">
                  {deckStats.masteredCount} Mastered · {deckStats.learningCount} Learning · {deckStats.newCount} New
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-[#EFEFEA] dark:bg-[#162B43] overflow-hidden flex">
                {deckStats.total > 0 && (
                  <>
                    <div
                      className="bg-[#22C55E]"
                      style={{ width: `${(deckStats.masteredCount / deckStats.total) * 100}%` }}
                      title={`Mastered: ${deckStats.masteredCount}`}
                    />
                    <div
                      className="bg-amber-400"
                      style={{ width: `${(deckStats.learningCount / deckStats.total) * 100}%` }}
                      title={`Learning: ${deckStats.learningCount}`}
                    />
                  </>
                )}
              </div>
            </div>
          </SurfaceCard>

          <SurfaceCard className="lg:col-span-4 rounded-3xl border-[#E7E7E2] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#003049ff] dark:text-white">
                Recent Assessments
              </h2>
              <Link
                to="/academy/quizzes"
                className="text-xs font-semibold text-[#d62828ff] dark:text-[#f77f00ff] hover:underline"
              >
                Take Quiz →
              </Link>
            </div>

            {academy.attempts.length === 0 ? (
              <div className="rounded-2xl bg-[#F7F7F5] dark:bg-[#162B43] p-4 space-y-2 border border-[#E7E7E2] dark:border-[#1F354D]">
                <p className="text-sm font-semibold text-[#003049ff] dark:text-white">
                  No assessments recorded yet
                </p>
                <p className="text-xs text-[#64748B] dark:text-[#9FB1C5] leading-relaxed">
                  Complete any MCQ set, Histology Spotter, Anatomy Labelling Lab, or Timed Practice Exam to track real accuracy trends here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Compact SVG Score Trend Chart (oldest -> newest across up to 8 recent attempts) */}
                {academy.attempts.length >= 2 && (
                  <div className="p-3 rounded-2xl bg-[#F7F7F5] dark:bg-[#162B43] space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[#64748B] dark:text-[#9FB1C5]">
                      <span>Recent Score Trend</span>
                      <span>Best: {progressSummary.bestScorePercent}%</span>
                    </div>
                    <svg
                      viewBox="0 0 240 54"
                      className="w-full h-14 overflow-visible"
                      role="img"
                      aria-label="Recent assessment percentage trend"
                    >
                      {academy.attempts
                        .slice(0, 8)
                        .reverse()
                        .map((att, idx, arr) => {
                          const barW = Math.floor(210 / arr.length);
                          const gap = 4;
                          const x = idx * (barW + gap);
                          const h = Math.max(4, Math.round((att.percentage / 100) * 40));
                          const y = 46 - h;
                          return (
                            <g key={att.id}>
                              <rect
                                x={x}
                                y={y}
                                width={Math.max(8, barW)}
                                height={h}
                                rx="3"
                                className={
                                  att.percentage >= 70
                                    ? 'fill-[#d62828ff] dark:fill-[#f77f00ff]'
                                    : 'fill-amber-500'
                                }
                              />
                            </g>
                          );
                        })}
                    </svg>
                  </div>
                )}

                <div className="space-y-2.5">
                  {academy.attempts.slice(0, 4).map((att) => (
                    <div
                      key={att.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#F7F7F5] dark:bg-[#162B43]"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#003049ff] dark:text-white truncate">
                          {att.title}
                        </div>
                        <div className="text-xs text-[#64748B] dark:text-[#9FB1C5]">
                          {att.subject} · {att.correctCount}/{att.totalQuestions} correct
                        </div>
                      </div>
                      <span
                        className={`font-mono text-sm font-bold tabular-nums shrink-0 ${
                          att.percentage >= 70
                            ? 'text-[#15803D] dark:text-[#6EE7B7]'
                            : 'text-amber-600 dark:text-amber-300'
                        }`}
                      >
                        {att.percentage}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </SurfaceCard>
        </section>

        {/* Academic Achievement System */}
        <SurfaceCard className="rounded-3xl border-[#E7E7E2] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-[#003049ff] dark:text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-[#d62828ff]" aria-hidden="true" />
              <span>Academic Achievement System</span>
            </h2>
            <MetadataRow
              items={[
                `${unlockedCount} of ${achievements.length} Earned`,
                'Unlocked Strictly by Recorded Progress',
              ]}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {achievements.map((ach) => (
              <div
                key={ach.id}
                className={`p-4 rounded-2xl border transition-colors ${
                  ach.unlocked
                    ? 'border-[#A7F3D0] bg-[#D8F9E2]/60 dark:bg-[#0D2E22] dark:border-[#1C5B42]'
                    : 'border-[#E7E7E2] dark:border-[#1F354D] bg-[#F7F7F5] dark:bg-[#162B43]/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#003049ff] dark:text-white">
                    {ach.title}
                  </span>
                  <BookCheck
                    className={`w-4 h-4 shrink-0 ${
                      ach.unlocked
                        ? 'text-[#15803D] dark:text-[#6EE7B7]'
                        : 'text-[#64748B] dark:text-[#9FB1C5]'
                    }`}
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1.5 text-xs text-[#64748B] dark:text-[#9FB1C5] leading-relaxed">
                  {ach.description}
                </p>
                <div className="mt-3 flex items-center justify-between text-xs font-mono tabular-nums">
                  <span className="text-[#64748B] dark:text-[#9FB1C5]">{ach.criteriaLabel}</span>
                  <span
                    className={
                      ach.unlocked
                        ? 'font-semibold text-[#15803D] dark:text-[#6EE7B7]'
                        : 'text-[#64748B] dark:text-[#9FB1C5]'
                    }
                  >
                    {ach.unlocked ? 'Unlocked' : ach.progressText}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </SurfaceCard>

        <InfoPanel title="Educational Content Transparency" tone="neutral">
          {OFFICIAL_EXAM_DISCLAIMER}
        </InfoPanel>
      </div>
    </div>
  );
};
