import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  CalendarClock,
  CheckSquare,
  Download,
  NotebookPen,
  Plus,
  RotateCcw,
  Square,
  Trash2,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { ACADEMY_MODULES, ACADEMY_SRS_CARDS, LEARNER_TRACKS } from '../data/academyData';
import {
  buildAcademyProgressMarkdown,
  buildWeeklyRevisionPlan,
  computeSubjectAnalytics,
  formatIsoDate,
  getDueFlashcards,
  identifyWeakTopics,
} from '../utils/academyLogic';
import { AcademySubNav } from '../components/academy/AcademySubNav';
import {
  Button,
  EmptyState,
  MetadataRow,
  SurfaceCard,
  TextInput,
} from '../components/ui/Primitives';

const SUBJECT_CHOICES = [
  'Human Anatomy',
  'Human Physiology',
  'Cell Biology',
  'Histology',
  'Genetics',
  'Molecular Biology',
  'Microbiology',
  'Biochemistry',
  'Immunology',
  'Pathology',
  'Embryology',
  'Pharmacology Education',
  'Botany',
  'Zoology',
  'Ecology',
  'Evolution',
  'General Science',
];

export const AcademyWorkspacePage: React.FC = () => {
  const {
    academy,
    saveNote,
    deleteNote,
    toggleBookmark,
    toggleScheduleSlotCompleted,
    addCustomScheduleSlot,
    removeCustomScheduleSlot,
    resetAcademyProgress,
  } = useAcademy();

  const [confirmReset, setConfirmReset] = useState(false);

  // Notes editor state
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteSubject, setNoteSubject] = useState('Human Anatomy');
  const [noteContent, setNoteContent] = useState('');
  const [noteSearch, setNoteSearch] = useState('');

  // Custom revision slot state
  const [slotTitle, setSlotTitle] = useState('');
  const [slotSubject, setSlotSubject] = useState('Human Physiology');
  const [slotMinutes, setSlotMinutes] = useState(25);

  const dueCount = useMemo(
    () => getDueFlashcards(ACADEMY_SRS_CARDS, academy.srsMap).length,
    [academy.srsMap]
  );

  const weakTopics = useMemo(() => {
    const analytics = computeSubjectAnalytics(
      academy.attempts,
      academy.completedModuleIds,
      ACADEMY_MODULES
    );
    return identifyWeakTopics(analytics, 70);
  }, [academy.attempts, academy.completedModuleIds]);

  const weeklyPlan = useMemo(
    () =>
      buildWeeklyRevisionPlan({
        trackId: academy.selectedTrack,
        modules: ACADEMY_MODULES,
        completedModuleIds: academy.completedModuleIds,
        weakTopics,
        dueCardCount: dueCount,
        completedScheduleIds: academy.completedScheduleIds,
      }),
    [academy.selectedTrack, academy.completedModuleIds, weakTopics, dueCount, academy.completedScheduleIds]
  );

  const filteredNotes = useMemo(() => {
    const q = noteSearch.trim().toLowerCase();
    if (!q) return academy.notes;
    return academy.notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.subject.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q)
    );
  }, [academy.notes, noteSearch]);

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;
    saveNote({
      id: editingId,
      title: noteTitle,
      subject: noteSubject,
      content: noteContent,
    });
    setEditingId(undefined);
    setNoteTitle('');
    setNoteContent('');
  };

  const handleAddSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slotTitle.trim()) return;
    addCustomScheduleSlot({
      dayLabel: 'Custom',
      dateIso: formatIsoDate(new Date()),
      focusTitle: slotTitle.trim(),
      subject: slotSubject,
      taskType: 'custom',
      estimatedMinutes: Math.max(5, Math.min(180, Number(slotMinutes) || 20)),
    });
    setSlotTitle('');
  };

  const resolveBookmarkHref = (kind: string, subject: string): string => {
    if (kind === 'flashcard') return `/academy/flashcards?subject=${encodeURIComponent(subject)}`;
    if (kind === 'labelling') return '/academy/quizzes?mode=labelling';
    if (kind === 'module') return '/academy/paths';
    return `/academy/quizzes?subject=${encodeURIComponent(subject)}`;
  };

  const activeTrack =
    LEARNER_TRACKS.find((t) => t.id === academy.selectedTrack) ?? LEARNER_TRACKS[0];

  const handleExportMarkdown = () => {
    const markdown = buildAcademyProgressMarkdown({
      snapshot: academy,
      trackTitle: activeTrack.title,
      modules: ACADEMY_MODULES,
      flashcards: ACADEMY_SRS_CARDS,
    });
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jeeva-academy-progress-${formatIsoDate(new Date())}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJsonBackup = () => {
    const blob = new Blob([JSON.stringify(academy, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jeeva-academy-backup-${formatIsoDate(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const allSlots = [...weeklyPlan, ...academy.customScheduleSlots];
  const doneSlotsCount = allSlots.filter((s) => s.completed).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <header className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <MetadataRow
              items={[
                'Personal Study Workspace',
                `${academy.notes.length} Notes`,
                `${academy.bookmarks.length} Bookmarks`,
                `${doneSlotsCount}/${allSlots.length} Sessions Done`,
              ]}
            />
            <h1 className="text-3xl font-bold text-[#003049ff] dark:text-white">
              Personal Notes, Bookmarks &amp; Revision Schedule
            </h1>
            <p className="text-base text-[#64748B] dark:text-[#9FB1C5]">
              Keep structured clinical &amp; biological notes, revisit bookmarked questions and modules, export study progress reports, and manage your 7-day spaced revision plan.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" onClick={handleExportMarkdown}>
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Export Progress (.md)</span>
            </Button>
            <Button variant="secondary" size="sm" onClick={handleExportJsonBackup}>
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Backup (.json)</span>
            </Button>
            {!confirmReset ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setConfirmReset(true)}
                className="!text-rose-700 dark:!text-rose-300"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Reset Progress</span>
              </Button>
            ) : (
              <div className="inline-flex items-center gap-1.5">
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    resetAcademyProgress();
                    setConfirmReset(false);
                  }}
                >
                  Confirm Clear All
                </Button>
                <Button variant="secondary" size="sm" onClick={() => setConfirmReset(false)}>
                  Cancel
                </Button>
              </div>
            )}
          </div>
        </div>
        <AcademySubNav />
      </header>

      {/* Top Grid: Personal Notes + Bookmarks Vault */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Personal Notes */}
        <SurfaceCard className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-[#003049ff] dark:text-white flex items-center gap-2">
              <NotebookPen className="w-5 h-5 text-[#d62828ff]" aria-hidden="true" />
              <span>Personal Study Notes</span>
            </h2>
            {editingId && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setEditingId(undefined);
                  setNoteTitle('');
                  setNoteContent('');
                }}
              >
                Cancel Edit
              </Button>
            )}
          </div>

          <form onSubmit={handleSaveNote} className="space-y-3 p-4 rounded-xl bg-[#eae2b7ff] dark:bg-[#162B43] border border-[#E3EAF0] dark:border-[#1F354D]">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <TextInput
                  id="note-title"
                  label="Note Title"
                  placeholder="e.g., Cardiac Cycle & Heart Sounds Summary"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="note-subject"
                  className="text-sm font-medium text-[#003049ff] dark:text-[#eae2b7ff]"
                >
                  Subject
                </label>
                <select
                  id="note-subject"
                  value={noteSubject}
                  onChange={(e) => setNoteSubject(e.target.value)}
                  className="w-full rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-white dark:bg-[#003049ff] px-3 py-2.5 text-sm text-[#003049ff] dark:text-[#eae2b7ff] min-h-[42px]"
                >
                  {SUBJECT_CHOICES.map((subj) => (
                    <option key={subj} value={subj}>
                      {subj}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="note-content"
                className="text-sm font-medium text-[#003049ff] dark:text-[#eae2b7ff]"
              >
                Study Summary
              </label>
              <textarea
                id="note-content"
                rows={3}
                placeholder="Write concise key mechanisms, clinical pearls, or diagrams to revisit..."
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                className="w-full rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-white dark:bg-[#003049ff] px-3.5 py-2.5 text-sm text-[#003049ff] dark:text-[#eae2b7ff]"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={!noteTitle.trim() || !noteContent.trim()}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{editingId ? 'Update Note' : 'Save Study Note'}</span>
            </Button>
          </form>

          {academy.notes.length > 0 && (
            <TextInput
              id="note-search"
              placeholder="Search saved notes by title, subject, or keyword..."
              value={noteSearch}
              onChange={(e) => setNoteSearch(e.target.value)}
            />
          )}

          {filteredNotes.length === 0 ? (
            <EmptyState
              title="No study notes saved yet"
              description="Capture your personal biology or clinical revision summaries above. Notes stay stored locally in your browser."
            />
          ) : (
            <div className="space-y-3">
              {filteredNotes.map((note) => (
                <div
                  key={note.id}
                  className="p-4 rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-white dark:bg-[#003049ff] space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <MetadataRow
                        items={[
                          note.subject,
                          new Date(note.updatedAt).toLocaleDateString(),
                        ]}
                      />
                      <h3 className="text-base font-semibold text-[#003049ff] dark:text-white mt-0.5">
                        {note.title}
                      </h3>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(note.id);
                          setNoteTitle(note.title);
                          setNoteSubject(note.subject);
                          setNoteContent(note.content);
                        }}
                        className="text-xs font-medium text-[#d62828ff] dark:text-[#f77f00ff] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteNote(note.id)}
                        aria-label={`Delete note ${note.title}`}
                        className="p-1 text-[#64748B] hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-[#64748B] dark:text-[#9FB1C5] whitespace-pre-line">
                    {note.content}
                  </p>
                </div>
              ))}
            </div>
          )}
        </SurfaceCard>

        {/* Bookmarks Vault */}
        <SurfaceCard className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-[#003049ff] dark:text-white flex items-center gap-2">
              <Bookmark className="w-5 h-5 text-[#d62828ff]" aria-hidden="true" />
              <span>Bookmarked Revision Items</span>
            </h2>
            <span className="font-mono text-xs tabular-nums text-[#64748B] dark:text-[#9FB1C5]">
              {academy.bookmarks.length} saved
            </span>
          </div>

          {academy.bookmarks.length === 0 ? (
            <EmptyState
              title="No bookmarks saved"
              description="Click the bookmark icon on any learning module, quiz question, labelling challenge, or flashcard to pin it here."
            />
          ) : (
            <div className="space-y-2.5">
              {academy.bookmarks.map((bm) => (
                <div
                  key={bm.id}
                  className="p-3.5 rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#162B43] flex items-start justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <MetadataRow items={[bm.kind, bm.subject]} />
                    <Link
                      to={resolveBookmarkHref(bm.kind, bm.subject)}
                      className="block text-sm font-semibold text-[#003049ff] dark:text-white hover:text-[#d62828ff] dark:hover:text-[#f77f00ff] truncate"
                    >
                      {bm.title}
                    </Link>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      toggleBookmark({
                        kind: bm.kind,
                        targetId: bm.targetId,
                        title: bm.title,
                        subject: bm.subject,
                      })
                    }
                    aria-label={`Remove bookmark ${bm.title}`}
                    className="p-1 text-[#64748B] hover:text-rose-600 shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </SurfaceCard>
      </div>

      {/* 7-Day Adaptive Revision Schedule */}
      <SurfaceCard className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-[#003049ff] dark:text-white flex items-center gap-2">
              <CalendarClock className="w-5 h-5 text-[#d62828ff]" aria-hidden="true" />
              <span>7-Day Adaptive Revision Schedule</span>
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#9FB1C5]">
              Automatically combines your due SM-2 spaced repetition queue, weak-topic remediation, and upcoming modules from your active learning track.
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-[#d62828ff] dark:text-[#f77f00ff]">
            {dueCount} SRS due · {weakTopics.length} weak topics flagged
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {[...weeklyPlan, ...academy.customScheduleSlots].map((slot) => {
            const isCustom = slot.taskType === 'custom';
            return (
              <div
                key={slot.id}
                className={`p-4 rounded-lg border flex flex-col justify-between gap-3 ${
                  slot.completed
                    ? 'border-[#d62828ff] bg-[#eae2b7ff] dark:bg-[#3A1515] dark:border-[#f77f00ff]'
                    : 'border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#162B43]'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <MetadataRow
                      items={[slot.dayLabel, slot.dateIso, `${slot.estimatedMinutes} min`]}
                    />
                    {isCustom && (
                      <button
                        type="button"
                        onClick={() => removeCustomScheduleSlot(slot.id)}
                        aria-label={`Remove ${slot.focusTitle}`}
                        className="text-[#64748B] hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="text-sm font-semibold text-[#003049ff] dark:text-white">
                    {slot.focusTitle}
                  </div>
                  <div className="text-xs text-[#64748B] dark:text-[#9FB1C5]">
                    {slot.subject}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleScheduleSlotCompleted(slot.id)}
                  className="inline-flex items-center gap-2 text-xs font-medium text-[#003049ff] dark:text-[#eae2b7ff] hover:text-[#d62828ff] cursor-pointer"
                >
                  {slot.completed ? (
                    <CheckSquare className="w-4 h-4 text-[#d62828ff]" aria-hidden="true" />
                  ) : (
                    <Square className="w-4 h-4 text-[#64748B]" aria-hidden="true" />
                  )}
                  <span>{slot.completed ? 'Session Completed' : 'Mark Session Done'}</span>
                </button>
              </div>
            );
          })}
        </div>

        <form
          onSubmit={handleAddSlot}
          className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-4 border-t border-[#E3EAF0] dark:border-[#1F354D] items-end"
        >
          <div className="sm:col-span-5">
            <TextInput
              id="custom-slot-title"
              label="Add Custom Revision Session"
              placeholder="e.g., Redraw Nephron Countercurrent Multiplier"
              value={slotTitle}
              onChange={(e) => setSlotTitle(e.target.value)}
            />
          </div>
          <div className="sm:col-span-3 flex flex-col gap-1.5">
            <label
              htmlFor="custom-slot-subject"
              className="text-sm font-medium text-[#003049ff] dark:text-[#eae2b7ff]"
            >
              Subject
            </label>
            <select
              id="custom-slot-subject"
              value={slotSubject}
              onChange={(e) => setSlotSubject(e.target.value)}
              className="w-full rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-white dark:bg-[#003049ff] px-3 py-2.5 text-sm text-[#003049ff] dark:text-[#eae2b7ff] min-h-[42px]"
            >
              {SUBJECT_CHOICES.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <TextInput
              id="custom-slot-mins"
              type="number"
              min={5}
              max={180}
              label="Minutes"
              value={slotMinutes}
              onChange={(e) => setSlotMinutes(Number(e.target.value))}
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" variant="secondary" className="w-full" disabled={!slotTitle.trim()}>
              Add Slot
            </Button>
          </div>
        </form>
      </SurfaceCard>
    </div>
  );
};
