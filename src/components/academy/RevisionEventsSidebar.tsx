import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Circle,
  Layers,
  NotebookPen,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  formatIsoDate,
  type AcademyModule,
  type RevisionPlanSlot,
  type SubjectAnalyticsRow,
} from '../../utils/academyLogic';

interface RevisionEventsSidebarProps {
  dueCardsCount: number;
  nextModule?: AcademyModule;
  weakTopics: SubjectAnalyticsRow[];
  weeklyPlan: RevisionPlanSlot[];
  customSlots: RevisionPlanSlot[];
  notesCount: number;
  bookmarksCount: number;
  onToggleSlotCompleted: (slotId: string) => void;
  onAddCustomSlot: (slot: Omit<RevisionPlanSlot, 'id' | 'completed'>) => void;
  onRemoveCustomSlot: (slotId: string) => void;
}

const QUICK_SUBJECTS = [
  'Human Anatomy',
  'Human Physiology',
  'Cell Biology',
  'Histology',
  'Genetics',
  'Microbiology',
  'Biochemistry',
  'Immunology',
  'Pathology',
  'Embryology',
];

export const RevisionEventsSidebar: React.FC<RevisionEventsSidebarProps> = ({
  dueCardsCount,
  nextModule,
  weakTopics,
  weeklyPlan,
  customSlots,
  notesCount,
  bookmarksCount,
  onToggleSlotCompleted,
  onAddCustomSlot,
  onRemoveCustomSlot,
}) => {
  const [composerOpen, setComposerOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Human Anatomy');
  const [minutes, setMinutes] = useState(20);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddCustomSlot({
      dayLabel: 'Custom',
      dateIso: formatIsoDate(new Date()),
      focusTitle: title.trim(),
      subject,
      taskType: 'custom',
      estimatedMinutes: Math.max(5, Math.min(180, Number(minutes) || 20)),
    });
    setTitle('');
    setComposerOpen(false);
  };

  const prioritySlots = [...customSlots, ...weeklyPlan].slice(0, 3);
  const topWeak = weakTopics[0];

  return (
    <aside
      aria-label="My Events and Revision Plan"
      className="bg-white dark:bg-[#102135] border border-[#E7E7E2] dark:border-[#1F354D] rounded-3xl p-5 space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xl font-bold text-[#003049ff] dark:text-white">
          My Events &amp; Revision
        </h2>
        <button
          type="button"
          onClick={() => setComposerOpen((v) => !v)}
          aria-expanded={composerOpen}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#F3F4F1] dark:bg-[#162B43] text-xs font-semibold text-[#003049ff] dark:text-white hover:bg-[#E7E9E3] dark:hover:bg-[#1D3754] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add Slot</span>
        </button>
      </div>

      {composerOpen && (
        <form
          onSubmit={handleSubmit}
          className="p-3.5 rounded-2xl bg-[#F7F7F5] dark:bg-[#162B43] border border-[#E3EAF0] dark:border-[#1F354D] space-y-2.5"
        >
          <input
            type="text"
            aria-label="Study session focus title"
            placeholder="e.g., Revise coronary arteries"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-[#E3EAF0] dark:border-[#1F354D] bg-white dark:bg-[#003049ff] px-3 py-2 text-xs text-[#003049ff] dark:text-[#eae2b7ff]"
          />
          <div className="grid grid-cols-3 gap-2">
            <select
              aria-label="Study session subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="col-span-2 rounded-xl border border-[#E3EAF0] dark:border-[#1F354D] bg-white dark:bg-[#003049ff] px-2.5 py-2 text-xs text-[#003049ff] dark:text-[#eae2b7ff]"
            >
              {QUICK_SUBJECTS.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>
            <input
              type="number"
              aria-label="Estimated minutes"
              min={5}
              max={180}
              value={minutes}
              onChange={(e) => setMinutes(Number(e.target.value))}
              className="rounded-xl border border-[#E3EAF0] dark:border-[#1F354D] bg-white dark:bg-[#003049ff] px-2.5 py-2 text-xs font-mono tabular-nums text-[#003049ff] dark:text-[#eae2b7ff]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#64748B] dark:text-[#9FB1C5] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="px-3 py-1.5 rounded-lg bg-[#d62828ff] dark:bg-[#d62828ff] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
            >
              Save Event
            </button>
          </div>
        </form>
      )}

      {/* 1. Sky Blue Event: Active Recall / Spaced Repetition */}
      <div className="rounded-2xl bg-[#DFF3FD] dark:bg-[#0F2C3D] border border-[#BCE6FA] dark:border-[#1B4A63] p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#0F2942] dark:text-[#BAE6FD]">
          <span className="inline-flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Active Recall Queue</span>
          </span>
          <span className="font-mono tabular-nums">Today</span>
        </div>
        <p className="text-xs leading-relaxed text-[#274563] dark:text-[#D5EEFA]">
          {dueCardsCount > 0
            ? `${dueCardsCount} spaced repetition flashcards are due for SM-2 active recall across anatomy, histology, and physiology.`
            : 'All SM-2 flashcards are caught up for today. Jump in anytime for extra bonus review.'}
        </p>
        <Link
          to="/academy/flashcards"
          className="inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-xl bg-white/90 dark:bg-[#102135] text-xs font-semibold text-[#0F2942] dark:text-white hover:bg-white transition-colors"
        >
          <span>Review {dueCardsCount} Due Cards</span>
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* 2. Lavender Event: Recommended Next Lesson */}
      {nextModule && (
        <div className="rounded-2xl bg-[#F1DFFE] dark:bg-[#281E3D] border border-[#DFC0FA] dark:border-[#4A3670] p-4 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#3B0764] dark:text-[#E9D5FF]">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Next Lesson</span>
            </span>
            <span className="font-mono tabular-nums">{nextModule.estimatedMinutes} min</span>
          </div>
          <div className="text-sm font-bold text-[#1F093D] dark:text-white leading-snug">
            {nextModule.title}
          </div>
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-[11px] text-[#5B21B6] dark:text-[#D8B4FE]">
              {nextModule.subject} · {nextModule.level}
            </span>
            <Link
              to={nextModule.studyLink}
              className="text-xs font-semibold text-[#3B0764] dark:text-white underline underline-offset-2"
            >
              Open Lesson
            </Link>
          </div>
        </div>
      )}

      {/* 3. Butter Yellow Event: Weak-Topic Remediation or Diagnostic Check */}
      <div className="rounded-2xl bg-[#FEF2C3] dark:bg-[#332B10] border border-[#FDE68A] dark:border-[#5C4B18] p-4 space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#713F12] dark:text-[#FEF08A]">
          <span className="inline-flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{topWeak ? 'Priority Remediation' : 'Diagnostic Checkpoint'}</span>
          </span>
          <span className="font-mono tabular-nums">
            {topWeak ? `${topWeak.accuracyPercent}%` : 'Baseline'}
          </span>
        </div>
        <p className="text-xs leading-relaxed text-[#57340E] dark:text-[#FEF9C3]">
          {topWeak
            ? `${topWeak.subject} is currently below the 70% mastery threshold. Run targeted questions and flashcards to raise retention.`
            : 'Complete a diagnostic quiz or timed practice exam so JeevaAcademy can identify any weak subjects below 70%.'}
        </p>
        <Link
          to={
            topWeak
              ? `/academy/quizzes?subject=${encodeURIComponent(topWeak.subject)}`
              : '/academy/quizzes'
          }
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#713F12] dark:text-[#FEF08A] underline underline-offset-2"
        >
          <span>{topWeak ? `Drill ${topWeak.subject}` : 'Launch Practice Quiz'}</span>
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* 4. Mint Green Event List: Interactive Revision Schedule Slots */}
      <div className="space-y-2.5 pt-1">
        <div className="flex items-center justify-between text-xs font-semibold text-[#64748B] dark:text-[#9FB1C5]">
          <span className="inline-flex items-center gap-1.5">
            <CalendarClock className="w-3.5 h-3.5 text-[#d62828ff]" aria-hidden="true" />
            <span>Revision Schedule</span>
          </span>
          <Link to="/academy/workspace" className="text-[#d62828ff] dark:text-[#f77f00ff] hover:underline">
            Full 7-Day Plan
          </Link>
        </div>

        {prioritySlots.map((slot) => {
          const isCustom = slot.taskType === 'custom';
          return (
            <div
              key={slot.id}
              className={`rounded-2xl p-3.5 border transition-colors ${
                slot.completed
                  ? 'bg-[#D8F9E2] dark:bg-[#0D2E22] border-[#A7F3D0] dark:border-[#1C5B42]'
                  : 'bg-[#F7F7F5] dark:bg-[#162B43] border-[#E7E7E2] dark:border-[#1F354D]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onToggleSlotCompleted(slot.id)}
                  className="flex items-start gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
                >
                  {slot.completed ? (
                    <CheckCircle2
                      className="w-4 h-4 text-[#15803D] dark:text-[#6EE7B7] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <Circle
                      className="w-4 h-4 text-[#64748B] dark:text-[#9FB1C5] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono tabular-nums text-[#64748B] dark:text-[#9FB1C5]">
                      {slot.dayLabel} · {slot.estimatedMinutes} min
                    </div>
                    <div
                      className={`text-xs font-semibold leading-snug mt-0.5 ${
                        slot.completed
                          ? 'line-through text-[#166534] dark:text-[#86EFAC]'
                          : 'text-[#003049ff] dark:text-white'
                      }`}
                    >
                      {slot.focusTitle}
                    </div>
                  </div>
                </button>
                {isCustom && (
                  <button
                    type="button"
                    onClick={() => onRemoveCustomSlot(slot.id)}
                    aria-label={`Remove ${slot.focusTitle}`}
                    className="p-1 text-[#64748B] hover:text-rose-600 shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Workspace Summary Footer inside Sidebar */}
      <div className="pt-3 border-t border-[#E7E7E2] dark:border-[#1F354D] flex items-center justify-between text-xs text-[#64748B] dark:text-[#9FB1C5]">
        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
          <NotebookPen className="w-3.5 h-3.5 text-[#d62828ff]" aria-hidden="true" />
          <span>
            {notesCount} notes · {bookmarksCount} bookmarks
          </span>
        </span>
        <Link
          to="/academy/workspace"
          className="font-semibold text-[#003049ff] dark:text-white hover:underline"
        >
          Workspace →
        </Link>
      </div>
    </aside>
  );
};
