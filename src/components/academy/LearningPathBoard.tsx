import React from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Check,
  ClipboardCheck,
  Clock,
  FlaskConical,
  GitBranch,
  Layers,
  LayoutGrid,
  List,
  Lock,
  Microscope,
  NotebookPen,
  Play,
  Stethoscope,
  Timer,
} from 'lucide-react';
import type { AcademyModule, ModuleStatusFilter } from '../../utils/academyLogic';

export type LearningViewMode = 'path' | 'list' | 'grid';

interface LearningPathBoardProps {
  modules: AcademyModule[];
  completedModuleIds: string[];
  totalCount: number;
  completedCount: number;
  upcomingCount: number;
  overallAccuracy: number;
  dueCardsCount: number;
  viewMode: LearningViewMode;
  onViewModeChange: (mode: LearningViewMode) => void;
  statusFilter: ModuleStatusFilter;
  onStatusFilterChange: (filter: ModuleStatusFilter) => void;
  onToggleModuleCompleted: (moduleId: string, relatedBiologySlug?: string) => void;
  onToggleBookmark: (mod: AcademyModule) => void;
  isModuleBookmarked: (moduleId: string) => boolean;
  onClearSearchOrFilter: () => void;
}

function getSubjectIcon(subject: string) {
  const s = subject.toLowerCase();
  if (s.includes('anatomy') || s.includes('physiology') || s.includes('pathology')) {
    return Stethoscope;
  }
  if (s.includes('histology') || s.includes('microbiology') || s.includes('cell')) {
    return Microscope;
  }
  return FlaskConical;
}

export const LearningPathBoard: React.FC<LearningPathBoardProps> = ({
  modules,
  completedModuleIds,
  totalCount,
  completedCount,
  upcomingCount,
  overallAccuracy,
  dueCardsCount,
  viewMode,
  onViewModeChange,
  statusFilter,
  onStatusFilterChange,
  onToggleModuleCompleted,
  onToggleBookmark,
  isModuleBookmarked,
  onClearSearchOrFilter,
}) => {
  const completedSet = new Set(completedModuleIds);
  const firstIncompleteId = modules.find((m) => !completedSet.has(m.id))?.id ?? null;

  const leftColModules = modules.filter((_, i) => i % 2 === 0);
  const rightColModules = modules.filter((_, i) => i % 2 === 1);

  const renderModuleCard = (mod: AcademyModule, side?: 'left' | 'right') => {
    const isCompleted = completedSet.has(mod.id);
    const isFeaturedNext = !isCompleted && mod.id === firstIncompleteId;
    const bookmarked = isModuleBookmarked(mod.id);
    const SubjectIcon = getSubjectIcon(mod.subject);
    const slugMatch = mod.studyLink.startsWith('/biology/')
      ? mod.studyLink.replace('/biology/', '')
      : undefined;

    return (
      <article
        key={mod.id}
        data-testid={`module-card-${mod.id}`}
        className={`relative rounded-2xl p-5 border transition-all duration-150 ${
          isFeaturedNext
            ? 'bg-[#F1DFFE] dark:bg-[#281E3D] border-[#DFC0FA] dark:border-[#4A3670] shadow-sm'
            : 'bg-white dark:bg-[#102135] border-[#E7E7E2] dark:border-[#1F354D] shadow-[0_2px_10px_rgba(16,36,58,0.04)]'
        }`}
      >
        {/* Dashed emerald connector arm on desktop Path mode */}
        {viewMode === 'path' && side === 'left' && (
          <div
            aria-hidden="true"
            className="hidden md:flex items-center absolute top-1/2 -right-6 w-6 -translate-y-1/2 pointer-events-none"
          >
            <span className="w-2 h-2 rounded-full bg-[#22C55E] shrink-0" />
            <span className="flex-1 border-t-2 border-dashed border-[#22C55E]/70" />
          </div>
        )}
        {viewMode === 'path' && side === 'right' && (
          <div
            aria-hidden="true"
            className="hidden md:flex items-center absolute top-1/2 -left-6 w-6 -translate-y-1/2 pointer-events-none"
          >
            <span className="flex-1 border-t-2 border-dashed border-[#22C55E]/70" />
            <span className="w-2 h-2 rounded-full bg-[#22C55E] shrink-0" />
          </div>
        )}

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-[#64748B] dark:text-[#9FB1C5]">
              <span className="font-medium text-[#003049ff] dark:text-[#E2E8F0]">{mod.subject}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{mod.estimatedMinutes} min</span>
              <span aria-hidden="true">·</span>
              <span>{mod.level}</span>
            </div>
            <h3 className="text-lg font-bold leading-snug text-[#003049ff] dark:text-white">
              {mod.title}
            </h3>
          </div>

          {isFeaturedNext ? (
            <Link
              to={mod.studyLink}
              aria-label={`Start lesson ${mod.title}`}
              className="w-11 h-11 rounded-full bg-white dark:bg-[#102135] text-[#003049ff] dark:text-white shadow-sm flex items-center justify-center shrink-0 hover:scale-105 transition-transform"
            >
              <Play className="w-4 h-4 fill-current ml-0.5" aria-hidden="true" />
            </Link>
          ) : (
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border ${
                isCompleted
                  ? 'bg-[#D8F9E2] dark:bg-[#0D2E22] border-[#A7F3D0] dark:border-[#1E5E45] text-[#15803D] dark:text-[#6EE7B7]'
                  : 'bg-[#F7F7F5] dark:bg-[#162B43] border-[#E3EAF0] dark:border-[#1F354D] text-[#64748B] dark:text-[#9FB1C5]'
              }`}
              aria-hidden="true"
            >
              {isCompleted ? (
                <SubjectIcon className="w-4 h-4" />
              ) : (
                <Lock className="w-4 h-4" />
              )}
            </div>
          )}
        </div>

        <p className="mt-2 text-xs leading-relaxed text-[#526273] dark:text-[#B4C4D6] line-clamp-2">
          {mod.summary}
        </p>

        <div className="mt-4 pt-3 border-t border-black/5 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
          {/* Interactive status / action button */}
          {isFeaturedNext ? (
            <Link
              to={mod.studyLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 dark:bg-[#102135] text-xs font-semibold text-[#003049ff] dark:text-white shadow-2xs hover:bg-white transition-colors whitespace-nowrap shrink-0"
            >
              <Clock className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#C4B5FD]" aria-hidden="true" />
              <span>Continue · {mod.estimatedMinutes} min</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => onToggleModuleCompleted(mod.id, slugMatch)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isCompleted
                  ? 'bg-[#D8F9E2] dark:bg-[#0D2E22] text-[#166534] dark:text-[#86EFAC]'
                  : 'bg-[#F3F4F1] dark:bg-[#162B43] text-[#526273] dark:text-[#B4C4D6] hover:bg-[#E7E9E4] dark:hover:bg-[#1D3754]'
              }`}
            >
              <span>{isCompleted ? 'Completed' : 'Upcoming'}</span>
            </button>
          )}

          {/* Action icons row */}
          <div className="flex items-center gap-1.5">
            <Link
              to={`/academy/quizzes?subject=${encodeURIComponent(mod.subject)}`}
              className="px-2.5 py-1.5 rounded-full text-xs font-medium bg-[#F3F4F1] dark:bg-[#162B43] text-[#003049ff] dark:text-[#eae2b7ff] hover:bg-[#E4E7E0] dark:hover:bg-[#1D3754] transition-colors whitespace-nowrap shrink-0"
            >
              Quiz
            </Link>

            <button
              type="button"
              onClick={() => onToggleBookmark(mod)}
              aria-label={bookmarked ? `Remove bookmark for ${mod.title}` : `Bookmark ${mod.title}`}
              className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                bookmarked
                  ? 'bg-[#DFF3FD] dark:bg-[#0F2C3D] border-[#7DD3FC] text-[#0369A1] dark:text-[#7DD3FC]'
                  : 'bg-white/80 dark:bg-[#162B43] border-[#E3EAF0] dark:border-[#1F354D] text-[#64748B] dark:text-[#9FB1C5] hover:text-[#003049ff] dark:hover:text-white'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${bookmarked ? 'fill-current' : ''}`} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onToggleModuleCompleted(mod.id, slugMatch)}
              aria-label={
                isCompleted
                  ? `Mark ${mod.title} incomplete`
                  : `Mark ${mod.title} complete`
              }
              aria-pressed={isCompleted}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                isCompleted
                  ? 'bg-[#d62828ff] dark:bg-[#f77f00ff] text-white dark:text-[#003049ff]'
                  : 'bg-white/90 dark:bg-[#162B43] border border-[#CBD5E1] dark:border-[#334155] text-[#64748B] dark:text-[#9FB1C5] hover:border-[#d62828ff] hover:text-[#d62828ff] dark:hover:text-white'
              }`}
            >
              <Check className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </article>
    );
  };

  const kpiCardsStrip = (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
      <div className="rounded-2xl bg-[#DFF3FD] dark:bg-[#0F2C3D] px-2 py-3 text-center border border-[#BCE6FA] dark:border-[#1B4A63]">
        <div
          data-testid="kpi-total-modules"
          className="text-2xl font-bold font-mono tabular-nums text-[#0F2942] dark:text-white"
        >
          {totalCount}
        </div>
        <div className="text-[11px] font-medium text-[#3B556E] dark:text-[#9FD3EE] mt-0.5">
          Total
        </div>
      </div>

      <div className="rounded-2xl bg-[#D8F9E2] dark:bg-[#0D2E22] px-2 py-3 text-center border border-[#A7F3D0] dark:border-[#1C5B42]">
        <div
          data-testid="kpi-completed-modules"
          className="text-2xl font-bold font-mono tabular-nums text-[#0D3B24] dark:text-white"
        >
          {completedCount}
        </div>
        <div className="text-[11px] font-medium text-[#166534] dark:text-[#86EFAC] mt-0.5">
          Completed
        </div>
      </div>

      <div className="rounded-2xl bg-transparent px-2 py-3 text-center border border-dashed border-[#CBD5E1] dark:border-[#334155]">
        <div
          data-testid="kpi-upcoming-modules"
          className="text-2xl font-bold font-mono tabular-nums text-[#003049ff] dark:text-white"
        >
          {upcomingCount}
        </div>
        <div className="text-[11px] font-medium text-[#64748B] dark:text-[#9FB1C5] mt-0.5">
          Upcoming
        </div>
      </div>

      <div className="rounded-2xl bg-[#F1DFFE] dark:bg-[#281E3D] px-2 py-3 text-center border border-[#DFC0FA] dark:border-[#4A3670]">
        <div
          data-testid="kpi-accuracy"
          className="text-2xl font-bold font-mono tabular-nums text-[#2E1065] dark:text-white"
        >
          {overallAccuracy}%
        </div>
        <div className="text-[11px] font-medium text-[#5B21B6] dark:text-[#D8B4FE] mt-0.5">
          Accuracy
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col md:flex-row gap-4 items-stretch">
      {/* Left Vertical Controls Rail (Collapses cleanly to a horizontal toolbar on mobile) */}
      <aside
        aria-label="Learning path view and status controls"
        className="flex md:flex-col items-center justify-between md:justify-start gap-3 shrink-0"
      >
        <div className="inline-flex md:flex-col items-center gap-1.5 p-1.5 rounded-full bg-white dark:bg-[#102135] border border-[#E7E7E2] dark:border-[#1F354D] shadow-2xs">
          <button
            type="button"
            onClick={() => onViewModeChange('path')}
            aria-label="Path timeline view"
            aria-pressed={viewMode === 'path'}
            title="Path timeline view"
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              viewMode === 'path'
                ? 'bg-[#d62828ff] dark:bg-[#f77f00ff] text-white dark:text-[#003049ff]'
                : 'text-[#64748B] dark:text-[#9FB1C5] hover:bg-[#F3F4F1] dark:hover:bg-[#162B43]'
            }`}
          >
            <GitBranch className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onViewModeChange('list')}
            aria-label="List view"
            aria-pressed={viewMode === 'list'}
            title="List view"
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              viewMode === 'list'
                ? 'bg-[#d62828ff] dark:bg-[#f77f00ff] text-white dark:text-[#003049ff]'
                : 'text-[#64748B] dark:text-[#9FB1C5] hover:bg-[#F3F4F1] dark:hover:bg-[#162B43]'
            }`}
          >
            <List className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onViewModeChange('grid')}
            aria-label="Grid view"
            aria-pressed={viewMode === 'grid'}
            title="Grid view"
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              viewMode === 'grid'
                ? 'bg-[#d62828ff] dark:bg-[#f77f00ff] text-white dark:text-[#003049ff]'
                : 'text-[#64748B] dark:text-[#9FB1C5] hover:bg-[#F3F4F1] dark:hover:bg-[#162B43]'
            }`}
          >
            <LayoutGrid className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Filter pills in vertical compact control */}
        <div className="inline-flex md:flex-col items-center gap-1 p-1.5 rounded-full bg-white dark:bg-[#102135] border border-[#E7E7E2] dark:border-[#1F354D] shadow-2xs">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'completed', label: 'Done' },
              { id: 'upcoming', label: 'Todo' },
            ] as const
          ).map((f) => {
            const active = statusFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onStatusFilterChange(f.id)}
                aria-pressed={active}
                className={`px-2.5 py-1.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#d62828ff] text-white'
                    : 'text-[#64748B] dark:text-[#9FB1C5] hover:text-[#003049ff] dark:hover:text-white'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* SRS Due shortcut */}
        <Link
          to="/academy/flashcards"
          aria-label={`Review ${dueCardsCount} spaced repetition flashcards`}
          title={`${dueCardsCount} flashcards due`}
          className="relative w-10 h-10 rounded-full bg-[#FEF2C3] dark:bg-[#332B10] border border-[#FDE68A] dark:border-[#5C4B18] text-[#854D0E] dark:text-[#fcbf49ff] flex items-center justify-center font-mono text-xs font-bold tabular-nums hover:scale-105 transition-transform shrink-0"
        >
          {dueCardsCount}
        </Link>
      </aside>

      {/* Main Learning Path Stage */}
      <div className="flex-1 min-w-0 flex flex-col justify-between gap-6">
        {modules.length === 0 ? (
          <div className="space-y-4">
            {kpiCardsStrip}
            <div className="rounded-2xl border border-dashed border-[#CBD5E1] dark:border-[#334155] bg-white/80 dark:bg-[#102135] p-10 text-center space-y-3">
              <p className="text-base font-semibold text-[#003049ff] dark:text-white">
                No modules match your current search or filter
              </p>
              <p className="text-sm text-[#64748B] dark:text-[#9FB1C5]">
                Clear your search query or switch back to all track modules.
              </p>
              <button
                type="button"
                onClick={onClearSearchOrFilter}
                className="inline-flex items-center px-4 py-2 rounded-lg bg-[#d62828ff] dark:bg-[#d62828ff] text-white text-sm font-medium cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          </div>
        ) : viewMode === 'path' ? (
          <div className="relative">
            {/* Center dashed emerald spine on desktop */}
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-14 bottom-10 left-1/2 -translate-x-1/2 border-l-2 border-dashed border-[#22C55E]/65 pointer-events-none"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-5 items-start">
              <div className="flex flex-col gap-5">
                {leftColModules.map((mod) => renderModuleCard(mod, 'left'))}
              </div>
              <div className="flex flex-col gap-5">
                {kpiCardsStrip}
                {rightColModules.map((mod) => renderModuleCard(mod, 'right'))}
              </div>
            </div>
          </div>
        ) : viewMode === 'list' ? (
          <div className="space-y-4">
            {kpiCardsStrip}
            <div className="flex flex-col gap-3">
              {modules.map((mod) => renderModuleCard(mod))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {kpiCardsStrip}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {modules.map((mod) => renderModuleCard(mod))}
            </div>
          </div>
        )}

        {/* Bottom Dark Quick-Launch Dock (Inline at base of canvas — never sticky mobile clutter) */}
        <nav
          aria-label="Quick practice shortcuts"
          className="mx-auto inline-flex flex-wrap items-center justify-center gap-2 px-3 py-2 rounded-full bg-[#d62828ff] dark:bg-[#070D17] border border-white/10 shadow-md"
        >
          <Link
            to="/academy/quizzes"
            title="Practice Quizzes"
            aria-label="Open Practice Quizzes"
            className="w-9 h-9 rounded-full bg-[#E9D5FF] text-[#3B0764] flex items-center justify-center hover:scale-105 transition-transform"
          >
            <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link
            to="/academy/quizzes?mode=timed-exam"
            title="Timed Exam"
            aria-label="Start Timed Practice Exam"
            className="w-9 h-9 rounded-full bg-[#BAE6FD] text-[#082F49] flex items-center justify-center hover:scale-105 transition-transform"
          >
            <Timer className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link
            to="/academy/quizzes?mode=histology-id"
            title="Histology Spotter"
            aria-label="Open Histology Spotter"
            className="w-9 h-9 rounded-full bg-[#FECDD3] text-[#4C0519] flex items-center justify-center hover:scale-105 transition-transform"
          >
            <Microscope className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link
            to="/academy/quizzes?mode=labelling"
            title="Anatomy Labelling Lab"
            aria-label="Open Anatomy Labelling Lab"
            className="w-9 h-9 rounded-full bg-[#FEF08A] text-[#422006] flex items-center justify-center hover:scale-105 transition-transform"
          >
            <Stethoscope className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link
            to="/academy/flashcards"
            title="Spaced Flashcards"
            aria-label="Open Spaced Repetition Flashcards"
            className="w-9 h-9 rounded-full bg-[#BBF7D0] text-[#052E16] flex items-center justify-center hover:scale-105 transition-transform"
          >
            <Layers className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link
            to="/academy/workspace"
            title="Study Notes & Bookmarks"
            aria-label="Open Notes and Study Schedule"
            className="w-9 h-9 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 transition-colors"
          >
            <NotebookPen className="w-4 h-4" aria-hidden="true" />
          </Link>
        </nav>
      </div>
    </div>
  );
};
