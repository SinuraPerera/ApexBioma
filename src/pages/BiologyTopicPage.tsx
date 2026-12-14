import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Box,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Layers,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { useI18n } from '../i18n';
import { usePreferences } from '../context/PreferencesContext';
import { BIOLOGY_TOPICS, getLessonDetail } from '../data/biologyData';
import {
  formatReviewStatusLabel,
  getCuratedSourceById,
  resolveSourceCitations,
} from '../data/knowledgeRepository';
import {
  DISCIPLINE_TO_ACADEMY_SUBJECT,
  INTERACTIVE_LAB_LABELS,
  scoreQuizAnswers,
} from '../utils/biologyLogic';
import { BiologyInteractiveDiagram } from '../components/biology/BiologyInteractiveDiagram';
import { BiologyTutorInlinePanel } from '../components/ai/BiologyTutorInlinePanel';
import {
  Button,
  MetadataRow,
  ResponsiveImage,
  SegmentedTabs,
  SurfaceCard,
} from '../components/ui/Primitives';

const ANATOMY_EXPLORER_DISCIPLINES = new Set([
  'human-anatomy',
  'physiology',
  'pathology',
  'histology',
  'embryology',
]);

export const BiologyTopicPage: React.FC<{ forcedSlug?: string }> = ({ forcedSlug }) => {
  const params = useParams<{ slug: string }>();
  const slug = forcedSlug || params.slug || 'cell-biology';
  const lesson = getLessonDetail(slug);
  const { t, language } = useI18n();
  const { prefs, markTopicCompleted, recordQuizScore } = usePreferences();

  const [depthMode, setDepthMode] = useState<'student' | 'advanced'>('student');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizChecked, setQuizChecked] = useState(false);

  useEffect(() => {
    setSelectedAnswers({});
    setQuizChecked(false);
  }, [lesson.slug]);

  const isCompleted = prefs.completedTopicSlugs.includes(lesson.slug);
  const quizResult = scoreQuizAnswers(lesson.quiz, selectedAnswers);
  const resolvedCitations = resolveSourceCitations(lesson.provenance.citations);
  const academySubject = DISCIPLINE_TO_ACADEMY_SUBJECT[lesson.slug];
  const labLabel = INTERACTIVE_LAB_LABELS[lesson.interactiveType];
  const has3dLink = ANATOMY_EXPLORER_DISCIPLINES.has(lesson.slug);

  const handleCheckQuiz = () => {
    setQuizChecked(true);
    recordQuizScore(lesson.slug, quizResult.percentage);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/biology"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#d62828ff] dark:text-[#f77f00ff] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t.biology.allCategories}</span>
        </Link>

        <Button
          variant={isCompleted ? 'secondary' : 'primary'}
          size="sm"
          onClick={() => markTopicCompleted(lesson.slug)}
        >
          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
          <span>{isCompleted ? 'Lesson Completed' : 'Mark Lesson Complete'}</span>
        </Button>
      </div>

      <header
        className={
          lesson.imageUrl
            ? 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-center'
            : 'space-y-4'
        }
      >
        <div className={lesson.imageUrl ? 'lg:col-span-8 space-y-4' : 'space-y-4'}>
          <div className="space-y-2">
            <MetadataRow
              items={[
                lesson.categoryGroup,
                lesson.difficulty,
                `${lesson.estimatedMinutes} min study`,
                labLabel,
              ]}
            />
            <h1 className="text-3xl font-bold text-[#003049ff] dark:text-white text-balance">
              {lesson.title}
            </h1>
          </div>

          {/* Cross-Module Practice & 3D Bridge */}
          {academySubject && (
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to={`/academy/quizzes?subject=${encodeURIComponent(academySubject)}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-white dark:bg-[#102135] text-xs font-semibold text-[#003049ff] dark:text-white hover:border-[#d62828ff] transition-colors"
              >
                <ClipboardCheck className="w-3.5 h-3.5 text-[#d62828ff]" aria-hidden="true" />
                <span>Practice {academySubject} Quiz</span>
              </Link>
              <Link
                to={`/academy/flashcards?subject=${encodeURIComponent(academySubject)}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-white dark:bg-[#102135] text-xs font-semibold text-[#003049ff] dark:text-white hover:border-[#d62828ff] transition-colors"
              >
                <Layers className="w-3.5 h-3.5 text-[#d62828ff]" aria-hidden="true" />
                <span>{academySubject} Flashcards</span>
              </Link>
              {has3dLink && (
                <Link
                  to="/anatomy/explorer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-white dark:bg-[#102135] text-xs font-semibold text-[#003049ff] dark:text-white hover:border-[#d62828ff] transition-colors"
                >
                  <Box className="w-3.5 h-3.5 text-[#d62828ff]" aria-hidden="true" />
                  <span>Open 3D Anatomy Explorer</span>
                </Link>
              )}
            </div>
          )}
        </div>

        {lesson.imageUrl && (
          <div className="lg:col-span-4 h-40 sm:h-44 rounded-xl overflow-hidden border border-[#E3EAF0] dark:border-[#1F354D] bg-white dark:bg-[#102135]">
            <ResponsiveImage
              src={lesson.imageUrl}
              alt={lesson.title}
              fallbackTitle={lesson.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </header>

      {/* Learning Objectives */}
      <SurfaceCard className="space-y-3">
        <h2 className="text-base font-semibold text-[#003049ff] dark:text-white flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#d62828ff]" aria-hidden="true" />
          <span>{t.biology.objectives}</span>
        </h2>
        <ul className="space-y-2 text-sm text-[#003049ff] dark:text-[#eae2b7ff]">
          {lesson.objectives.map((obj, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="font-mono text-xs text-[#d62828ff] mt-0.5">0{idx + 1}.</span>
              <span>{obj}</span>
            </li>
          ))}
        </ul>
      </SurfaceCard>

      {/* Interactive Diagram Module */}
      <BiologyInteractiveDiagram type={lesson.interactiveType} />

      {/* Dual-Depth Structured Lesson */}
      <SurfaceCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-[#003049ff] dark:text-white">
            Structured Explanation
          </h2>
          <SegmentedTabs
            ariaLabel="Explanation depth"
            activeId={depthMode}
            onChange={(id) => setDepthMode(id as 'student' | 'advanced')}
            tabs={[
              { id: 'student', label: t.biology.studentMode },
              { id: 'advanced', label: t.biology.advancedMode },
            ]}
          />
        </div>

        <div className="space-y-3 text-base leading-relaxed text-[#003049ff] dark:text-[#eae2b7ff]">
          {(depthMode === 'student'
            ? lesson.studentExplanation
            : lesson.advancedExplanation
          ).map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>
      </SurfaceCard>

      {/* Inline Source-Grounded JeevaMind Biology Tutor */}
      <BiologyTutorInlinePanel lesson={lesson} language={language} depthMode={depthMode} />

      {/* Glossary & References */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <SurfaceCard className="space-y-3">
          <h2 className="text-base font-semibold text-[#003049ff] dark:text-white">
            {t.biology.glossary}
          </h2>
          <dl className="space-y-3 text-sm">
            {lesson.glossary.map((entry) => (
              <div key={entry.term}>
                <dt className="font-semibold text-[#003049ff] dark:text-white">{entry.term}</dt>
                <dd className="text-[#64748B] dark:text-[#9FB1C5] mt-0.5">{entry.definition}</dd>
              </div>
            ))}
          </dl>
        </SurfaceCard>

        <SurfaceCard className="space-y-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[#003049ff] dark:text-white flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#d62828ff]" aria-hidden="true" />
                <span>Traceable Sources &amp; Editorial Review</span>
              </h2>
              <span className="font-mono text-xs text-[#64748B] dark:text-[#9FB1C5]">
                Reviewed {lesson.provenance.review.lastReviewedAt}
              </span>
            </div>

            <div className="rounded-lg bg-[#eae2b7ff] dark:bg-[#003049ff] border border-[#E3EAF0] dark:border-[#1F354D] p-3 text-xs space-y-1 text-[#475569] dark:text-[#B5C5D6]">
              <div>
                <strong className="text-[#003049ff] dark:text-white">Status:</strong>{' '}
                {formatReviewStatusLabel(lesson.provenance.review.status)}
              </div>
              <div>
                <strong className="text-[#003049ff] dark:text-white">Audit Role:</strong>{' '}
                {lesson.provenance.review.reviewedByRole}
              </div>
              <div>
                <strong className="text-[#003049ff] dark:text-white">Process:</strong>{' '}
                {lesson.provenance.review.reviewProcess}
              </div>
              <div className="font-mono text-[11px] text-[#64748B] dark:text-[#9FB1C5]">
                Next scheduled review: {lesson.provenance.review.nextReviewDue}
              </div>
            </div>

            <ul className="space-y-2 text-sm text-[#003049ff] dark:text-[#eae2b7ff]">
              {resolvedCitations.map((c) => (
                <li
                  key={`${c.sourceId}-${c.section}`}
                  className="flex flex-wrap items-start justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-semibold text-[#003049ff] dark:text-white">
                      {c.source.title}
                    </div>
                    <div className="text-[#64748B] dark:text-[#9FB1C5]">
                      {c.section} · {c.source.publisher}
                    </div>
                  </div>
                  <a
                    href={c.source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#d62828ff] dark:text-[#f77f00ff] hover:underline shrink-0"
                  >
                    <span>Verify Source</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="pt-3 border-t border-[#E3EAF0] dark:border-[#1F354D]">
            <h3 className="text-sm font-semibold text-[#003049ff] dark:text-white mb-2">
              {t.biology.relatedTopics}
            </h3>
            <div className="flex flex-wrap gap-2">
              {lesson.relatedSlugs.map((relSlug) => {
                const topic = BIOLOGY_TOPICS.find((item) => item.slug === relSlug);
                return (
                  <Link
                    key={relSlug}
                    to={`/biology/${relSlug}`}
                    className="px-3 py-1.5 rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] text-xs font-medium hover:border-[#d62828ff]"
                  >
                    {topic?.title ?? relSlug}
                  </Link>
                );
              })}
            </div>
          </div>
        </SurfaceCard>
      </div>

      {/* Inline Knowledge Check Quiz */}
      <SurfaceCard className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-[#003049ff] dark:text-white">
              {t.biology.quickQuiz} ({lesson.quiz.length} Questions)
            </h2>
          </div>
          {quizChecked && (
            <span className="font-mono text-sm font-semibold text-[#d62828ff] dark:text-[#f77f00ff] tabular-nums">
              Score: {quizResult.correct} / {quizResult.total} ({quizResult.percentage}%)
            </span>
          )}
        </div>

        <div className="space-y-6">
          {lesson.quiz.map((q, qIdx) => {
            const chosen = selectedAnswers[q.id];
            return (
              <div key={q.id} className="space-y-2.5">
                <p className="text-sm font-semibold text-[#003049ff] dark:text-white">
                  {qIdx + 1}. {q.question}
                </p>
                <div className="space-y-1.5">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = chosen === optIdx;
                    const isCorrect = q.correctIndex === optIdx;
                    let tone =
                      'bg-[#eae2b7ff] dark:bg-[#162B43] border-[#E3EAF0] dark:border-[#1F354D]';
                    if (quizChecked) {
                      if (isCorrect) {
                        tone =
                          'bg-emerald-50 dark:bg-emerald-950/40 border-red-600 text-emerald-950 dark:text-emerald-100';
                      } else if (isPicked && !isCorrect) {
                        tone =
                          'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-950 dark:text-rose-100';
                      }
                    } else if (isPicked) {
                      tone = 'bg-[#eae2b7ff] dark:bg-[#3A1515] border-[#d62828ff]';
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                          setQuizChecked(false);
                        }}
                        className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-sm transition-colors cursor-pointer flex items-center justify-between gap-2 ${tone}`}
                      >
                        <span>{opt}</span>
                        {quizChecked && isCorrect && (
                          <span className="text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-300 shrink-0">
                            Correct
                          </span>
                        )}
                        {quizChecked && isPicked && !isCorrect && (
                          <span className="text-xs font-mono font-semibold text-rose-700 dark:text-rose-300 shrink-0">
                            Incorrect
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                {quizChecked && (() => {
                  const qSource = getCuratedSourceById(q.sourceId);
                  return (
                    <div className="text-xs text-[#64748B] dark:text-[#9FB1C5] space-y-1">
                      <p>{q.explanation}</p>
                      <div className="flex flex-wrap items-center gap-2 text-[#d62828ff] dark:text-[#f77f00ff]">
                        <span>Source: {q.sourceRef}</span>
                        {qSource && (
                          <a
                            href={qSource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium hover:underline"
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
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="primary"
            size="md"
            onClick={handleCheckQuiz}
            disabled={quizResult.answered === 0}
          >
            {t.biology.checkAnswer}
          </Button>
          {quizChecked && (
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                setSelectedAnswers({});
                setQuizChecked(false);
              }}
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset Quiz</span>
            </Button>
          )}
        </div>
      </SurfaceCard>
    </div>
  );
};
