import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen, Bot, Send, ShieldAlert } from 'lucide-react';
import type { TutorModeId } from '../../data/knowledgeRepository';
import {
  AI_NON_AUTHORITY_POLICY,
  formatReviewStatusLabel,
} from '../../data/knowledgeRepository';
import type { BiologyLessonDetail } from '../../data/biologyData';
import {
  getTutorModeDefinition,
  retrieveCuratedKnowledge,
  TUTOR_MODES,
  type JeevaMindApiResponse,
  type JeevaMindLanguage,
  type JeevaMindLevel,
} from '../../utils/knowledgeRetrieval';
import {
  AiServiceError,
  askJeevaMindStream,
  type AiTurn,
} from '../../services/aiService';
import { JeevaMindResponseView } from './JeevaMindResponseView';
import { Button, ErrorState, LoadingState, MetadataRow, SurfaceCard } from '../ui/Primitives';

interface BiologyTutorInlinePanelProps {
  lesson: BiologyLessonDetail;
  language: JeevaMindLanguage;
  depthMode: 'student' | 'advanced';
}

function mapSlugToTutorMode(slug: string): TutorModeId {
  if (slug === 'physiology') return 'human-physiology';
  const match = TUTOR_MODES.find((m) => m.id === slug);
  return match ? match.id : 'general-biology';
}

export const BiologyTutorInlinePanel: React.FC<BiologyTutorInlinePanelProps> = ({
  lesson,
  language,
  depthMode,
}) => {
  const tutorMode = useMemo(() => mapSlugToTutorMode(lesson.slug), [lesson.slug]);
  const level: JeevaMindLevel = depthMode === 'advanced' ? 'medical-student' : 'beginner';
  const modeDef = useMemo(() => getTutorModeDefinition(tutorMode), [tutorMode]);

  const [question, setQuestion] = useState('');
  const [turns, setTurns] = useState<AiTurn[]>([]);
  const [loading, setLoading] = useState(false);
  const [streamChars, setStreamChars] = useState(0);
  const [liveGrounded, setLiveGrounded] =
    useState<JeevaMindApiResponse['groundedKnowledge'] | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [errorGrounded, setErrorGrounded] =
    useState<JeevaMindApiResponse['groundedKnowledge'] | null>(null);

  useEffect(() => {
    setTurns([]);
    setQuestion('');
    setErrorMsg(null);
    setErrorGrounded(null);
    setLiveGrounded(null);
  }, [lesson.slug]);

  const preflightRetrieval = useMemo(
    () =>
      retrieveCuratedKnowledge({
        query: lesson.title,
        tutorMode,
        topicSlug: lesson.slug,
        level,
        maxChunks: 2,
      }),
    [lesson.title, lesson.slug, tutorMode, level]
  );

  const handleAsk = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    setErrorMsg(null);
    setErrorGrounded(null);
    setLiveGrounded(null);
    setStreamChars(0);
    setLoading(true);

    const nextTurns: AiTurn[] = [...turns, { role: 'user', text: trimmed }];
    setTurns(nextTurns);
    setQuestion('');

    try {
      const apiRes = await askJeevaMindStream(
        {
          prompt: trimmed,
          language,
          tutorMode,
          level,
          topicSlug: lesson.slug,
          history: turns.map((t) => ({ role: t.role, text: t.text })),
        },
        {
          onGrounded: (payload) => setLiveGrounded(payload.groundedKnowledge),
          onProgress: (p) => setStreamChars(p.chars),
        }
      );
      setTurns([
        ...nextTurns,
        {
          role: 'assistant',
          text: apiRes.generatedExplanation.directAnswer,
          response: apiRes,
        },
      ]);
      setLiveGrounded(null);
    } catch (err: unknown) {
      if (err instanceof AiServiceError && err.groundedKnowledge) {
        setErrorGrounded(err.groundedKnowledge);
      }
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to reach JeevaMind Biology Tutor right now.'
      );
      setLiveGrounded(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SurfaceCard className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <MetadataRow
            items={[
              'Biology Tutor',
              modeDef.labels[language],
              level === 'beginner' ? 'Student Depth' : 'Advanced Clinical Depth',
            ]}
          />
          <h2 className="text-lg font-semibold text-[#003049ff] dark:text-white flex items-center gap-2">
            <Bot className="w-5 h-5 text-[#d62828ff]" aria-hidden="true" />
            <span>Ask JeevaMind About {lesson.title}</span>
          </h2>
        </div>

        <Link
          to={`/ai-assistant?mode=${tutorMode}&topic=${lesson.slug}&level=${level}&lang=${language}`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] text-xs font-semibold text-[#d62828ff] dark:text-[#f77f00ff] hover:border-[#d62828ff]"
        >
          <span>Open Full Tutor Studio</span>
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="rounded-lg bg-[#eae2b7ff] dark:bg-[#3A1515] border border-[#BBE5E0] dark:border-[#5C1A1A] px-3.5 py-2.5 text-xs text-[#003049ff] dark:text-[#DCE8F2] flex items-start gap-2">
        <ShieldAlert className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
        <span>{AI_NON_AUTHORITY_POLICY}</span>
      </div>

      {turns.length === 0 && (
        <div className="space-y-3">
          {preflightRetrieval.chunks.length > 0 && (
            <div className="rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#003049ff] px-3.5 py-2.5 text-xs space-y-1">
              <div className="font-semibold text-[#003049ff] dark:text-white flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#d62828ff]" aria-hidden="true" />
                <span>
                  Lesson Grounding Ready ({preflightRetrieval.chunks.length} verified records)
                </span>
              </div>
              <p className="text-[#64748B] dark:text-[#9FB1C5]">
                {preflightRetrieval.chunks.map((c) => `${c.source.title} (${formatReviewStatusLabel(c.reviewStatus)})`).join(' · ')}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {modeDef.starterPrompts[language].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => handleAsk(sample)}
                className="text-left p-3 rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#162B43] hover:border-[#d62828ff] text-xs sm:text-sm text-[#003049ff] dark:text-[#eae2b7ff] cursor-pointer transition-colors"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>
      )}

      {turns.length > 0 && (
        <div className="space-y-4">
          {turns.map((turn, idx) =>
            turn.role === 'user' ? (
              <div key={idx} className="rounded-xl bg-[#003049ff] text-white px-4 py-3 text-sm ml-6">
                {turn.text}
              </div>
            ) : turn.response ? (
              <JeevaMindResponseView
                key={idx}
                response={turn.response}
                onAskFollowUp={handleAsk}
                compact
              />
            ) : null
          )}
        </div>
      )}

      {loading && (
        <div className="space-y-3">
          {liveGrounded && liveGrounded.chunks.length > 0 && (
            <div className="rounded-lg border border-[#BBE5E0] dark:border-[#5C1A1A] bg-[#eae2b7ff] dark:bg-[#3A1515] p-3 text-xs space-y-1">
              <div className="font-semibold text-[#d62828ff] dark:text-[#f77f00ff]">
                Curated Grounding Locked ({liveGrounded.chunks.length} verified source records)
              </div>
              <p className="text-[#003049ff] dark:text-[#eae2b7ff]">
                {liveGrounded.chunks.map((c) => c.title).join(' · ')}
              </p>
            </div>
          )}
          <LoadingState
            message={
              streamChars > 0
                ? `Streaming structured Gemini biology explanation (${streamChars} chars)...`
                : 'Retrieving curated lesson records & connecting to Gemini...'
            }
          />
        </div>
      )}

      {errorMsg && (
        <div className="space-y-2.5">
          <ErrorState
            title="Biology Tutor Notice"
            message={errorMsg}
            onRetry={() => setErrorMsg(null)}
            retryLabel="Dismiss"
          />
          {errorGrounded && errorGrounded.chunks.length > 0 && (
            <div className="rounded-lg border border-[#BBE5E0] dark:border-[#5C1A1A] bg-[#eae2b7ff] dark:bg-[#3A1515] p-3.5 text-xs space-y-1.5">
              <div className="font-semibold text-[#d62828ff] dark:text-[#f77f00ff]">
                Verified Curated Lesson Grounding
              </div>
              {errorGrounded.chunks.map((c) => (
                <div key={c.entryId} className="text-[#003049ff] dark:text-[#eae2b7ff]">
                  <span className="font-semibold">{c.title}:</span> {c.reviewedSummary}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAsk(question);
        }}
        className="flex gap-2 pt-2 border-t border-[#E3EAF0] dark:border-[#1F354D]"
      >
        <label htmlFor={`biology-tutor-input-${lesson.slug}`} className="sr-only">
          Ask a question about {lesson.title}
        </label>
        <input
          id={`biology-tutor-input-${lesson.slug}`}
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={`Ask about ${lesson.title} in ${language === 'si' ? 'Sinhala' : language === 'ta' ? 'Tamil' : 'English'}...`}
          className="flex-1 rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#003049ff] px-3.5 py-2 text-sm text-[#003049ff] dark:text-[#eae2b7ff]"
        />
        <Button type="submit" variant="primary" size="md" disabled={loading || !question.trim()}>
          <Send className="w-4 h-4" aria-hidden="true" />
          <span>Ask Tutor</span>
        </Button>
      </form>
    </SurfaceCard>
  );
};
