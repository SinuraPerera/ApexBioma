import type { CuratedSourceReviewStatus } from '../data/knowledgeRepository';

export type LearnerTrackId =
  | 'school-biology'
  | 'advanced-biology'
  | 'medical'
  | 'nursing'
  | 'general-science';

export interface LearnerTrack {
  id: LearnerTrackId;
  title: string;
  audience: string;
  description: string;
  weeklyHoursTarget: number;
  coreSubjects: string[];
}

export interface AcademyModule {
  id: string;
  title: string;
  subject: string;
  tracks: LearnerTrackId[];
  level: 'Foundational' | 'Intermediate' | 'Clinical';
  estimatedMinutes: number;
  summary: string;
  studyLink: string;
  sourceId: string;
  sourceRef: string;
  reviewStatus: CuratedSourceReviewStatus;
  lastReviewedAt: string;
}

export type AcademyQuestionType =
  | 'mcq'
  | 'anatomy-id'
  | 'image-id'
  | 'histology-id'
  | 'case-based';

export type ScientificPlateId =
  | 'plate-mitochondrion-tem'
  | 'plate-gram-envelope'
  | 'plate-dna-replication'
  | 'plate-histo-cardiac'
  | 'plate-histo-respiratory'
  | 'plate-histo-glomerulus'
  | 'plate-histo-hepatic'
  | 'plate-anatomy-heart'
  | 'plate-anatomy-nephron'
  | 'plate-anatomy-brain';

export interface AcademyQuestion {
  id: string;
  type: AcademyQuestionType;
  subject: string;
  tracks: LearnerTrackId[];
  difficulty: 'Foundational' | 'Intermediate' | 'Clinical';
  vignette?: string;
  plateId?: ScientificPlateId;
  plateCaption?: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  sourceId: string;
  sourceRef: string;
  reviewStatus: CuratedSourceReviewStatus;
  lastReviewedAt: string;
}

export interface AnatomyLabellingPin {
  id: string;
  pinNumber: number;
  x: number;
  y: number;
  correctLabel: string;
  hint: string;
  explanation: string;
}

export interface AnatomyLabellingChallenge {
  id: string;
  title: string;
  subject: string;
  plateId: 'plate-anatomy-heart' | 'plate-anatomy-nephron' | 'plate-anatomy-brain';
  tracks: LearnerTrackId[];
  instructions: string;
  sourceId: string;
  sourceRef: string;
  reviewStatus: CuratedSourceReviewStatus;
  lastReviewedAt: string;
  pins: AnatomyLabellingPin[];
  labelBank: string[];
}

export interface AcademyFlashcard {
  id: string;
  subject: string;
  tracks: LearnerTrackId[];
  front: string;
  back: string;
  hint: string;
  sourceId: string;
  sourceRef: string;
  reviewStatus: CuratedSourceReviewStatus;
  lastReviewedAt: string;
}

export type SrsRating = 'again' | 'hard' | 'good' | 'easy';

export interface SrsCardState {
  cardId: string;
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  dueDate: string; // YYYY-MM-DD
  lastReviewedAt: string;
  lastRating: SrsRating;
}

export interface QuizAttemptRecord {
  id: string;
  title: string;
  mode: AcademyQuestionType | 'timed-exam' | 'labelling' | 'mixed';
  subject: string;
  totalQuestions: number;
  correctCount: number;
  percentage: number;
  durationSeconds: number;
  completedAt: string;
  perQuestionResults: Array<{
    questionId: string;
    subject: string;
    correct: boolean;
  }>;
}

export interface StudyNote {
  id: string;
  title: string;
  subject: string;
  content: string;
  updatedAt: string;
}

export interface BookmarkItem {
  id: string;
  kind: 'module' | 'question' | 'flashcard' | 'labelling';
  targetId: string;
  title: string;
  subject: string;
  createdAt: string;
}

export interface RevisionPlanSlot {
  id: string;
  dayLabel: string;
  dateIso: string;
  focusTitle: string;
  subject: string;
  taskType: 'srs-review' | 'weak-topic' | 'module' | 'timed-exam' | 'custom';
  estimatedMinutes: number;
  completed: boolean;
}

export interface SubjectAnalyticsRow {
  subject: string;
  attempts: number;
  questionsAnswered: number;
  correctAnswers: number;
  accuracyPercent: number;
  completedModules: number;
  totalModules: number;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  criteriaLabel: string;
  unlocked: boolean;
  progressText: string;
}

export interface AcademyProgressSnapshot {
  selectedTrack: LearnerTrackId;
  completedModuleIds: string[];
  attempts: QuizAttemptRecord[];
  srsMap: Record<string, SrsCardState>;
  notes: StudyNote[];
  bookmarks: BookmarkItem[];
  customScheduleSlots: RevisionPlanSlot[];
  completedScheduleIds: string[];
  customFlashcards?: AcademyFlashcard[];
}

export const QUESTION_TYPE_LABELS: Record<AcademyQuestionType, string> = {
  mcq: 'Multiple Choice',
  'anatomy-id': 'Anatomy ID',
  'image-id': 'Image Identification',
  'histology-id': 'Histology Spotter',
  'case-based': 'Case Vignette',
};

export const OFFICIAL_EXAM_DISCLAIMER =
  'JeevaAcademy Curated Practice Material: Questions and clinical vignettes are original educational exercises anchored to open peer-reviewed textbooks and anatomical standards. They are not official government, A/L, MBBS, nursing council, or licensing examination papers.';

export function formatIsoDate(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysToIsoDate(isoDate: string, days: number): string {
  const base = new Date(`${isoDate}T00:00:00Z`);
  base.setUTCDate(base.getUTCDate() + days);
  return formatIsoDate(base);
}

export function createInitialSrsState(cardId: string, nowDate: Date = new Date()): SrsCardState {
  const today = formatIsoDate(nowDate);
  return {
    cardId,
    repetitions: 0,
    intervalDays: 0,
    easeFactor: 2.5,
    dueDate: today,
    lastReviewedAt: nowDate.toISOString(),
    lastRating: 'good',
  };
}

/**
 * Deterministic SM-2-aligned Spaced Repetition scheduler.
 */
export function scheduleSpacedRepetitionCard(
  prevState: SrsCardState | undefined,
  cardId: string,
  rating: SrsRating,
  nowDate: Date = new Date()
): SrsCardState {
  const current = prevState ?? createInitialSrsState(cardId, nowDate);
  const todayIso = formatIsoDate(nowDate);

  let repetitions = current.repetitions;
  let intervalDays = current.intervalDays;
  let easeFactor = current.easeFactor;

  if (rating === 'again') {
    repetitions = 0;
    intervalDays = 0; // Due again immediately / same day
    easeFactor = Math.max(1.3, Number((easeFactor - 0.2).toFixed(2)));
  } else if (rating === 'hard') {
    repetitions = Math.max(1, repetitions + 1);
    intervalDays = current.intervalDays <= 1 ? 1 : Math.max(2, Math.round(current.intervalDays * 1.2));
    easeFactor = Math.max(1.3, Number((easeFactor - 0.15).toFixed(2)));
  } else if (rating === 'good') {
    repetitions += 1;
    if (repetitions === 1) {
      intervalDays = 1;
    } else if (repetitions === 2) {
      intervalDays = 6;
    } else {
      intervalDays = Math.max(1, Math.round(current.intervalDays * easeFactor));
    }
  } else {
    // easy
    repetitions += 1;
    easeFactor = Number((easeFactor + 0.15).toFixed(2));
    if (repetitions === 1) {
      intervalDays = 4;
    } else if (repetitions === 2) {
      intervalDays = 8;
    } else {
      intervalDays = Math.max(2, Math.round(current.intervalDays * easeFactor * 1.3));
    }
  }

  return {
    cardId,
    repetitions,
    intervalDays,
    easeFactor,
    dueDate: intervalDays === 0 ? todayIso : addDaysToIsoDate(todayIso, intervalDays),
    lastReviewedAt: nowDate.toISOString(),
    lastRating: rating,
  };
}

export function previewSrsIntervals(
  prevState: SrsCardState | undefined,
  cardId: string,
  nowDate: Date = new Date()
): Record<SrsRating, string> {
  const ratings: SrsRating[] = ['again', 'hard', 'good', 'easy'];
  const out = {} as Record<SrsRating, string>;
  for (const r of ratings) {
    const next = scheduleSpacedRepetitionCard(prevState, cardId, r, nowDate);
    out[r] = next.intervalDays === 0 ? 'Today' : `${next.intervalDays}d`;
  }
  return out;
}

export function getDueFlashcards(
  cards: AcademyFlashcard[],
  srsMap: Record<string, SrsCardState>,
  todayIso: string = formatIsoDate(new Date())
): AcademyFlashcard[] {
  return cards.filter((card) => {
    const state = srsMap[card.id];
    if (!state) return true;
    return state.dueDate <= todayIso;
  });
}

export function scoreAcademyQuestions(
  questions: AcademyQuestion[],
  selectedAnswers: Record<string, number>
): {
  total: number;
  answered: number;
  correct: number;
  percentage: number;
  perQuestionResults: Array<{ questionId: string; subject: string; correct: boolean }>;
} {
  let answered = 0;
  let correct = 0;
  const perQuestionResults: Array<{ questionId: string; subject: string; correct: boolean }> = [];

  for (const q of questions) {
    const picked = selectedAnswers[q.id];
    const isAnswered = typeof picked === 'number';
    if (isAnswered) answered += 1;
    const isCorrect = isAnswered && picked === q.correctIndex;
    if (isCorrect) correct += 1;
    perQuestionResults.push({
      questionId: q.id,
      subject: q.subject,
      correct: isCorrect,
    });
  }

  return {
    total: questions.length,
    answered,
    correct,
    percentage: questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0,
    perQuestionResults,
  };
}

export function scoreLabellingChallenge(
  challenge: AnatomyLabellingChallenge,
  selections: Record<string, string>
): {
  totalPins: number;
  answeredPins: number;
  correctPins: number;
  percentage: number;
  pinOutcomes: Record<string, boolean>;
} {
  let answeredPins = 0;
  let correctPins = 0;
  const pinOutcomes: Record<string, boolean> = {};

  for (const pin of challenge.pins) {
    const picked = selections[pin.id];
    if (picked && picked.trim().length > 0) {
      answeredPins += 1;
    }
    const isCorrect = picked === pin.correctLabel;
    pinOutcomes[pin.id] = isCorrect;
    if (isCorrect) correctPins += 1;
  }

  const totalPins = challenge.pins.length;
  return {
    totalPins,
    answeredPins,
    correctPins,
    percentage: totalPins > 0 ? Math.round((correctPins / totalPins) * 100) : 0,
    pinOutcomes,
  };
}

export function computeSubjectAnalytics(
  attempts: QuizAttemptRecord[],
  completedModuleIds: string[],
  modules: AcademyModule[]
): SubjectAnalyticsRow[] {
  const subjectSet = new Set<string>();
  for (const mod of modules) subjectSet.add(mod.subject);
  for (const attempt of attempts) {
    for (const r of attempt.perQuestionResults) {
      subjectSet.add(r.subject);
    }
  }

  const completedSet = new Set(completedModuleIds);
  const rows: SubjectAnalyticsRow[] = [];

  for (const subject of Array.from(subjectSet).sort()) {
    const subjectModules = modules.filter((m) => m.subject === subject);
    const completedModules = subjectModules.filter((m) => completedSet.has(m.id)).length;

    let questionsAnswered = 0;
    let correctAnswers = 0;
    let subjectAttempts = 0;

    for (const attempt of attempts) {
      const matchingResults = attempt.perQuestionResults.filter((r) => r.subject === subject);
      if (matchingResults.length > 0) {
        subjectAttempts += 1;
        questionsAnswered += matchingResults.length;
        correctAnswers += matchingResults.filter((r) => r.correct).length;
      }
    }

    const accuracyPercent =
      questionsAnswered > 0 ? Math.round((correctAnswers / questionsAnswered) * 100) : 0;

    rows.push({
      subject,
      attempts: subjectAttempts,
      questionsAnswered,
      correctAnswers,
      accuracyPercent,
      completedModules,
      totalModules: subjectModules.length,
    });
  }

  return rows;
}

export function identifyWeakTopics(
  analytics: SubjectAnalyticsRow[],
  thresholdPercent: number = 70
): SubjectAnalyticsRow[] {
  return analytics
    .filter((row) => row.questionsAnswered > 0 && row.accuracyPercent < thresholdPercent)
    .sort((a, b) => a.accuracyPercent - b.accuracyPercent || b.questionsAnswered - a.questionsAnswered);
}

export function buildWeeklyRevisionPlan(params: {
  trackId: LearnerTrackId;
  modules: AcademyModule[];
  completedModuleIds: string[];
  weakTopics: SubjectAnalyticsRow[];
  dueCardCount: number;
  completedScheduleIds: string[];
  startDate?: Date;
}): RevisionPlanSlot[] {
  const start = params.startDate ?? new Date();
  const trackModules = params.modules.filter((m) => m.tracks.includes(params.trackId));
  const incompleteModules = trackModules.filter((m) => !params.completedModuleIds.includes(m.id));
  const completedSet = new Set(params.completedScheduleIds);

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const slots: RevisionPlanSlot[] = [];

  for (let i = 0; i < 7; i += 1) {
    const d = new Date(start.getTime());
    d.setUTCDate(d.getUTCDate() + i);
    const dateIso = formatIsoDate(d);
    const dayLabel = i === 0 ? 'Today' : dayNames[d.getUTCDay()];

    if (i === 0 && params.dueCardCount > 0) {
      const id = `plan-${dateIso}-srs`;
      slots.push({
        id,
        dayLabel,
        dateIso,
        focusTitle: `Spaced Repetition Queue (${params.dueCardCount} cards due)`,
        subject: 'Active Recall',
        taskType: 'srs-review',
        estimatedMinutes: Math.max(10, Math.min(35, params.dueCardCount * 2)),
        completed: completedSet.has(id),
      });
      continue;
    }

    if (params.weakTopics.length > 0 && (i === 1 || i === 4)) {
      const weak = params.weakTopics[(i === 1 ? 0 : 1) % params.weakTopics.length];
      const id = `plan-${dateIso}-weak-${weak.subject}`;
      slots.push({
        id,
        dayLabel,
        dateIso,
        focusTitle: `Weak-Topic Remediation: ${weak.subject} (${weak.accuracyPercent}% accuracy)`,
        subject: weak.subject,
        taskType: 'weak-topic',
        estimatedMinutes: 25,
        completed: completedSet.has(id),
      });
      continue;
    }

    if (i === 6) {
      const id = `plan-${dateIso}-exam`;
      slots.push({
        id,
        dayLabel,
        dateIso,
        focusTitle: 'Timed Practice Examination Checkpoint',
        subject: 'Multi-Subject',
        taskType: 'timed-exam',
        estimatedMinutes: 20,
        completed: completedSet.has(id),
      });
      continue;
    }

    const nextMod = incompleteModules[i % Math.max(1, incompleteModules.length)];
    if (nextMod) {
      const id = `plan-${dateIso}-mod-${nextMod.id}`;
      slots.push({
        id,
        dayLabel,
        dateIso,
        focusTitle: nextMod.title,
        subject: nextMod.subject,
        taskType: 'module',
        estimatedMinutes: nextMod.estimatedMinutes,
        completed: completedSet.has(id),
      });
    } else {
      const id = `plan-${dateIso}-srs-maint`;
      slots.push({
        id,
        dayLabel,
        dateIso,
        focusTitle: 'Cumulative Spaced Repetition Maintenance',
        subject: 'All Subjects',
        taskType: 'srs-review',
        estimatedMinutes: 15,
        completed: completedSet.has(id),
      });
    }
  }

  return slots;
}

export function evaluateAchievements(state: AcademyProgressSnapshot): AchievementDefinition[] {
  const completedModules = state.completedModuleIds.length;
  const totalAttempts = state.attempts.length;
  const timedExams85 = state.attempts.filter(
    (a) => a.mode === 'timed-exam' && a.percentage >= 85
  ).length;
  const histologyPerfect = state.attempts.filter(
    (a) => a.mode === 'histology-id' && a.percentage === 100 && a.totalQuestions > 0
  ).length;
  const labellingPerfect = state.attempts.filter(
    (a) => a.mode === 'labelling' && a.percentage === 100 && a.totalQuestions > 0
  ).length;
  const srsReviewed = Object.keys(state.srsMap).length;
  const notesCount = state.notes.length;
  const bookmarksCount = state.bookmarks.length;

  return [
    {
      id: 'first-module',
      title: 'Foundation Builder',
      description: 'Completed your first structured subject module in JeevaAcademy.',
      criteriaLabel: 'Complete 1 module',
      unlocked: completedModules >= 1,
      progressText: `${Math.min(completedModules, 1)} / 1`,
    },
    {
      id: 'track-explorer',
      title: 'Curriculum Momentum',
      description: 'Completed at least 3 subject modules across your learning track.',
      criteriaLabel: 'Complete 3 modules',
      unlocked: completedModules >= 3,
      progressText: `${Math.min(completedModules, 3)} / 3`,
    },
    {
      id: 'quiz-starter',
      title: 'Diagnostic Check',
      description: 'Submitted a practice assessment with verified source review.',
      criteriaLabel: 'Complete 1 quiz',
      unlocked: totalAttempts >= 1,
      progressText: `${Math.min(totalAttempts, 1)} / 1`,
    },
    {
      id: 'exam-master',
      title: 'Timed Exam Distinction',
      description: 'Achieved 85% or higher in a timed practice examination.',
      criteriaLabel: 'Score >= 85% on timed exam',
      unlocked: timedExams85 >= 1,
      progressText: `${Math.min(timedExams85, 1)} / 1`,
    },
    {
      id: 'histology-spotter',
      title: 'Histology Microscopist',
      description: 'Identified all tissue slides correctly in a Histology Spotter session.',
      criteriaLabel: '100% on Histology Spotter',
      unlocked: histologyPerfect >= 1,
      progressText: `${Math.min(histologyPerfect, 1)} / 1`,
    },
    {
      id: 'labelling-precision',
      title: 'Anatomical Cartographer',
      description: 'Accurately labelled every pin in an interactive anatomy diagram challenge.',
      criteriaLabel: '100% on Anatomy Labelling',
      unlocked: labellingPerfect >= 1,
      progressText: `${Math.min(labellingPerfect, 1)} / 1`,
    },
    {
      id: 'srs-consistent',
      title: 'Active Recall Discipline',
      description: 'Scheduled at least 5 flashcards using the SM-2 spaced repetition engine.',
      criteriaLabel: 'Review 5 flashcards',
      unlocked: srsReviewed >= 5,
      progressText: `${Math.min(srsReviewed, 5)} / 5`,
    },
    {
      id: 'scholar-notes',
      title: 'Reflective Scholar',
      description: 'Created 2 study notes or saved 3 bookmarks for targeted revision.',
      criteriaLabel: '2 notes or 3 bookmarks',
      unlocked: notesCount >= 2 || bookmarksCount >= 3,
      progressText: notesCount >= 2 ? `${notesCount} notes` : `${Math.min(bookmarksCount, 3)} / 3 bookmarks`,
    },
  ];
}

export type ModuleStatusFilter = 'all' | 'completed' | 'upcoming';

export function filterAcademyModules(
  modules: AcademyModule[],
  params: {
    trackId: LearnerTrackId;
    searchQuery?: string;
    statusFilter?: ModuleStatusFilter;
    completedModuleIds: string[];
  }
): AcademyModule[] {
  const query = (params.searchQuery ?? '').trim().toLowerCase();
  const status = params.statusFilter ?? 'all';
  const completedSet = new Set(params.completedModuleIds);

  return modules.filter((mod) => {
    if (!mod.tracks.includes(params.trackId)) return false;
    const isDone = completedSet.has(mod.id);
    if (status === 'completed' && !isDone) return false;
    if (status === 'upcoming' && isDone) return false;

    if (query.length > 0) {
      const hay = `${mod.title} ${mod.subject} ${mod.summary} ${mod.level}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });
}

export function summarizeTrackModules(
  modules: AcademyModule[],
  trackId: LearnerTrackId,
  completedModuleIds: string[]
): { total: number; completed: number; upcoming: number; completionPercent: number } {
  const trackMods = modules.filter((m) => m.tracks.includes(trackId));
  const completedSet = new Set(completedModuleIds);
  const completed = trackMods.filter((m) => completedSet.has(m.id)).length;
  const total = trackMods.length;
  const upcoming = Math.max(0, total - completed);
  const completionPercent = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { total, completed, upcoming, completionPercent };
}

export type QuestionDifficultyFilter = 'all' | 'Foundational' | 'Intermediate' | 'Clinical';

export interface AssessmentSessionOptions {
  mode?: 'all-questions' | AcademyQuestionType | 'timed-exam';
  subject?: string;
  trackId?: LearnerTrackId;
  trackOnly?: boolean;
  difficulty?: QuestionDifficultyFilter;
  weakSubjects?: string[];
  onlyQuestionIds?: string[];
  maxCount?: number;
}

/**
 * Deterministically builds a filtered quiz or timed exam question set.
 * Prioritizes weak-topic questions first when weakSubjects is supplied.
 */
export function buildAssessmentSession(
  questions: AcademyQuestion[],
  options: AssessmentSessionOptions = {}
): AcademyQuestion[] {
  const {
    mode = 'all-questions',
    subject = 'all',
    trackId,
    trackOnly = false,
    difficulty = 'all',
    weakSubjects = [],
    onlyQuestionIds,
    maxCount,
  } = options;

  const onlyIdSet = onlyQuestionIds ? new Set(onlyQuestionIds) : null;
  const weakSet = new Set(weakSubjects);

  let pool = questions.filter((q) => {
    if (onlyIdSet && !onlyIdSet.has(q.id)) return false;
    if (mode !== 'all-questions' && mode !== 'timed-exam' && q.type !== mode) return false;
    if (subject !== 'all' && q.subject !== subject) return false;
    if (trackOnly && trackId && !q.tracks.includes(trackId)) return false;
    if (difficulty !== 'all' && q.difficulty !== difficulty) return false;
    return true;
  });

  if (mode === 'timed-exam' && pool.length === 0 && !onlyIdSet) {
    // Fallback to track/all questions so a timed exam always has questions available
    pool = questions.filter((q) => (!trackOnly || !trackId ? true : q.tracks.includes(trackId)));
  }

  if (weakSet.size > 0) {
    pool = [...pool].sort((a, b) => {
      const aWeak = weakSet.has(a.subject) ? 0 : 1;
      const bWeak = weakSet.has(b.subject) ? 0 : 1;
      return aWeak - bWeak;
    });
  }

  if (typeof maxCount === 'number' && maxCount > 0) {
    return pool.slice(0, maxCount);
  }
  return pool;
}

export interface SubjectBreakdownItem {
  subject: string;
  total: number;
  correct: number;
  accuracyPercent: number;
}

export interface AttemptBreakdown {
  total: number;
  answered: number;
  correct: number;
  incorrectCount: number;
  percentage: number;
  band: 'Distinction' | 'Proficient' | 'Developing';
  missedQuestionIds: string[];
  bySubject: SubjectBreakdownItem[];
  averageSecondsPerQuestion: number;
}

export function computeAttemptBreakdown(
  questions: AcademyQuestion[],
  selectedAnswers: Record<string, number>,
  durationSeconds: number = 0
): AttemptBreakdown {
  const scored = scoreAcademyQuestions(questions, selectedAnswers);
  const missedQuestionIds: string[] = [];
  const bySubjectMap = new Map<string, { total: number; correct: number }>();

  for (const r of scored.perQuestionResults) {
    if (!r.correct) missedQuestionIds.push(r.questionId);
    const prev = bySubjectMap.get(r.subject) ?? { total: 0, correct: 0 };
    bySubjectMap.set(r.subject, {
      total: prev.total + 1,
      correct: prev.correct + (r.correct ? 1 : 0),
    });
  }

  const bySubject: SubjectBreakdownItem[] = Array.from(bySubjectMap.entries())
    .map(([subject, counts]) => ({
      subject,
      total: counts.total,
      correct: counts.correct,
      accuracyPercent: counts.total > 0 ? Math.round((counts.correct / counts.total) * 100) : 0,
    }))
    .sort((a, b) => a.accuracyPercent - b.accuracyPercent || a.subject.localeCompare(b.subject));

  const band: AttemptBreakdown['band'] =
    scored.percentage >= 85
      ? 'Distinction'
      : scored.percentage >= 70
      ? 'Proficient'
      : 'Developing';

  return {
    total: scored.total,
    answered: scored.answered,
    correct: scored.correct,
    incorrectCount: Math.max(0, scored.total - scored.correct),
    percentage: scored.percentage,
    band,
    missedQuestionIds,
    bySubject,
    averageSecondsPerQuestion:
      scored.total > 0 && durationSeconds > 0
        ? Math.round(durationSeconds / scored.total)
        : 0,
  };
}

export type FlashcardMaturity = 'new' | 'learning' | 'mastered';

export function classifyFlashcardMaturity(state: SrsCardState | undefined): FlashcardMaturity {
  if (!state) return 'new';
  if (state.repetitions >= 2 && state.intervalDays >= 6) return 'mastered';
  return 'learning';
}

export interface FlashcardDeckStats {
  total: number;
  dueToday: number;
  newCount: number;
  learningCount: number;
  masteredCount: number;
  averageEase: number;
  retentionPercent: number;
}

export function computeFlashcardDeckStats(
  cards: AcademyFlashcard[],
  srsMap: Record<string, SrsCardState>,
  todayIso: string = formatIsoDate(new Date())
): FlashcardDeckStats {
  let dueToday = 0;
  let newCount = 0;
  let learningCount = 0;
  let masteredCount = 0;
  let easeSum = 0;
  let reviewedCount = 0;
  let retainedCount = 0;

  for (const card of cards) {
    const state = srsMap[card.id];
    const maturity = classifyFlashcardMaturity(state);
    if (maturity === 'new') newCount += 1;
    else if (maturity === 'learning') learningCount += 1;
    else masteredCount += 1;

    if (!state || state.dueDate <= todayIso) {
      dueToday += 1;
    }

    if (state) {
      reviewedCount += 1;
      easeSum += state.easeFactor;
      if (state.lastRating !== 'again') retainedCount += 1;
    }
  }

  return {
    total: cards.length,
    dueToday,
    newCount,
    learningCount,
    masteredCount,
    averageEase: reviewedCount > 0 ? Number((easeSum / reviewedCount).toFixed(2)) : 2.5,
    retentionPercent: reviewedCount > 0 ? Math.round((retainedCount / reviewedCount) * 100) : 0,
  };
}

export function createCustomFlashcard(input: {
  front: string;
  back: string;
  subject: string;
  hint?: string;
  tracks?: LearnerTrackId[];
  todayIso?: string;
}): { ok: true; card: AcademyFlashcard } | { ok: false; error: string } {
  const front = input.front.trim();
  const back = input.back.trim();
  const subject = input.subject.trim() || 'General Science';
  const hint = (input.hint ?? '').trim() || 'Personal active-recall note';

  if (front.length < 4) {
    return { ok: false, error: 'Prompt question must be at least 4 characters long.' };
  }
  if (back.length < 2) {
    return { ok: false, error: 'Answer must be at least 2 characters long.' };
  }

  const todayIso = input.todayIso ?? formatIsoDate(new Date());
  return {
    ok: true,
    card: {
      id: `custom-srs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      subject,
      tracks:
        input.tracks && input.tracks.length > 0
          ? input.tracks
          : ['school-biology', 'advanced-biology', 'medical', 'nursing', 'general-science'],
      front,
      back,
      hint,
      sourceId: 'openstax-bio2e',
      sourceRef: 'Personal Study Card (Learner-Authored)',
      reviewStatus: 'reviewed-open-textbook',
      lastReviewedAt: todayIso,
    },
  };
}

export interface LearningPathStage {
  stageNumber: 1 | 2 | 3;
  level: AcademyModule['level'];
  title: string;
  description: string;
  modules: AcademyModule[];
  completedCount: number;
  totalMinutes: number;
  remainingMinutes: number;
  completionPercent: number;
}

export function buildTrackLearningStages(
  modules: AcademyModule[],
  trackId: LearnerTrackId,
  completedModuleIds: string[]
): LearningPathStage[] {
  const completedSet = new Set(completedModuleIds);
  const trackMods = modules.filter((m) => m.tracks.includes(trackId));

  const definitions: Array<{
    stageNumber: 1 | 2 | 3;
    level: AcademyModule['level'];
    title: string;
    description: string;
  }> = [
    {
      stageNumber: 1,
      level: 'Foundational',
      title: 'Stage 1 · Foundational Structures & Principles',
      description: 'Core cellular, anatomical, and homeostatic concepts required before systems synthesis.',
    },
    {
      stageNumber: 2,
      level: 'Intermediate',
      title: 'Stage 2 · Quantitative Physiology & Mechanisms',
      description: 'Integrated organ physiology, genetics, microbiology, and histology microscopy landmarks.',
    },
    {
      stageNumber: 3,
      level: 'Clinical',
      title: 'Stage 3 · Clinical & Applied Synthesis',
      description: 'High-yield biochemistry, immunology, pathology, embryology, and case reasoning.',
    },
  ];

  return definitions
    .map((def) => {
      const stageMods = trackMods.filter((m) => m.level === def.level);
      const completedCount = stageMods.filter((m) => completedSet.has(m.id)).length;
      const totalMinutes = stageMods.reduce((sum, m) => sum + m.estimatedMinutes, 0);
      const remainingMinutes = stageMods
        .filter((m) => !completedSet.has(m.id))
        .reduce((sum, m) => sum + m.estimatedMinutes, 0);
      const completionPercent =
        stageMods.length > 0 ? Math.round((completedCount / stageMods.length) * 100) : 0;

      return {
        ...def,
        modules: stageMods,
        completedCount,
        totalMinutes,
        remainingMinutes,
        completionPercent,
      };
    })
    .filter((stage) => stage.modules.length > 0);
}

export interface LearningProgressSummary {
  totalStudyMinutes: number;
  activeDaysCount: number;
  streakDays: number;
  assessmentsCount: number;
  averageScorePercent: number;
  bestScorePercent: number;
  scoreTrendDelta: number;
  trackCompletionPercent: number;
}

export function computeLearningProgressSummary(
  state: AcademyProgressSnapshot,
  modules: AcademyModule[],
  todayIso: string = formatIsoDate(new Date())
): LearningProgressSummary {
  const completedSet = new Set(state.completedModuleIds);
  const moduleMinutes = modules
    .filter((m) => completedSet.has(m.id))
    .reduce((sum, m) => sum + m.estimatedMinutes, 0);
  const attemptMinutes = Math.round(
    state.attempts.reduce((sum, a) => sum + Math.max(0, a.durationSeconds), 0) / 60
  );

  const activityDates = new Set<string>();
  for (const att of state.attempts) {
    if (att.completedAt && att.completedAt.length >= 10) {
      activityDates.add(att.completedAt.slice(0, 10));
    }
  }
  for (const srs of Object.values(state.srsMap)) {
    if (srs.lastReviewedAt && srs.lastReviewedAt.length >= 10) {
      activityDates.add(srs.lastReviewedAt.slice(0, 10));
    }
  }
  for (const note of state.notes) {
    if (note.updatedAt && note.updatedAt.length >= 10) {
      activityDates.add(note.updatedAt.slice(0, 10));
    }
  }

  // Consecutive day streak ending today or yesterday
  let streakDays = 0;
  let cursor = activityDates.has(todayIso)
    ? todayIso
    : activityDates.has(addDaysToIsoDate(todayIso, -1))
    ? addDaysToIsoDate(todayIso, -1)
    : null;
  while (cursor && activityDates.has(cursor)) {
    streakDays += 1;
    cursor = addDaysToIsoDate(cursor, -1);
  }

  const assessmentsCount = state.attempts.length;
  const averageScorePercent =
    assessmentsCount > 0
      ? Math.round(
          state.attempts.reduce((sum, a) => sum + a.percentage, 0) / assessmentsCount
        )
      : 0;
  const bestScorePercent =
    assessmentsCount > 0 ? Math.max(...state.attempts.map((a) => a.percentage)) : 0;

  // Attempts are newest-first
  let scoreTrendDelta = 0;
  if (assessmentsCount >= 4) {
    const recentAvg =
      (state.attempts[0].percentage + state.attempts[1].percentage) / 2;
    const prevAvg =
      state.attempts
        .slice(2, 4)
        .reduce((s, a) => s + a.percentage, 0) / 2;
    scoreTrendDelta = Math.round(recentAvg - prevAvg);
  } else if (assessmentsCount >= 2) {
    scoreTrendDelta = state.attempts[0].percentage - state.attempts[1].percentage;
  }

  const trackSummary = summarizeTrackModules(modules, state.selectedTrack, state.completedModuleIds);

  return {
    totalStudyMinutes: moduleMinutes + attemptMinutes,
    activeDaysCount: activityDates.size,
    streakDays,
    assessmentsCount,
    averageScorePercent,
    bestScorePercent,
    scoreTrendDelta,
    trackCompletionPercent: trackSummary.completionPercent,
  };
}

export function buildAcademyProgressMarkdown(params: {
  snapshot: AcademyProgressSnapshot;
  trackTitle: string;
  modules: AcademyModule[];
  flashcards: AcademyFlashcard[];
  exportedAtIso?: string;
}): string {
  const { snapshot, trackTitle, modules, flashcards } = params;
  const exportedAt = (params.exportedAtIso ?? new Date().toISOString()).slice(0, 10);
  const summary = computeLearningProgressSummary(snapshot, modules, exportedAt);
  const analytics = computeSubjectAnalytics(snapshot.attempts, snapshot.completedModuleIds, modules);
  const deckStats = computeFlashcardDeckStats([...flashcards, ...(snapshot.customFlashcards ?? [])], snapshot.srsMap, exportedAt);
  const achievements = evaluateAchievements(snapshot).filter((a) => a.unlocked);

  const lines: string[] = [
    '# JeevaAcademy Learning & Progress Report',
    '',
    `- Exported: ${exportedAt}`,
    `- Active Track: ${trackTitle}`,
    `- Track Mastery: ${summary.trackCompletionPercent}% (${snapshot.completedModuleIds.length} completed modules)`,
    `- Study Streak: ${summary.streakDays} day(s) · Total Study Time: ${summary.totalStudyMinutes} min`,
    `- Assessments Completed: ${summary.assessmentsCount} · Average Accuracy: ${summary.averageScorePercent}% · Best: ${summary.bestScorePercent}%`,
    `- Flashcards: ${deckStats.masteredCount} Mastered, ${deckStats.learningCount} Learning, ${deckStats.newCount} New (${deckStats.dueToday} due today)`,
    '',
    '## Subject Analytics',
    ...analytics
      .filter((r) => r.questionsAnswered > 0 || r.completedModules > 0)
      .map(
        (r) =>
          `- **${r.subject}**: ${r.completedModules}/${r.totalModules} modules` +
          (r.questionsAnswered > 0
            ? ` · ${r.accuracyPercent}% quiz accuracy (${r.correctAnswers}/${r.questionsAnswered})`
            : '')
      ),
    '',
    '## Recent Assessments',
    ...(snapshot.attempts.length === 0
      ? ['- No assessments recorded yet.']
      : snapshot.attempts.slice(0, 10).map(
          (a) =>
            `- ${a.completedAt.slice(0, 10)} | **${a.title}** (${a.subject}): ${a.correctCount}/${a.totalQuestions} (${a.percentage}%)`
        )),
    '',
    '## Earned Achievements',
    ...(achievements.length === 0
      ? ['- None unlocked yet.']
      : achievements.map((a) => `- **${a.title}** — ${a.description}`)),
    '',
    `> ${OFFICIAL_EXAM_DISCLAIMER}`,
  ];

  return lines.join('\n');
}

