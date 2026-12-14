import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Flag,
  Layers,
  ListChecks,
  Pause,
  Play,
  RotateCcw,
  Target,
  XCircle,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import {
  ACADEMY_MODULES,
  ACADEMY_QUESTIONS,
  ANATOMY_LABELLING_CHALLENGES,
  LEARNER_TRACKS,
} from '../data/academyData';
import { formatReviewStatusLabel, getCuratedSourceById } from '../data/knowledgeRepository';
import {
  buildAssessmentSession,
  computeAttemptBreakdown,
  computeSubjectAnalytics,
  identifyWeakTopics,
  OFFICIAL_EXAM_DISCLAIMER,
  QUESTION_TYPE_LABELS,
  scoreAcademyQuestions,
  scoreLabellingChallenge,
  type AcademyQuestionType,
  type QuestionDifficultyFilter,
} from '../utils/academyLogic';
import { AcademySubNav } from '../components/academy/AcademySubNav';
import {
  AnatomyLabellingPlate,
  ScientificPlateViewer,
} from '../components/academy/ScientificPlates';
import {
  Button,
  EmptyState,
  InfoPanel,
  MetadataRow,
  SurfaceCard,
} from '../components/ui/Primitives';

type AssessmentMode =
  | 'all-questions'
  | AcademyQuestionType
  | 'labelling'
  | 'timed-exam';

interface ExamPreset {
  id: 'quick' | 'mock' | 'comprehensive';
  label: string;
  minutes: number;
  questionCount: number;
  description: string;
}

const EXAM_PRESETS: ExamPreset[] = [
  {
    id: 'quick',
    label: 'Quick Checkpoint',
    minutes: 5,
    questionCount: 6,
    description: 'Rapid 6-question timed drill across your selected filters.',
  },
  {
    id: 'mock',
    label: 'Track Mock Exam',
    minutes: 10,
    questionCount: 10,
    description: 'Standard 10-question multi-modal practice examination.',
  },
  {
    id: 'comprehensive',
    label: 'Comprehensive Assessment',
    minutes: 15,
    questionCount: 15,
    description: 'Extended 15-question cross-disciplinary endurance exam.',
  },
];

const MODE_OPTIONS: Array<{ id: AssessmentMode; label: string }> = [
  { id: 'all-questions', label: 'All Practice' },
  { id: 'mcq', label: 'Multiple Choice' },
  { id: 'anatomy-id', label: 'Anatomy ID' },
  { id: 'image-id', label: 'Image-Based ID' },
  { id: 'histology-id', label: 'Histology Lab' },
  { id: 'case-based', label: 'Case Vignettes' },
  { id: 'labelling', label: 'Anatomy Labelling' },
  { id: 'timed-exam', label: 'Timed Practice Exam' },
];

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const AcademyQuizzesPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialSubject = searchParams.get('subject') ?? 'all';
  const initialMode = (searchParams.get('mode') as AssessmentMode | null) ?? 'all-questions';

  const { academy, recordAttempt, toggleBookmark, isBookmarked } = useAcademy();

  const [mode, setMode] = useState<AssessmentMode>(
    MODE_OPTIONS.some((m) => m.id === initialMode) ? initialMode : 'all-questions'
  );
  const [selectedSubject, setSelectedSubject] = useState<string>(initialSubject);
  const [difficultyFilter, setDifficultyFilter] = useState<QuestionDifficultyFilter>('all');
  const [trackOnly, setTrackOnly] = useState<boolean>(false);
  const [focusWeakOnly, setFocusWeakOnly] = useState<boolean>(false);
  const [remediationIds, setRemediationIds] = useState<string[] | null>(null);

  // Standard Quiz presentation mode ('focused' one-by-one vs 'list' all at once)
  const [quizLayout, setQuizLayout] = useState<'focused' | 'list'>('list');
  const [focusedIndex, setFocusedIndex] = useState<number>(0);

  // Question mode state
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [startedAtMs, setStartedAtMs] = useState<number>(() => Date.now());
  const [submittedDurationSec, setSubmittedDurationSec] = useState<number>(0);

  // Timed Exam specific state
  const [examPresetId, setExamPresetId] = useState<ExamPreset['id']>('mock');
  const activePreset = EXAM_PRESETS.find((p) => p.id === examPresetId) ?? EXAM_PRESETS[1];
  const [examRunning, setExamRunning] = useState<boolean>(false);
  const [examPaused, setExamPaused] = useState<boolean>(false);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(activePreset.minutes * 60);
  const [activeExamIndex, setActiveExamIndex] = useState<number>(0);
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});
  const [examReviewFilter, setExamReviewFilter] = useState<'all' | 'missed' | 'flagged'>('all');
  const autoSubmittedRef = useRef<boolean>(false);

  // Labelling challenge state
  const [challengeIdx, setChallengeIdx] = useState<number>(0);
  const [activePinId, setActivePinId] = useState<string>(
    ANATOMY_LABELLING_CHALLENGES[0].pins[0].id
  );
  const [labelSelections, setLabelSelections] = useState<Record<string, string>>({});
  const [labelSubmitted, setLabelSubmitted] = useState<boolean>(false);

  const currentTrack =
    LEARNER_TRACKS.find((t) => t.id === academy.selectedTrack) ?? LEARNER_TRACKS[0];

  const subjectAnalytics = useMemo(
    () =>
      computeSubjectAnalytics(
        academy.attempts,
        academy.completedModuleIds,
        ACADEMY_MODULES
      ),
    [academy.attempts, academy.completedModuleIds]
  );

  const weakSubjects = useMemo(
    () => identifyWeakTopics(subjectAnalytics, 70).map((w) => w.subject),
    [subjectAnalytics]
  );

  const availableSubjects = useMemo(
    () => Array.from(new Set(ACADEMY_QUESTIONS.map((q) => q.subject))).sort(),
    []
  );

  const filteredQuestions = useMemo(
    () =>
      buildAssessmentSession(ACADEMY_QUESTIONS, {
        mode: mode === 'labelling' ? 'all-questions' : mode,
        subject: selectedSubject,
        trackId: academy.selectedTrack,
        trackOnly,
        difficulty: difficultyFilter,
        weakSubjects: focusWeakOnly ? weakSubjects : [],
        onlyQuestionIds: remediationIds ?? undefined,
      }),
    [
      mode,
      selectedSubject,
      academy.selectedTrack,
      trackOnly,
      difficultyFilter,
      focusWeakOnly,
      weakSubjects,
      remediationIds,
    ]
  );

  const examQuestions = useMemo(
    () =>
      buildAssessmentSession(ACADEMY_QUESTIONS, {
        mode: 'timed-exam',
        subject: selectedSubject,
        trackId: academy.selectedTrack,
        trackOnly,
        difficulty: difficultyFilter,
        weakSubjects: focusWeakOnly ? weakSubjects : [],
        onlyQuestionIds: remediationIds ?? undefined,
        maxCount: remediationIds ? remediationIds.length : activePreset.questionCount,
      }),
    [
      selectedSubject,
      academy.selectedTrack,
      trackOnly,
      difficultyFilter,
      focusWeakOnly,
      weakSubjects,
      remediationIds,
      activePreset.questionCount,
    ]
  );

  const activeQuestions = mode === 'timed-exam' ? examQuestions : filteredQuestions;
  const questionScore = scoreAcademyQuestions(activeQuestions, answers);
  const attemptBreakdown = useMemo(
    () => computeAttemptBreakdown(activeQuestions, answers, submittedDurationSec),
    [activeQuestions, answers, submittedDurationSec]
  );

  const activeChallenge = ANATOMY_LABELLING_CHALLENGES[challengeIdx];
  const labellingScore = scoreLabellingChallenge(activeChallenge, labelSelections);

  // Timed Exam Countdown Effect with deterministic auto-submit
  useEffect(() => {
    if (mode !== 'timed-exam' || !examRunning || examPaused || submitted) return;
    const timer = window.setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          if (!autoSubmittedRef.current) {
            autoSubmittedRef.current = true;
            const totalAllocated = activePreset.minutes * 60;
            const currentScore = scoreAcademyQuestions(examQuestions, answers);
            setSubmittedDurationSec(totalAllocated);
            setExamRunning(false);
            setSubmitted(true);
            recordAttempt({
              id: `exam-${Date.now()}`,
              title: `Timed Practice Exam (${examQuestions.length} Qs · ${activePreset.minutes}m)`,
              mode: 'timed-exam',
              subject: selectedSubject === 'all' ? 'Multi-Subject' : selectedSubject,
              totalQuestions: currentScore.total,
              correctCount: currentScore.correct,
              percentage: currentScore.percentage,
              durationSeconds: totalAllocated,
              completedAt: new Date().toISOString(),
              perQuestionResults: currentScore.perQuestionResults,
            });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [
    mode,
    examRunning,
    examPaused,
    submitted,
    activePreset.minutes,
    examQuestions,
    answers,
    selectedSubject,
    recordAttempt,
  ]);

  const resetCurrentRun = (keepRemediation = false) => {
    setAnswers({});
    setSubmitted(false);
    setFocusedIndex(0);
    setActiveExamIndex(0);
    setFlaggedIds({});
    setExamRunning(false);
    setExamPaused(false);
    setExamReviewFilter('all');
    setSecondsRemaining(activePreset.minutes * 60);
    setStartedAtMs(Date.now());
    setSubmittedDurationSec(0);
    autoSubmittedRef.current = false;
    if (!keepRemediation) setRemediationIds(null);
  };

  const handleModeChange = (nextMode: AssessmentMode) => {
    setMode(nextMode);
    resetCurrentRun();
  };

  const handleSubmitStandardQuiz = () => {
    const durationSeconds = Math.max(1, Math.round((Date.now() - startedAtMs) / 1000));
    setSubmittedDurationSec(durationSeconds);
    setSubmitted(true);
    const recordMode =
      mode === 'all-questions' ? 'mixed' : (mode as AcademyQuestionType);
    recordAttempt({
      id: `att-${Date.now()}`,
      title: `${
        remediationIds
          ? 'Mistake Remediation Drill'
          : mode === 'all-questions'
          ? 'Curated Practice Set'
          : QUESTION_TYPE_LABELS[mode as AcademyQuestionType]
      }${selectedSubject !== 'all' ? ` · ${selectedSubject}` : ''}`,
      mode: recordMode,
      subject: selectedSubject === 'all' ? 'Multi-Subject' : selectedSubject,
      totalQuestions: questionScore.total,
      correctCount: questionScore.correct,
      percentage: questionScore.percentage,
      durationSeconds,
      completedAt: new Date().toISOString(),
      perQuestionResults: questionScore.perQuestionResults,
    });
  };

  const handleStartTimedExam = () => {
    autoSubmittedRef.current = false;
    setAnswers({});
    setSubmitted(false);
    setFlaggedIds({});
    setActiveExamIndex(0);
    setExamReviewFilter('all');
    setSecondsRemaining(activePreset.minutes * 60);
    setExamPaused(false);
    setExamRunning(true);
    setStartedAtMs(Date.now());
    setSubmittedDurationSec(0);
  };

  const handleSubmitTimedExam = () => {
    if (submitted) return;
    autoSubmittedRef.current = true;
    setSubmitted(true);
    setExamRunning(false);
    const totalAllocated = activePreset.minutes * 60;
    const spent = Math.max(1, totalAllocated - secondsRemaining);
    setSubmittedDurationSec(spent);
    recordAttempt({
      id: `exam-${Date.now()}`,
      title: `${activePreset.label} (${examQuestions.length} Qs · ${activePreset.minutes}m)`,
      mode: 'timed-exam',
      subject: selectedSubject === 'all' ? 'Multi-Subject' : selectedSubject,
      totalQuestions: questionScore.total,
      correctCount: questionScore.correct,
      percentage: questionScore.percentage,
      durationSeconds: spent,
      completedAt: new Date().toISOString(),
      perQuestionResults: questionScore.perQuestionResults,
    });
  };

  const handleSubmitLabelling = () => {
    setLabelSubmitted(true);
    recordAttempt({
      id: `label-${Date.now()}`,
      title: `Labelling: ${activeChallenge.title}`,
      mode: 'labelling',
      subject: activeChallenge.subject,
      totalQuestions: labellingScore.totalPins,
      correctCount: labellingScore.correctPins,
      percentage: labellingScore.percentage,
      durationSeconds: Math.max(1, Math.round((Date.now() - startedAtMs) / 1000)),
      completedAt: new Date().toISOString(),
      perQuestionResults: activeChallenge.pins.map((p) => ({
        questionId: p.id,
        subject: activeChallenge.subject,
        correct: Boolean(labellingScore.pinOutcomes[p.id]),
      })),
    });
  };

  const handleRetryMissedQuestions = () => {
    if (attemptBreakdown.missedQuestionIds.length === 0) return;
    const missed = [...attemptBreakdown.missedQuestionIds];
    setRemediationIds(missed);
    setAnswers({});
    setSubmitted(false);
    setFocusedIndex(0);
    setActiveExamIndex(0);
    setFlaggedIds({});
    setExamReviewFilter('all');
    setStartedAtMs(Date.now());
    if (mode === 'timed-exam') {
      setExamRunning(true);
      setExamPaused(false);
      setSecondsRemaining(Math.max(180, missed.length * 60));
      autoSubmittedRef.current = false;
    }
  };

  const flaggedCount = Object.values(flaggedIds).filter(Boolean).length;

  const visibleExamNavigatorIndices = useMemo(() => {
    return examQuestions
      .map((q, idx) => ({ q, idx }))
      .filter(({ q }) => {
        if (!submitted || examReviewFilter === 'all') return true;
        if (examReviewFilter === 'flagged') return Boolean(flaggedIds[q.id]);
        return answers[q.id] !== q.correctIndex;
      });
  }, [examQuestions, submitted, examReviewFilter, flaggedIds, answers]);

  const renderAttemptBreakdownCard = () => (
    <SurfaceCard
      data-testid="assessment-results-summary"
      className="space-y-4 border-[#d62828ff]/40 dark:border-[#f77f00ff]/30"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <MetadataRow
            items={[
              attemptBreakdown.band,
              `${attemptBreakdown.correct}/${attemptBreakdown.total} Correct`,
              submittedDurationSec > 0
                ? `${formatClock(submittedDurationSec)} (${attemptBreakdown.averageSecondsPerQuestion}s/Q)`
                : 'Completed',
            ]}
          />
          <h2 className="text-xl font-bold text-[#003049ff] dark:text-white">
            Assessment Performance Breakdown
          </h2>
        </div>

        <div className="text-right font-mono tabular-nums">
          <div
            className={`text-3xl font-bold ${
              attemptBreakdown.percentage >= 70
                ? 'text-[#d62828ff] dark:text-[#f77f00ff]'
                : 'text-amber-600 dark:text-amber-300'
            }`}
          >
            {attemptBreakdown.percentage}%
          </div>
          <div className="text-xs text-[#64748B] dark:text-[#9FB1C5]">
            {attemptBreakdown.incorrectCount === 0
              ? 'Perfect score recorded'
              : `${attemptBreakdown.incorrectCount} question(s) to review`}
          </div>
        </div>
      </div>

      {/* Subject Breakdown Bars */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
        {attemptBreakdown.bySubject.map((row) => (
          <div
            key={row.subject}
            className="p-3 rounded-lg bg-[#eae2b7ff] dark:bg-[#162B43] border border-[#E3EAF0] dark:border-[#1F354D] space-y-1.5"
          >
            <div className="flex items-center justify-between text-xs gap-2">
              <span className="font-semibold text-[#003049ff] dark:text-white truncate">
                {row.subject}
              </span>
              <span className="font-mono tabular-nums text-[#64748B] dark:text-[#9FB1C5] shrink-0">
                {row.correct}/{row.total} ({row.accuracyPercent}%)
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-[#E3EAF0] dark:bg-[#003049ff] overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  row.accuracyPercent >= 70 ? 'bg-[#d62828ff]' : 'bg-amber-500'
                }`}
                style={{ width: `${row.accuracyPercent}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E3EAF0] dark:border-[#1F354D]">
        <div className="flex flex-wrap gap-2">
          {attemptBreakdown.missedQuestionIds.length > 0 && (
            <Button variant="primary" size="sm" onClick={handleRetryMissedQuestions}>
              <Target className="w-4 h-4" aria-hidden="true" />
              <span>Retry {attemptBreakdown.missedQuestionIds.length} Missed Questions</span>
            </Button>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              resetCurrentRun(false);
              if (mode === 'timed-exam') handleStartTimedExam();
            }}
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>{mode === 'timed-exam' ? 'New Timed Exam' : 'Retake Full Set'}</span>
          </Button>
        </div>

        <Link
          to="/academy"
          className="text-xs font-semibold text-[#d62828ff] dark:text-[#f77f00ff] hover:underline"
        >
          View Updated Progress Analytics →
        </Link>
      </div>
    </SurfaceCard>
  );

  const renderQuestionCard = (q: (typeof ACADEMY_QUESTIONS)[number], displayNumber: number) => {
    const picked = answers[q.id];
    const bookmarked = isBookmarked('question', q.id);

    return (
      <div
        key={q.id}
        data-testid={`question-item-${q.id}`}
        className="space-y-3 pb-6 border-b border-[#E3EAF0] dark:border-[#1F354D] last:border-b-0 last:pb-0"
      >
        <div className="flex items-start justify-between gap-3">
          <MetadataRow
            items={[
              QUESTION_TYPE_LABELS[q.type],
              q.subject,
              q.difficulty,
            ]}
          />
          <button
            type="button"
            onClick={() =>
              toggleBookmark({
                kind: 'question',
                targetId: q.id,
                title: q.question.slice(0, 80),
                subject: q.subject,
              })
            }
            aria-label={bookmarked ? 'Remove question bookmark' : 'Bookmark question'}
            className={`p-1.5 rounded-lg border cursor-pointer ${
              bookmarked
                ? 'border-[#d62828ff] bg-[#eae2b7ff] text-[#d62828ff] dark:bg-[#3A1515] dark:text-[#f77f00ff]'
                : 'border-[#E3EAF0] dark:border-[#1F354D] text-[#64748B]'
            }`}
          >
            <Bookmark className="w-4 h-4" />
          </button>
        </div>

        {q.vignette && (
          <div className="p-3.5 rounded-lg bg-[#EFF4F9] dark:bg-[#162B43] text-sm text-[#003049ff] dark:text-[#eae2b7ff]">
            {q.vignette}
          </div>
        )}

        {q.plateId && (
          <div className="max-w-xl">
            <ScientificPlateViewer plateId={q.plateId} caption={q.plateCaption} />
          </div>
        )}

        <p className="text-base font-semibold text-[#003049ff] dark:text-white leading-relaxed">
          {displayNumber}. {q.question}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {q.options.map((opt, optIdx) => {
            const isSelected = picked === optIdx;
            const isRight = q.correctIndex === optIdx;
            let cls =
              'bg-[#eae2b7ff] dark:bg-[#162B43] border-[#E3EAF0] dark:border-[#1F354D] text-[#003049ff] dark:text-[#eae2b7ff] hover:border-[#d62828ff]';
            if (submitted) {
              if (isRight) {
                cls =
                  'bg-emerald-50 dark:bg-emerald-950/40 border-red-600 text-emerald-900 dark:text-emerald-200';
              } else if (isSelected && !isRight) {
                cls =
                  'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-900 dark:text-rose-200';
              }
            } else if (isSelected) {
              cls =
                'bg-[#eae2b7ff] dark:bg-[#3A1515] border-[#d62828ff] text-[#003049ff] dark:text-white';
            }
            return (
              <button
                key={opt}
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  setAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                  if (submitted) setSubmitted(false);
                }}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-sm cursor-pointer transition-colors flex items-start gap-2.5 ${cls}`}
              >
                <span className="font-mono text-xs font-bold mt-0.5 shrink-0 opacity-75">
                  {OPTION_LETTERS[optIdx] ?? optIdx + 1}.
                </span>
                <span className="flex-1">{opt}</span>
                {submitted && isRight && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                {submitted && isSelected && !isRight && (
                  <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {submitted && (() => {
          const qSource = getCuratedSourceById(q.sourceId);
          return (
            <div className="p-3.5 rounded-lg border border-[#BBE5E0] dark:border-[#5C1A1A] bg-[#eae2b7ff] dark:bg-[#3A1515] text-xs space-y-1">
              <div className="font-semibold text-[#003049ff] dark:text-white">
                Verified Explanation
              </div>
              <p className="text-[#003049ff] dark:text-[#eae2b7ff] leading-relaxed">{q.explanation}</p>
              <div className="text-[#d62828ff] dark:text-[#f77f00ff] font-medium flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5">
                <span>Source: {q.sourceRef}</span>
                <span>· {formatReviewStatusLabel(q.reviewStatus)}</span>
                <span>· Reviewed {q.lastReviewedAt}</span>
                {qSource && (
                  <a
                    href={qSource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 underline hover:opacity-80"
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
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
      <header className="space-y-4">
        <div className="space-y-2 max-w-3xl">
          <MetadataRow
            items={[
              'JeevaAcademy Assessment Lab',
              currentTrack.title,
              `${ACADEMY_QUESTIONS.length} Curated Questions · ${ANATOMY_LABELLING_CHALLENGES.length} Labelling Labs`,
            ]}
          />
          <h1 className="text-3xl font-bold text-[#003049ff] dark:text-white">
            Quizzes, Visual Labs &amp; Timed Practice Exams
          </h1>
          <p className="text-base text-[#64748B] dark:text-[#9FB1C5]">
            Build topic-specific or track-aligned practice quizzes, drill weak subjects, inspect H&amp;E histology &amp; anatomy plates, or sit a full timed mock examination.
          </p>
        </div>
        <AcademySubNav />
      </header>

      {/* Assessment Mode Selector */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Assessment modes">
        {MODE_OPTIONS.map((opt) => {
          const active = mode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleModeChange(opt.id)}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active
                  ? 'bg-[#003049ff] text-white border-[#003049ff] dark:bg-[#d62828ff] dark:border-[#d62828ff]'
                  : 'bg-white dark:bg-[#102135] text-[#003049ff] dark:text-[#eae2b7ff] border-[#E3EAF0] dark:border-[#1F354D] hover:border-[#d62828ff]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Filters for question-based & exam modes */}
      {mode !== 'labelling' && (
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border border-[#E3EAF0] dark:border-[#1F354D] bg-white dark:bg-[#102135]">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label htmlFor="subject-filter" className="text-xs font-semibold text-[#64748B] dark:text-[#9FB1C5]">
                Subject:
              </label>
              <select
                id="subject-filter"
                value={selectedSubject}
                onChange={(e) => {
                  setSelectedSubject(e.target.value);
                  resetCurrentRun();
                }}
                className="rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#003049ff] px-3 py-1.5 text-sm text-[#003049ff] dark:text-[#eae2b7ff]"
              >
                <option value="all">All Subjects</option>
                {availableSubjects.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="difficulty-filter" className="text-xs font-semibold text-[#64748B] dark:text-[#9FB1C5]">
                Level:
              </label>
              <select
                id="difficulty-filter"
                value={difficultyFilter}
                onChange={(e) => {
                  setDifficultyFilter(e.target.value as QuestionDifficultyFilter);
                  resetCurrentRun();
                }}
                className="rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#003049ff] px-3 py-1.5 text-sm text-[#003049ff] dark:text-[#eae2b7ff]"
              >
                <option value="all">All Levels</option>
                <option value="Foundational">Foundational</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Clinical">Clinical</option>
              </select>
            </div>

            <label className="inline-flex items-center gap-2 text-sm text-[#003049ff] dark:text-[#eae2b7ff] cursor-pointer">
              <input
                type="checkbox"
                checked={trackOnly}
                onChange={(e) => {
                  setTrackOnly(e.target.checked);
                  resetCurrentRun();
                }}
                className="accent-[#d62828ff] w-4 h-4"
              />
              <span>Track: {currentTrack.title}</span>
            </label>

            {weakSubjects.length > 0 && (
              <label className="inline-flex items-center gap-2 text-sm text-amber-700 dark:text-amber-300 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={focusWeakOnly}
                  onChange={(e) => {
                    setFocusWeakOnly(e.target.checked);
                    resetCurrentRun();
                  }}
                  className="accent-amber-500 w-4 h-4"
                />
                <span>Prioritize Weak Topics ({weakSubjects.length})</span>
              </label>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {remediationIds && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => resetCurrentRun(false)}
              >
                Exit Remediation ({remediationIds.length} Qs)
              </Button>
            )}

            {mode !== 'timed-exam' && activeQuestions.length > 1 && (
              <div className="inline-flex items-center rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] p-0.5 bg-[#eae2b7ff] dark:bg-[#003049ff]">
                <button
                  type="button"
                  onClick={() => {
                    setQuizLayout('list');
                  }}
                  aria-pressed={quizLayout === 'list'}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
                    quizLayout === 'list'
                      ? 'bg-white dark:bg-[#102135] text-[#003049ff] dark:text-white shadow-2xs'
                      : 'text-[#64748B] dark:text-[#9FB1C5]'
                  }`}
                >
                  <ListChecks className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Full Set</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuizLayout('focused');
                    setFocusedIndex(0);
                  }}
                  aria-pressed={quizLayout === 'focused'}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
                    quizLayout === 'focused'
                      ? 'bg-white dark:bg-[#102135] text-[#003049ff] dark:text-white shadow-2xs'
                      : 'text-[#64748B] dark:text-[#9FB1C5]'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>One-by-One</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* INTERACTIVE ANATOMY LABELLING CHALLENGE MODE */}
      {mode === 'labelling' && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {ANATOMY_LABELLING_CHALLENGES.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  setChallengeIdx(idx);
                  setActivePinId(ch.pins[0].id);
                  setLabelSelections({});
                  setLabelSubmitted(false);
                  setStartedAtMs(Date.now());
                }}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium border cursor-pointer ${
                  idx === challengeIdx
                    ? 'bg-[#d62828ff] text-white border-[#d62828ff]'
                    : 'bg-white dark:bg-[#102135] border-[#E3EAF0] dark:border-[#1F354D] text-[#003049ff] dark:text-[#eae2b7ff]'
                }`}
              >
                {ch.title}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <SurfaceCard className="lg:col-span-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <MetadataRow items={[activeChallenge.subject, `${activeChallenge.pins.length} Pins`]} />
                  <h2 className="text-xl font-semibold text-[#003049ff] dark:text-white mt-1">
                    {activeChallenge.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    toggleBookmark({
                      kind: 'labelling',
                      targetId: activeChallenge.id,
                      title: activeChallenge.title,
                      subject: activeChallenge.subject,
                    })
                  }
                  aria-label="Bookmark labelling challenge"
                  className={`p-2 rounded-lg border cursor-pointer ${
                    isBookmarked('labelling', activeChallenge.id)
                      ? 'border-[#d62828ff] bg-[#eae2b7ff] text-[#d62828ff] dark:bg-[#3A1515] dark:text-[#f77f00ff]'
                      : 'border-[#E3EAF0] dark:border-[#1F354D] text-[#64748B]'
                  }`}
                >
                  <Bookmark className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-[#64748B] dark:text-[#9FB1C5]">
                {activeChallenge.instructions}
              </p>

              <AnatomyLabellingPlate
                plateId={activeChallenge.plateId}
                pins={activeChallenge.pins}
                activePinId={activePinId}
                selections={labelSelections}
                submitted={labelSubmitted}
                onSelectPin={(pid) => setActivePinId(pid)}
              />

              {(() => {
                const challengeSource = getCuratedSourceById(activeChallenge.sourceId);
                return (
                  <div className="text-xs text-[#64748B] dark:text-[#9FB1C5] flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span>Source: {activeChallenge.sourceRef}</span>
                    <span>· {formatReviewStatusLabel(activeChallenge.reviewStatus)}</span>
                    <span>· Reviewed {activeChallenge.lastReviewedAt}</span>
                    {challengeSource && (
                      <a
                        href={challengeSource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#d62828ff] dark:text-[#f77f00ff] hover:underline"
                      >
                        <span>Verify Source</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                );
              })()}
            </SurfaceCard>

            <SurfaceCard className="lg:col-span-6 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-[#003049ff] dark:text-white">
                  Pin Assignment Panel
                </h3>
                <span className="font-mono text-xs tabular-nums text-[#64748B] dark:text-[#9FB1C5]">
                  {labellingScore.answeredPins} / {labellingScore.totalPins} assigned
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {activeChallenge.pins.map((pin) => {
                  const isActive = pin.id === activePinId;
                  const assigned = labelSelections[pin.id];
                  return (
                    <button
                      key={pin.id}
                      type="button"
                      onClick={() => setActivePinId(pin.id)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-mono font-semibold cursor-pointer ${
                        isActive
                          ? 'bg-[#003049ff] text-white border-[#003049ff] dark:bg-[#d62828ff] dark:border-[#d62828ff]'
                          : assigned
                          ? 'bg-[#eae2b7ff] dark:bg-[#3A1515] border-[#d62828ff] text-[#d62828ff] dark:text-[#f77f00ff]'
                          : 'bg-[#eae2b7ff] dark:bg-[#162B43] border-[#E3EAF0] dark:border-[#1F354D] text-[#003049ff] dark:text-[#eae2b7ff]'
                      }`}
                    >
                      Pin {pin.pinNumber}
                    </button>
                  );
                })}
              </div>

              {(() => {
                const currentPin =
                  activeChallenge.pins.find((p) => p.id === activePinId) ??
                  activeChallenge.pins[0];
                const pickedLabel = labelSelections[currentPin.id] ?? '';
                return (
                  <div className="space-y-4">
                    <div className="p-3.5 rounded-lg bg-[#eae2b7ff] dark:bg-[#162B43] border border-[#E3EAF0] dark:border-[#1F354D] space-y-1">
                      <div className="text-sm font-semibold text-[#003049ff] dark:text-white">
                        Pin {currentPin.pinNumber}: {pickedLabel || 'Unassigned'}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-[#9FB1C5]">
                        Clue: {currentPin.hint}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {activeChallenge.labelBank.map((label) => {
                        const selected = pickedLabel === label;
                        const isRight = labelSubmitted && label === currentPin.correctLabel;
                        const isWrong = labelSubmitted && selected && label !== currentPin.correctLabel;
                        return (
                          <button
                            key={label}
                            type="button"
                            disabled={labelSubmitted}
                            onClick={() =>
                              setLabelSelections((prev) => ({
                                ...prev,
                                [currentPin.id]: label,
                              }))
                            }
                            className={`text-left px-3 py-2.5 rounded-lg border text-sm font-medium cursor-pointer transition-colors ${
                              isRight
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-red-600 text-emerald-900 dark:text-emerald-200'
                                : isWrong
                                ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-900 dark:text-rose-200'
                                : selected
                                ? 'bg-[#eae2b7ff] dark:bg-[#3A1515] border-[#d62828ff] text-[#d62828ff] dark:text-[#f77f00ff]'
                                : 'bg-white dark:bg-[#003049ff] border-[#E3EAF0] dark:border-[#1F354D] text-[#003049ff] dark:text-[#eae2b7ff] hover:border-[#d62828ff]'
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>

                    {labelSubmitted && (
                      <div className="p-3.5 rounded-lg border border-[#BBE5E0] dark:border-[#5C1A1A] bg-[#eae2b7ff] dark:bg-[#3A1515] text-xs space-y-1">
                        <div className="font-semibold text-[#003049ff] dark:text-white">
                          Correct Answer: {currentPin.correctLabel}
                        </div>
                        <p className="text-[#003049ff] dark:text-[#eae2b7ff] opacity-90">
                          {currentPin.explanation}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E3EAF0] dark:border-[#1F354D]">
                <div className="flex gap-2">
                  <Button
                    variant="primary"
                    onClick={handleSubmitLabelling}
                    disabled={labelSubmitted || labellingScore.answeredPins === 0}
                  >
                    Check Labelling ({labellingScore.answeredPins}/{labellingScore.totalPins})
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setLabelSelections({});
                      setLabelSubmitted(false);
                      setStartedAtMs(Date.now());
                    }}
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>Reset Pins</span>
                  </Button>
                </div>

                {labelSubmitted && (
                  <div className="font-mono text-sm font-bold tabular-nums text-[#d62828ff] dark:text-[#f77f00ff]">
                    Score: {labellingScore.correctPins} / {labellingScore.totalPins} ({labellingScore.percentage}%)
                  </div>
                )}
              </div>
            </SurfaceCard>
          </div>
        </div>
      )}

      {/* TIMED PRACTICE EXAMINATION MODE */}
      {mode === 'timed-exam' && (
        <div className="space-y-6">
          <SurfaceCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-lg font-semibold text-[#003049ff] dark:text-white flex items-center gap-2">
                  <Clock className="w-5 h-5 text-[#d62828ff]" aria-hidden="true" />
                  <span>Timed Practice Examination</span>
                </h2>
                <p className="text-xs text-[#64748B] dark:text-[#9FB1C5]">
                  {examQuestions.length} curated multi-modal questions · Auto-submits cleanly when countdown expires
                </p>
              </div>

              {(examRunning || submitted) && (
                <div className="flex items-center gap-3">
                  {submitted ? (
                    <div
                      className="px-3.5 py-2 rounded-lg border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/30 font-mono text-sm font-semibold tabular-nums text-emerald-800 dark:text-emerald-200"
                    >
                      Completed · Elapsed {formatClock(submittedDurationSec)}
                    </div>
                  ) : (
                    <>
                      <div
                        role="timer"
                        aria-live="off"
                        className={`px-3.5 py-2 rounded-lg border font-mono text-base font-bold tabular-nums ${
                          secondsRemaining <= 60
                            ? 'border-rose-500 text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30'
                            : 'border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#162B43] text-[#003049ff] dark:text-white'
                        }`}
                      >
                        {formatClock(secondsRemaining)}
                      </div>
                      {examRunning && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setExamPaused((p) => !p)}
                        >
                          {examPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                          <span>{examPaused ? 'Resume' : 'Pause'}</span>
                        </Button>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

            {!examRunning && !submitted && (
              <div className="space-y-4 pt-2 border-t border-[#E3EAF0] dark:border-[#1F354D]">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {EXAM_PRESETS.map((preset) => {
                    const selected = examPresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setExamPresetId(preset.id);
                          setSecondsRemaining(preset.minutes * 60);
                        }}
                        aria-pressed={selected}
                        className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#eae2b7ff] dark:bg-[#3A1515] border-[#d62828ff]'
                            : 'bg-[#eae2b7ff] dark:bg-[#162B43] border-[#E3EAF0] dark:border-[#1F354D] hover:border-[#d62828ff]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#003049ff] dark:text-white">
                            {preset.label}
                          </span>
                          <span className="font-mono text-xs font-bold tabular-nums text-[#d62828ff] dark:text-[#f77f00ff]">
                            {preset.minutes}m · {preset.questionCount} Qs
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs text-[#64748B] dark:text-[#9FB1C5]">
                          {preset.description}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-[#64748B] dark:text-[#9FB1C5]">
                    Scope: <strong className="text-[#003049ff] dark:text-white">{selectedSubject === 'all' ? 'All Subjects' : selectedSubject}</strong> ·{' '}
                    {trackOnly ? currentTrack.title : 'All Tracks'} ·{' '}
                    <span className="font-mono tabular-nums">{examQuestions.length} questions ready</span>
                  </div>
                  <Button variant="navy" onClick={handleStartTimedExam}>
                    <Play className="w-4 h-4" aria-hidden="true" />
                    <span>Start {activePreset.label}</span>
                  </Button>
                </div>
              </div>
            )}
          </SurfaceCard>

          {submitted && renderAttemptBreakdownCard()}

          {(examRunning || submitted) && examQuestions[activeExamIndex] && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Exam Question Card */}
              <SurfaceCard className="lg:col-span-8 space-y-5">
                {examPaused && !submitted ? (
                  <div className="py-16 text-center space-y-4">
                    <Pause className="w-10 h-10 text-[#d62828ff] mx-auto" aria-hidden="true" />
                    <div className="space-y-1">
                      <h3 className="text-lg font-semibold text-[#003049ff] dark:text-white">
                        Examination Paused
                      </h3>
                      <p className="text-sm text-[#64748B] dark:text-[#9FB1C5]">
                        Question content is hidden while the countdown timer is paused.
                      </p>
                    </div>
                    <Button variant="primary" onClick={() => setExamPaused(false)}>
                      <Play className="w-4 h-4" aria-hidden="true" />
                      <span>Resume Examination</span>
                    </Button>
                  </div>
                ) : (
                  (() => {
                    const q = examQuestions[activeExamIndex];
                    const picked = answers[q.id];
                    const bookmarked = isBookmarked('question', q.id);
                    return (
                      <>
                        <div className="flex items-center justify-between gap-3">
                          <MetadataRow
                            items={[
                              `Question ${activeExamIndex + 1} of ${examQuestions.length}`,
                              QUESTION_TYPE_LABELS[q.type],
                              q.subject,
                              q.difficulty,
                            ]}
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setFlaggedIds((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                              }
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-medium cursor-pointer ${
                                flaggedIds[q.id]
                                  ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300'
                                  : 'border-[#E3EAF0] dark:border-[#1F354D] text-[#64748B]'
                              }`}
                            >
                              <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{flaggedIds[q.id] ? 'Flagged' : 'Flag'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                toggleBookmark({
                                  kind: 'question',
                                  targetId: q.id,
                                  title: q.question.slice(0, 72),
                                  subject: q.subject,
                                })
                              }
                              aria-label="Bookmark question"
                              className={`p-1.5 rounded-lg border cursor-pointer ${
                                bookmarked
                                  ? 'border-[#d62828ff] bg-[#eae2b7ff] text-[#d62828ff] dark:bg-[#3A1515] dark:text-[#f77f00ff]'
                                  : 'border-[#E3EAF0] dark:border-[#1F354D] text-[#64748B]'
                              }`}
                            >
                              <Bookmark className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {q.vignette && (
                          <div className="p-3.5 rounded-lg bg-[#EFF4F9] dark:bg-[#162B43] text-sm text-[#003049ff] dark:text-[#eae2b7ff]">
                            {q.vignette}
                          </div>
                        )}

                        {q.plateId && (
                          <ScientificPlateViewer plateId={q.plateId} caption={q.plateCaption} />
                        )}

                        <p className="text-base font-semibold text-[#003049ff] dark:text-white leading-relaxed">
                          {q.question}
                        </p>

                        <div className="space-y-2">
                          {q.options.map((opt, optIdx) => {
                            const isSelected = picked === optIdx;
                            const isRight = q.correctIndex === optIdx;
                            let cls =
                              'bg-[#eae2b7ff] dark:bg-[#162B43] border-[#E3EAF0] dark:border-[#1F354D] text-[#003049ff] dark:text-[#eae2b7ff] hover:border-[#d62828ff]';
                            if (submitted) {
                              if (isRight) {
                                cls =
                                  'bg-emerald-50 dark:bg-emerald-950/40 border-red-600 text-emerald-900 dark:text-emerald-200';
                              } else if (isSelected && !isRight) {
                                cls =
                                  'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-900 dark:text-rose-200';
                              }
                            } else if (isSelected) {
                              cls =
                                'bg-[#eae2b7ff] dark:bg-[#3A1515] border-[#d62828ff] text-[#003049ff] dark:text-white';
                            }
                            return (
                              <button
                                key={opt}
                                type="button"
                                disabled={submitted || examPaused}
                                aria-pressed={isSelected}
                                onClick={() =>
                                  setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                                }
                                className={`w-full text-left px-4 py-3 rounded-lg border text-sm cursor-pointer flex items-start gap-2.5 ${cls}`}
                              >
                                <span className="font-mono text-xs font-bold mt-0.5 shrink-0 opacity-75">
                                  {OPTION_LETTERS[optIdx] ?? optIdx + 1}.
                                </span>
                                <span className="flex-1">{opt}</span>
                              </button>
                            );
                          })}
                        </div>

                        {submitted && (() => {
                          const qSource = getCuratedSourceById(q.sourceId);
                          return (
                            <div className="p-4 rounded-lg border border-[#BBE5E0] dark:border-[#5C1A1A] bg-[#eae2b7ff] dark:bg-[#3A1515] text-xs space-y-1">
                              <div className="font-semibold text-[#003049ff] dark:text-white">
                                Verified Explanation
                              </div>
                              <p className="text-[#003049ff] dark:text-[#eae2b7ff] leading-relaxed">{q.explanation}</p>
                              <div className="text-[#d62828ff] dark:text-[#f77f00ff] font-medium flex flex-wrap items-center gap-x-2 gap-y-1">
                                <span>Source: {q.sourceRef}</span>
                                <span>· {formatReviewStatusLabel(q.reviewStatus)}</span>
                                <span>· Reviewed {q.lastReviewedAt}</span>
                                {qSource && (
                                  <a
                                    href={qSource.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 underline hover:opacity-80"
                                  >
                                    <span>Verify Source</span>
                                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                  </a>
                                )}
                              </div>
                            </div>
                          );
                        })()}

                        <div className="flex items-center justify-between pt-3 border-t border-[#E3EAF0] dark:border-[#1F354D]">
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={activeExamIndex === 0}
                            onClick={() => setActiveExamIndex((i) => Math.max(0, i - 1))}
                          >
                            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                            <span>Previous</span>
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={activeExamIndex >= examQuestions.length - 1}
                            onClick={() =>
                              setActiveExamIndex((i) => Math.min(examQuestions.length - 1, i + 1))
                            }
                          >
                            <span>Next</span>
                            <ChevronRight className="w-4 h-4" aria-hidden="true" />
                          </Button>
                        </div>
                      </>
                    );
                  })()
                )}
              </SurfaceCard>

              {/* Exam Navigator Sidebar */}
              <SurfaceCard className="lg:col-span-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#003049ff] dark:text-white">
                    Exam Question Navigator
                  </h3>
                  <span className="font-mono text-xs tabular-nums text-[#64748B] dark:text-[#9FB1C5]">
                    {questionScore.answered}/{examQuestions.length} answered
                  </span>
                </div>

                <div className="text-xs text-[#64748B] dark:text-[#9FB1C5] flex flex-wrap items-center gap-x-3 gap-y-1 font-mono tabular-nums">
                  <span>{examQuestions.length - questionScore.answered} unanswered</span>
                  <span>· {flaggedCount} flagged</span>
                </div>

                {submitted && (
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'all', label: `All (${examQuestions.length})` },
                        { id: 'missed', label: `Missed (${attemptBreakdown.incorrectCount})` },
                        { id: 'flagged', label: `Flagged (${flaggedCount})` },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          setExamReviewFilter(f.id);
                          const firstMatch = examQuestions.findIndex((q) => {
                            if (f.id === 'all') return true;
                            if (f.id === 'flagged') return Boolean(flaggedIds[q.id]);
                            return answers[q.id] !== q.correctIndex;
                          });
                          if (firstMatch >= 0) setActiveExamIndex(firstMatch);
                        }}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium border cursor-pointer ${
                          examReviewFilter === f.id
                            ? 'bg-[#003049ff] text-white border-[#003049ff] dark:bg-[#d62828ff] dark:border-[#d62828ff]'
                            : 'bg-[#eae2b7ff] dark:bg-[#162B43] text-[#64748B] dark:text-[#9FB1C5] border-[#E3EAF0] dark:border-[#1F354D]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-5 gap-2">
                  {visibleExamNavigatorIndices.map(({ q, idx }) => {
                    const answered = typeof answers[q.id] === 'number';
                    const flagged = flaggedIds[q.id];
                    const active = idx === activeExamIndex;
                    const right = submitted && answers[q.id] === q.correctIndex;
                    const wrong = submitted && answers[q.id] !== q.correctIndex;

                    let navCls =
                      'bg-[#eae2b7ff] dark:bg-[#162B43] border-[#E3EAF0] dark:border-[#1F354D] text-[#003049ff] dark:text-[#eae2b7ff]';
                    if (submitted) {
                      navCls = right
                        ? 'bg-red-700 text-white border-red-700'
                        : wrong
                        ? 'bg-rose-600 text-white border-rose-600'
                        : navCls;
                    } else if (active) {
                      navCls = 'bg-[#003049ff] text-white border-[#003049ff] dark:bg-[#d62828ff] dark:border-[#d62828ff]';
                    } else if (flagged) {
                      navCls = 'bg-amber-50 dark:bg-amber-950/40 border-amber-500 text-amber-800 dark:text-amber-300';
                    } else if (answered) {
                      navCls = 'bg-[#eae2b7ff] dark:bg-[#3A1515] border-[#d62828ff] text-[#d62828ff] dark:text-[#f77f00ff]';
                    }

                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setActiveExamIndex(idx)}
                        aria-label={`Jump to question ${idx + 1}${flagged ? ' (flagged)' : ''}`}
                        className={`h-9 rounded-lg border font-mono text-xs font-bold cursor-pointer tabular-nums ${navCls}`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>

                {!submitted && (
                  <div className="space-y-2 pt-2">
                    {questionScore.answered < examQuestions.length && (
                      <div className="flex items-start gap-2 text-xs text-amber-700 dark:text-amber-300">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>
                          {examQuestions.length - questionScore.answered} question(s) still unanswered.
                        </span>
                      </div>
                    )}
                    <Button variant="primary" className="w-full" onClick={handleSubmitTimedExam}>
                      Submit Timed Exam ({questionScore.answered}/{examQuestions.length})
                    </Button>
                  </div>
                )}
              </SurfaceCard>
            </div>
          )}
        </div>
      )}

      {/* STANDARD QUESTION LIST OR FOCUSED ONE-BY-ONE MODES */}
      {mode !== 'labelling' && mode !== 'timed-exam' && (
        <>
          {submitted && renderAttemptBreakdownCard()}

          {activeQuestions.length === 0 ? (
            <EmptyState
              title="No questions match the current filters"
              description="Try clearing the difficulty, weak-topic, or learner-track filters to view matching questions."
              action={
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setSelectedSubject('all');
                    setDifficultyFilter('all');
                    setTrackOnly(false);
                    setFocusWeakOnly(false);
                    resetCurrentRun(false);
                  }}
                >
                  Show All Matching Questions
                </Button>
              }
            />
          ) : quizLayout === 'focused' ? (
            (() => {
              const safeIdx = Math.min(focusedIndex, activeQuestions.length - 1);
              const q = activeQuestions[safeIdx];
              const pctProgress = Math.round(((safeIdx + 1) / activeQuestions.length) * 100);
              return (
                <SurfaceCard className="space-y-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[#64748B] dark:text-[#9FB1C5]">
                      <span>Question {safeIdx + 1} of {activeQuestions.length}</span>
                      <span>{questionScore.answered} answered</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#EFF4F9] dark:bg-[#162B43] overflow-hidden">
                      <div
                        className="h-full bg-[#d62828ff] transition-all"
                        style={{ width: `${pctProgress}%` }}
                      />
                    </div>
                  </div>

                  {renderQuestionCard(q, safeIdx + 1)}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E3EAF0] dark:border-[#1F354D]">
                    <div className="flex gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={safeIdx === 0}
                        onClick={() => setFocusedIndex((i) => Math.max(0, i - 1))}
                      >
                        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                        <span>Previous</span>
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={safeIdx >= activeQuestions.length - 1}
                        onClick={() =>
                          setFocusedIndex((i) => Math.min(activeQuestions.length - 1, i + 1))
                        }
                      >
                        <span>Next</span>
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                      </Button>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="primary"
                        onClick={handleSubmitStandardQuiz}
                        disabled={questionScore.answered === 0}
                      >
                        Check Answers ({questionScore.answered}/{questionScore.total})
                      </Button>
                      <Button variant="secondary" onClick={() => resetCurrentRun(false)}>
                        Reset
                      </Button>
                    </div>
                  </div>
                </SurfaceCard>
              );
            })()
          ) : (
            <SurfaceCard className="space-y-6">
              {activeQuestions.map((q, idx) => renderQuestionCard(q, idx + 1))}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-3">
                <div className="flex gap-2">
                  <Button
                    variant="primary"
                    onClick={handleSubmitStandardQuiz}
                    disabled={questionScore.answered === 0}
                  >
                    Check Answers ({questionScore.answered}/{questionScore.total})
                  </Button>
                  <Button variant="secondary" onClick={() => resetCurrentRun(false)}>
                    Reset Questions
                  </Button>
                </div>

                {submitted && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="font-mono text-sm font-bold tabular-nums text-[#d62828ff] dark:text-[#f77f00ff]"
                  >
                    Result: {questionScore.correct} / {questionScore.total} ({questionScore.percentage}%)
                  </div>
                )}
              </div>
            </SurfaceCard>
          )}
        </>
      )}

      <InfoPanel title="Curated Educational Practice Notice" tone="neutral">
        {OFFICIAL_EXAM_DISCLAIMER}
      </InfoPanel>
    </div>
  );
};
