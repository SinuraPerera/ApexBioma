import type {
  AcademyFlashcard,
  AcademyProgressSnapshot,
  BookmarkItem,
  LearnerTrackId,
  QuizAttemptRecord,
  RevisionPlanSlot,
  StudyNote,
} from './academyLogic';

const ACADEMY_STORAGE_KEY = 'jeevalink.academy.v1';

export const DEFAULT_ACADEMY_PROGRESS: AcademyProgressSnapshot = {
  selectedTrack: 'medical',
  completedModuleIds: [],
  attempts: [],
  srsMap: {},
  notes: [],
  bookmarks: [],
  customScheduleSlots: [],
  completedScheduleIds: [],
  customFlashcards: [],
};

const VALID_TRACKS: LearnerTrackId[] = [
  'school-biology',
  'advanced-biology',
  'medical',
  'nursing',
  'general-science',
];

export function loadAcademyProgress(): AcademyProgressSnapshot {
  if (typeof window === 'undefined') return DEFAULT_ACADEMY_PROGRESS;
  try {
    const raw = window.localStorage.getItem(ACADEMY_STORAGE_KEY);
    if (!raw) return DEFAULT_ACADEMY_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<AcademyProgressSnapshot>;
    const selectedTrack =
      parsed.selectedTrack && VALID_TRACKS.includes(parsed.selectedTrack)
        ? parsed.selectedTrack
        : DEFAULT_ACADEMY_PROGRESS.selectedTrack;

    return {
      selectedTrack,
      completedModuleIds: Array.isArray(parsed.completedModuleIds)
        ? parsed.completedModuleIds
        : [],
      attempts: Array.isArray(parsed.attempts) ? (parsed.attempts as QuizAttemptRecord[]) : [],
      srsMap: parsed.srsMap && typeof parsed.srsMap === 'object' ? parsed.srsMap : {},
      notes: Array.isArray(parsed.notes) ? (parsed.notes as StudyNote[]) : [],
      bookmarks: Array.isArray(parsed.bookmarks) ? (parsed.bookmarks as BookmarkItem[]) : [],
      customScheduleSlots: Array.isArray(parsed.customScheduleSlots)
        ? (parsed.customScheduleSlots as RevisionPlanSlot[])
        : [],
      completedScheduleIds: Array.isArray(parsed.completedScheduleIds)
        ? parsed.completedScheduleIds
        : [],
      customFlashcards: Array.isArray(parsed.customFlashcards)
        ? (parsed.customFlashcards as AcademyFlashcard[])
        : [],
    };
  } catch {
    return DEFAULT_ACADEMY_PROGRESS;
  }
}

export function saveAcademyProgress(snapshot: AcademyProgressSnapshot): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ACADEMY_STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Gracefully handle quota limits
  }
}

export function clearAcademyProgress(): AcademyProgressSnapshot {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(ACADEMY_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
  return DEFAULT_ACADEMY_PROGRESS;
}
