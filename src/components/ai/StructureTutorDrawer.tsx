import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Bot, ExternalLink, Send, ShieldAlert, X } from 'lucide-react';
import type { AnatomicalStructureRecord } from '../../utils/anatomyLogic';
import {
  AI_NON_AUTHORITY_POLICY,
  formatReviewStatusLabel,
  resolveSourceCitations,
} from '../../data/knowledgeRepository';
import {
  askJeevaMindStream,
  fetchCuratedKnowledgeLookup,
  AiServiceError,
  type AiTurn,
} from '../../services/aiService';
import type {
  JeevaMindApiResponse,
  JeevaMindLanguage,
  JeevaMindLevel,
  RetrievalResult,
} from '../../utils/knowledgeRetrieval';
import { JeevaMindResponseView } from './JeevaMindResponseView';
import { Button, ErrorState, LoadingState, MetadataRow, SegmentedTabs } from '../ui/Primitives';

interface StructureTutorDrawerProps {
  open: boolean;
  onClose: () => void;
  structure: AnatomicalStructureRecord;
  defaultLanguage: JeevaMindLanguage;
  defaultLevel: JeevaMindLevel;
  initialPrompt?: string | null;
  onConsumeInitialPrompt?: () => void;
}

export const StructureTutorDrawer: React.FC<StructureTutorDrawerProps> = ({
  open,
  onClose,
  structure,
  defaultLanguage,
  defaultLevel,
  initialPrompt,
  onConsumeInitialPrompt,
}) => {
  const [language, setLanguage] = useState<JeevaMindLanguage>(defaultLanguage);
  const [level, setLevel] = useState<JeevaMindLevel>(defaultLevel);
  const [question, setQuestion] = useState('');
  const [turns, setTurns] = useState<AiTurn[]>([]);
  const [loading, setLoading] = useState(false);
  const [streamChars, setStreamChars] = useState(0);
  const [liveGrounded, setLiveGrounded] =
    useState<JeevaMindApiResponse['groundedKnowledge'] | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [errorGrounded, setErrorGrounded] =
    useState<JeevaMindApiResponse['groundedKnowledge'] | null>(null);
  const [curatedPreview, setCuratedPreview] = useState<RetrievalResult | null>(null);
  const structureCitations = useMemo(
    () => resolveSourceCitations(structure.provenance.citations),
    [structure.provenance.citations]
  );

  useEffect(() => {
    setLanguage(defaultLanguage);
  }, [defaultLanguage]);

  useEffect(() => {
    setLevel(defaultLevel);
  }, [defaultLevel]);

  useEffect(() => {
    if (!open) return;
    setTurns([]);
    setErrorMsg(null);
    setErrorGrounded(null);
    setLiveGrounded(null);
    fetchCuratedKnowledgeLookup({
      query: structure.commonName,
      tutorMode: 'human-anatomy',
      structureId: structure.id,
    })
      .then((res) => setCuratedPreview(res.retrieval))
      .catch(() => setCuratedPreview(null));
  }, [open, structure.id, structure.commonName]);

  useEffect(() => {
    if (!open || !initialPrompt?.trim()) return;
    const trimmed = initialPrompt.trim();
    onConsumeInitialPrompt?.();
    let cancelled = false;
    setErrorMsg(null);
    setErrorGrounded(null);
    setLiveGrounded(null);
    setStreamChars(0);
    setLoading(true);
    const nextHistory: AiTurn[] = [{ role: 'user', text: trimmed }];
    setTurns(nextHistory);
    askJeevaMindStream(
      {
        prompt: trimmed,
        language,
        tutorMode: 'human-anatomy',
        level,
        structureId: structure.id,
        history: [],
      },
      {
        onGrounded: (payload) => {
          if (!cancelled) setLiveGrounded(payload.groundedKnowledge);
        },
        onProgress: (p) => {
          if (!cancelled) setStreamChars(p.chars);
        },
      }
    )
      .then((apiRes) => {
        if (cancelled) return;
        setTurns([
          ...nextHistory,
          {
            role: 'assistant',
            text: apiRes.generatedExplanation.directAnswer,
            response: apiRes,
          },
        ]);
        setLiveGrounded(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (err instanceof AiServiceError && err.groundedKnowledge) {
          setErrorGrounded(err.groundedKnowledge);
        }
        setErrorMsg(
          err instanceof Error ? err.message : 'Unable to reach JeevaMind server endpoint.'
        );
        setLiveGrounded(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialPrompt]);

  if (!open) return null;

  const quickPrompts =
    language === 'si'
      ? [
          `${structure.commonName} (${structure.latinName}) ව්‍යුහයේ ප්‍රධාන කාර්යයන් සහ පිහිටීම පැහැදිලි කරන්න.`,
          `${structure.commonName} හි රුධිර සැපයුම සහ ස්නායු සැපයුම සාරාංශ කරන්න.`,
          `${structure.commonName} පිළිබඳ සායනික වැදගත්කම සහ දැනුම පරීක්ෂාවක් දෙන්න.`,
        ]
      : language === 'ta'
      ? [
          `${structure.commonName} (${structure.latinName}) அமைப்பின் முக்கிய பணிகள் மற்றும் இருப்பிடத்தை விளக்கவும்.`,
          `${structure.commonName}-இன் இரத்த ஓட்டம் மற்றும் நரம்பு வழங்கலைச் சுருக்கவும்.`,
          `${structure.commonName} பற்றிய மருத்துவ முக்கியத்துவம் மற்றும் அறிவுச் சோதனையைத் தரவும்.`,
        ]
      : [
          `Explain the anatomical relations, key functions, and 3D orientation of ${structure.commonName}.`,
          `Summarize the arterial blood supply, venous drainage, and innervation of ${structure.commonName}.`,
          `Explain the clinical anatomy, histology, and embryology of ${structure.commonName}.`,
        ];

  const handleAsk = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    setErrorMsg(null);
    setErrorGrounded(null);
    setLiveGrounded(null);
    setStreamChars(0);
    setLoading(true);
    const nextHistory: AiTurn[] = [...turns, { role: 'user', text: trimmed }];
    setTurns(nextHistory);
    setQuestion('');

    try {
      const apiRes = await askJeevaMindStream(
        {
          prompt: trimmed,
          language,
          tutorMode: 'human-anatomy',
          level,
          structureId: structure.id,
          history: turns.map((t) => ({ role: t.role, text: t.text })),
        },
        {
          onGrounded: (payload) => setLiveGrounded(payload.groundedKnowledge),
          onProgress: (p) => setStreamChars(p.chars),
        }
      );
      setTurns([
        ...nextHistory,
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
        err instanceof Error ? err.message : 'Unable to reach JeevaMind server endpoint.'
      );
      setLiveGrounded(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#003049ff]/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="structure-tutor-title"
    >
      <div className="w-full max-w-2xl h-full bg-[#eae2b7ff] dark:bg-[#003049ff] border-l border-[#E3EAF0] dark:border-[#1F354D] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="bg-white dark:bg-[#102135] border-b border-[#E3EAF0] dark:border-[#1F354D] px-5 py-4 flex items-start justify-between gap-3 shrink-0">
          <div className="space-y-1 min-w-0">
            <MetadataRow
              items={[
                'Ask About This Structure',
                structure.fmaId,
                structure.latinName,
              ]}
            />
            <h2 id="structure-tutor-title" className="text-lg font-bold text-[#003049ff] dark:text-white flex items-center gap-2">
              <Bot className="w-5 h-5 text-[#d62828ff] shrink-0" aria-hidden="true" />
              <span className="truncate">JeevaMind Tutor: {structure.commonName}</span>
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#9FB1C5]">
              {structure.sinhalaName} · {structure.tamilName} — structure context automatically attached
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to={`/ai-assistant?structure=${structure.id}&mode=human-anatomy&level=${level}&lang=${language}`}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] text-xs font-medium text-[#003049ff] dark:text-[#eae2b7ff] hover:border-[#d62828ff]"
            >
              <span>Full Studio</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close structure tutor"
              className="p-2 rounded-lg text-[#64748B] hover:bg-[#EFF4F9] dark:text-[#9FB1C5] dark:hover:bg-[#162B43] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Language & Depth Controls */}
        <div className="bg-white dark:bg-[#102135] border-b border-[#E3EAF0] dark:border-[#1F354D] px-5 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <SegmentedTabs
            ariaLabel="Explanation level in structure tutor"
            activeId={level}
            onChange={(id) => setLevel(id as JeevaMindLevel)}
            tabs={[
              { id: 'beginner', label: 'Beginner' },
              { id: 'undergraduate', label: 'Undergrad' },
              { id: 'medical-student', label: 'Medical' },
            ]}
          />
          <SegmentedTabs
            ariaLabel="Tutor response language"
            activeId={language}
            onChange={(id) => setLanguage(id as JeevaMindLanguage)}
            tabs={[
              { id: 'en', label: 'English' },
              { id: 'si', label: 'සිංහල' },
              { id: 'ta', label: 'தமிழ்' },
            ]}
          />
        </div>

        {/* Conversation & Curated Grounding Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Primary Reviewed Provenance & AI Non-Authority Notice */}
          <div className="rounded-xl border border-[#BBE5E0] dark:border-[#5C1A1A] bg-[#eae2b7ff] dark:bg-[#3A1515] p-3.5 space-y-2 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-[#d62828ff] dark:text-[#f77f00ff]">
                Primary Reviewed Record ({formatReviewStatusLabel(structure.provenance.review.status)})
              </span>
              <span className="font-mono text-[11px] text-[#475569] dark:text-[#9FB1C5]">
                Reviewed {structure.provenance.review.lastReviewedAt}
              </span>
            </div>
            {structureCitations.length > 0 && (
              <ul className="space-y-1 text-[#003049ff] dark:text-[#DCE8F2]">
                {structureCitations.map((c) => (
                  <li key={`${c.sourceId}-${c.section}`} className="flex flex-wrap items-center justify-between gap-2">
                    <span>
                      {c.source.title} — {c.section}
                    </span>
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
            )}
            <div className="pt-2 border-t border-[#BBE5E0]/70 dark:border-[#5C1A1A] flex items-start gap-2 text-[#475569] dark:text-[#B5C5D6]">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{AI_NON_AUTHORITY_POLICY}</span>
            </div>
          </div>

          {turns.length === 0 && (
            <div className="space-y-4">
              {curatedPreview && curatedPreview.chunks.length > 0 && (
                <div className="rounded-xl border border-[#E3EAF0] dark:border-[#1F354D] bg-white dark:bg-[#102135] p-3.5 space-y-1.5 text-xs">
                  <div className="font-semibold text-[#003049ff] dark:text-white">
                    Curated Repository Summary ({curatedPreview.chunks.length}{' '}
                    {curatedPreview.chunks.length === 1 ? 'matched record' : 'matched records'})
                  </div>
                  <p className="text-[#475569] dark:text-[#DCE8F2] leading-relaxed">
                    {curatedPreview.chunks[0].reviewedSummary}
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#64748B] dark:text-[#9FB1C5]">
                  Ask immediately about {structure.commonName}:
                </div>
                <div className="space-y-2">
                  {quickPrompts.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handleAsk(p)}
                      className="w-full text-left px-3.5 py-2.5 rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-white dark:bg-[#102135] hover:border-[#d62828ff] text-xs sm:text-sm text-[#003049ff] dark:text-[#eae2b7ff] cursor-pointer transition-colors"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {turns.map((turn, idx) =>
            turn.role === 'user' ? (
              <div
                key={idx}
                className="rounded-xl bg-[#003049ff] text-white px-4 py-3 text-sm ml-8"
              >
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

          {loading && (
            <div className="space-y-3">
              {liveGrounded && liveGrounded.chunks.length > 0 && (
                <div className="rounded-lg border border-[#BBE5E0] dark:border-[#5C1A1A] bg-[#eae2b7ff] dark:bg-[#3A1515] p-3 text-xs space-y-1">
                  <div className="font-semibold text-[#d62828ff] dark:text-[#f77f00ff]">
                    Curated Grounding Locked ({liveGrounded.chunks.length} verified records)
                  </div>
                  <p className="text-[#003049ff] dark:text-[#eae2b7ff]">
                    {liveGrounded.chunks.map((c) => c.title).join(' · ')}
                  </p>
                </div>
              )}
              <LoadingState
                message={
                  streamChars > 0
                    ? `Streaming Gemini explanation for ${structure.commonName} (${streamChars} chars)...`
                    : `Consulting curated sources & Gemini for ${structure.commonName}...`
                }
              />
            </div>
          )}

          {errorMsg && (
            <div className="space-y-2.5">
              <ErrorState
                title="JeevaMind Server Response"
                message={errorMsg}
                onRetry={() => setErrorMsg(null)}
                retryLabel="Dismiss"
              />
              {errorGrounded && errorGrounded.chunks.length > 0 && (
                <div className="rounded-lg border border-[#BBE5E0] dark:border-[#5C1A1A] bg-[#eae2b7ff] dark:bg-[#3A1515] p-3 text-xs space-y-1.5">
                  <div className="font-semibold text-[#d62828ff] dark:text-[#f77f00ff]">
                    Verified Anatomical Repository Grounding
                  </div>
                  {errorGrounded.chunks.map((chunk) => (
                    <div key={chunk.entryId} className="text-[#003049ff] dark:text-[#eae2b7ff]">
                      <span className="font-semibold">{chunk.title}:</span> {chunk.reviewedSummary}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk(question);
          }}
          className="bg-white dark:bg-[#102135] border-t border-[#E3EAF0] dark:border-[#1F354D] p-4 space-y-2.5 shrink-0"
        >
          <label htmlFor="structure-tutor-input" className="sr-only">
            Ask a question about {structure.commonName}
          </label>
          <div className="flex gap-2">
            <input
              id="structure-tutor-input"
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={`Ask any question about ${structure.commonName}...`}
              className="flex-1 rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#003049ff] px-3.5 py-2 text-sm text-[#003049ff] dark:text-[#eae2b7ff]"
            />
            <Button type="submit" variant="primary" size="md" disabled={loading || !question.trim()}>
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>Ask</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
