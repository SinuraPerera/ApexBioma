import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  GitBranch,
  HelpCircle,
  Image as ImageIcon,
  Info,
  ListOrdered,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  buildApiResponseMarkdown,
  type JeevaMindApiResponse,
} from '../../utils/knowledgeRetrieval';
import {
  AI_NON_AUTHORITY_POLICY,
  formatReviewStatusLabel,
} from '../../data/knowledgeRepository';
import { MetadataRow } from '../ui/Primitives';

interface JeevaMindResponseViewProps {
  response: JeevaMindApiResponse;
  onAskFollowUp: (question: string) => void;
  onSaveStudyNotes?: (response: JeevaMindApiResponse) => void;
  isNoteSaved?: boolean;
  compact?: boolean;
}

export const JeevaMindResponseView: React.FC<JeevaMindResponseViewProps> = ({
  response,
  onAskFollowUp,
  onSaveStudyNotes,
  isNoteSaved = false,
  compact = false,
}) => {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [checkedAnswer, setCheckedAnswer] = useState(false);

  const { groundedKnowledge, generatedExplanation } = response;
  const kc = generatedExplanation.knowledgeCheck;

  return (
    <div className="space-y-4">
      {/* Clinical Non-Diagnostic Trigger Notice */}
      {response.clinicalBoundaryTriggered && (
        <div
          role="alert"
          className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50/80 dark:bg-rose-950/30 p-3.5 text-xs sm:text-sm text-rose-950 dark:text-rose-100 flex items-start gap-2.5"
        >
          <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <span className="font-semibold">Personal Symptom / Clinical Boundary Notice: </span>
            JeevaMind provides general biology and medical education only—never an individual diagnosis or treatment plan. For personal symptoms or urgent medical care in Sri Lanka, contact a licensed doctor or call <strong>1990 (Suwa Seriya)</strong>.
          </div>
        </div>
      )}

      {/* SECTION A: CURATED EDUCATIONAL KNOWLEDGE (REVIEWED GROUNDING) */}
      <section
        aria-label="Reviewed curated knowledge grounding"
        className="rounded-xl border border-[#BBE5E0] dark:border-[#5C1A1A] bg-[#eae2b7ff]/75 dark:bg-[#3A1515]/75 p-4 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#d62828ff] dark:text-[#f77f00ff]">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>Peer-Reviewed Curated References (Primary Authoritative Sources)</span>
          </div>
          <MetadataRow
            items={[
              groundedKnowledge.coverage === 'grounded'
                ? 'Grounded Match'
                : groundedKnowledge.coverage === 'partial'
                ? 'Partial Match'
                : 'No Repository Match',
              `${groundedKnowledge.chunks.length} curated record(s)`,
            ]}
          />
        </div>

        <p className="text-xs text-[#003049ff] dark:text-[#DCE8F2] leading-relaxed">
          {groundedKnowledge.notice}
        </p>

        {groundedKnowledge.chunks.length > 0 && (
          <div className="space-y-2.5">
            {groundedKnowledge.chunks.map((chunk) => (
              <div
                key={chunk.entryId}
                className="rounded-lg bg-white dark:bg-[#003049ff] border border-[#E3EAF0] dark:border-[#1F354D] p-3 space-y-2"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="font-semibold text-xs sm:text-sm text-[#003049ff] dark:text-white">
                    {chunk.title}
                  </div>
                  <MetadataRow
                    items={[
                      formatReviewStatusLabel(chunk.reviewStatus),
                      `Reviewed ${chunk.lastReviewedAt}`,
                    ]}
                  />
                </div>
                <p className="text-xs text-[#003049ff] dark:text-[#eae2b7ff] leading-relaxed">
                  {chunk.reviewedSummary}
                </p>
                {!compact && chunk.verifiedKeyFacts.length > 0 && (
                  <ul className="space-y-1 text-xs text-[#475569] dark:text-[#B5C5D6]">
                    {chunk.verifiedKeyFacts.slice(0, 3).map((fact) => (
                      <li key={fact} className="leading-relaxed">
                        · {fact}
                      </li>
                    ))}
                  </ul>
                )}
                <div className="pt-1 border-t border-[#E3EAF0] dark:border-[#1F354D] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B] dark:text-[#9FB1C5]">
                  <span>
                    {chunk.source.title} · {chunk.sectionReference} ({chunk.source.publicationDate})
                  </span>
                  <div className="flex items-center gap-3">
                    {chunk.relatedModuleLink && (
                      <Link
                        to={chunk.relatedModuleLink}
                        className="font-medium text-[#d62828ff] dark:text-[#f77f00ff] hover:underline"
                      >
                        Open Interactive Module →
                      </Link>
                    )}
                    <a
                      href={chunk.source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#d62828ff] dark:text-[#f77f00ff] hover:underline"
                    >
                      <span>Verify Source</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SECTION B: SUPPLEMENTARY AI STUDY AID (GEMINI — NOT ULTIMATE AUTHORITY) */}
      <section
        aria-label="Supplementary AI study aid"
        className="rounded-xl border border-[#E3EAF0] dark:border-[#1F354D] bg-white dark:bg-[#003049ff] p-4 sm:p-5 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E3EAF0] dark:border-[#1F354D]">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#003049ff] dark:text-white">
            <Sparkles className="w-4 h-4 text-[#d62828ff]" aria-hidden="true" />
            <span>Supplementary AI Study Aid (Unreviewed Draft)</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {response.citationVerification && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#d62828ff] dark:text-[#f77f00ff]">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {response.citationVerification.status === 'ungrounded-ai-synthesis'
                    ? 'Ungrounded Draft (No Curated Match)'
                    : `Citations Verified (${response.citationVerification.matchedSourceCount})`}
                </span>
              </span>
            )}
            <MetadataRow
              items={[
                response.level === 'beginner'
                  ? 'School / Beginner'
                  : response.level === 'undergraduate'
                  ? 'Undergraduate'
                  : 'Medical Student',
                response.language.toUpperCase(),
                response.model,
              ]}
            />
          </div>
        </div>

        <div
          role="note"
          className="rounded-lg border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/25 px-3 py-2 text-xs text-amber-950 dark:text-amber-100 flex items-start gap-2"
        >
          <ShieldAlert className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <span className="font-semibold">Supplementary AI Study Aid — Not Ultimate Authority: </span>
            <span>{AI_NON_AUTHORITY_POLICY}</span>
          </div>
        </div>

        {/* Direct Answer */}
        <div className="space-y-2">
          <p className="text-sm sm:text-[15px] text-[#003049ff] dark:text-[#eae2b7ff] leading-relaxed whitespace-pre-wrap">
            {generatedExplanation.directAnswer}
          </p>
        </div>

        {/* Step-by-Step Concept Breakdown */}
        {generatedExplanation.stepByStepBreakdown.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#003049ff] dark:text-white">
              <ListOrdered className="w-4 h-4 text-[#d62828ff]" aria-hidden="true" />
              <span>Step-by-Step Concept Breakdown</span>
            </div>
            <ol className="space-y-2">
              {generatedExplanation.stepByStepBreakdown.map((step, idx) => (
                <li
                  key={`${step.stepTitle}-${idx}`}
                  className="rounded-lg bg-[#eae2b7ff] dark:bg-[#102135] border border-[#E3EAF0] dark:border-[#1F354D] p-3 text-xs sm:text-sm"
                >
                  <div className="font-semibold text-[#003049ff] dark:text-white tabular-nums">
                    {String(idx + 1).padStart(2, '0')}. {step.stepTitle}
                  </div>
                  <p className="mt-1 text-[#003049ff] dark:text-[#D5E1EE] leading-relaxed">
                    {step.explanation}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Scientific Terminology Breakdown */}
        {generatedExplanation.scientificTerminology.length > 0 && (
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-[#003049ff] dark:text-white">
              Scientific Terminology Breakdown
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {generatedExplanation.scientificTerminology.map((item, idx) => (
                <div
                  key={`${item.term}-${idx}`}
                  className="rounded-lg bg-[#eae2b7ff] dark:bg-[#102135] border border-[#E3EAF0] dark:border-[#1F354D] p-3 space-y-1 text-xs"
                >
                  <div className="font-semibold text-[#d62828ff] dark:text-[#f77f00ff]">
                    {item.term}
                  </div>
                  <div className="text-[11px] text-[#64748B] dark:text-[#9FB1C5]">
                    Roots / Origin: {item.rootBreakdown} · Equivalent: {item.nativeTranslation}
                  </div>
                  <p className="text-[#003049ff] dark:text-[#eae2b7ff] leading-relaxed">
                    {item.definition}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Structured Learning Notes */}
        {generatedExplanation.structuredLearningNotes.length > 0 && (
          <div className="rounded-lg bg-[#eae2b7ff] dark:bg-[#102135] border border-[#E3EAF0] dark:border-[#1F354D] p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-semibold text-[#003049ff] dark:text-white">
                Structured Learning Notes
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const md = buildApiResponseMarkdown(response);
                    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `jeevamind-${response.tutorMode}-${response.language}.md`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-white dark:bg-[#162B43] text-[#003049ff] dark:text-[#eae2b7ff] border border-[#E3EAF0] dark:border-[#1F354D] hover:border-[#d62828ff] cursor-pointer transition-colors"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Export .MD</span>
                </button>
                {onSaveStudyNotes && (
                  <button
                    type="button"
                    onClick={() => onSaveStudyNotes(response)}
                    disabled={isNoteSaved}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                      isNoteSaved
                        ? 'bg-[#eae2b7ff] dark:bg-[#3A1515] text-[#d62828ff] dark:text-[#f77f00ff] border border-[#BBE5E0] dark:border-[#5C1A1A]'
                        : 'bg-white dark:bg-[#162B43] text-[#003049ff] dark:text-[#eae2b7ff] border border-[#E3EAF0] dark:border-[#1F354D] hover:border-[#d62828ff]'
                    }`}
                  >
                    {isNoteSaved ? (
                      <>
                        <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Saved to Study Notes</span>
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Save Learning Notes</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm text-[#003049ff] dark:text-[#eae2b7ff]">
              {generatedExplanation.structuredLearningNotes.map((note, idx) => (
                <li key={idx} className="leading-relaxed">
                  · {note}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Interactive Knowledge Check */}
        {kc?.question && kc.options.length > 0 && (
          <div className="rounded-lg bg-[#eae2b7ff] dark:bg-[#102135] border border-[#E3EAF0] dark:border-[#1F354D] p-3.5 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#003049ff] dark:text-white">
              <HelpCircle className="w-4 h-4 text-[#d62828ff]" aria-hidden="true" />
              <span>AI-Generated Practice Check (Unreviewed — Verify Against Sources)</span>
            </div>
            <p className="text-xs sm:text-sm font-medium text-[#003049ff] dark:text-white">
              {kc.question}
            </p>
            <div className="space-y-1.5">
              {kc.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrect = idx === kc.correctIndex;
                let borderStyle =
                  'border-[#E3EAF0] dark:border-[#1F354D] bg-white dark:bg-[#003049ff] text-[#003049ff] dark:text-[#eae2b7ff]';
                if (checkedAnswer) {
                  if (isCorrect) {
                    borderStyle =
                      'border-red-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100';
                  } else if (isSelected) {
                    borderStyle =
                      'border-rose-400 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100';
                  }
                } else if (isSelected) {
                  borderStyle =
                    'border-[#d62828ff] bg-[#eae2b7ff] dark:bg-[#3A1515] text-[#003049ff] dark:text-white';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSelectedOption(idx);
                      setCheckedAnswer(true);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg border text-xs sm:text-sm flex items-center justify-between gap-2 cursor-pointer transition-colors ${borderStyle}`}
                  >
                    <span>{opt}</span>
                    {checkedAnswer && isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                    )}
                    {checkedAnswer && isSelected && !isCorrect && (
                      <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
            {checkedAnswer && kc.explanation && (
              <p className="text-xs text-[#475569] dark:text-[#B5C5D6] leading-relaxed pt-1">
                {kc.explanation}
              </p>
            )}
          </div>
        )}

        {/* Diagram Recommendations & Related Concepts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {generatedExplanation.diagramRecommendations.length > 0 && (
            <div className="rounded-lg bg-[#eae2b7ff] dark:bg-[#102135] border border-[#E3EAF0] dark:border-[#1F354D] p-3.5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#003049ff] dark:text-white">
                <ImageIcon className="w-4 h-4 text-[#d62828ff]" aria-hidden="true" />
                <span>Recommended Diagrams</span>
              </div>
              <div className="space-y-2">
                {generatedExplanation.diagramRecommendations.map((diag, idx) => (
                  <div key={idx} className="text-xs space-y-0.5">
                    <div className="font-medium text-[#003049ff] dark:text-white">{diag.title}</div>
                    <p className="text-[#64748B] dark:text-[#9FB1C5]">{diag.focusPoints}</p>
                    {diag.moduleHint?.startsWith('/') && (
                      <Link
                        to={diag.moduleHint}
                        className="inline-block text-[#d62828ff] dark:text-[#f77f00ff] font-medium hover:underline"
                      >
                        Open Interactive View →
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {generatedExplanation.relatedConcepts.length > 0 && (
            <div className="rounded-lg bg-[#eae2b7ff] dark:bg-[#102135] border border-[#E3EAF0] dark:border-[#1F354D] p-3.5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#003049ff] dark:text-white">
                <GitBranch className="w-4 h-4 text-[#d62828ff]" aria-hidden="true" />
                <span>Related Concepts</span>
              </div>
              <div className="space-y-2">
                {generatedExplanation.relatedConcepts.map((rel, idx) => (
                  <div key={idx} className="text-xs">
                    <button
                      type="button"
                      onClick={() => onAskFollowUp(`Explain ${rel.concept} and how it connects here.`)}
                      className="font-medium text-[#d62828ff] dark:text-[#f77f00ff] hover:underline text-left cursor-pointer"
                    >
                      {rel.concept}
                    </button>
                    <p className="text-[#64748B] dark:text-[#9FB1C5]">{rel.connection}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Clickable Follow-Up Questions */}
        {generatedExplanation.followUpQuestions.length > 0 && (
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#003049ff] dark:text-white">
              Suggested Follow-Up Questions
            </div>
            <div className="flex flex-wrap gap-2">
              {generatedExplanation.followUpQuestions.map((fq, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onAskFollowUp(fq)}
                  className="text-left px-3 py-1.5 rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#102135] hover:border-[#d62828ff] text-xs text-[#003049ff] dark:text-[#eae2b7ff] cursor-pointer transition-colors"
                >
                  {fq}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Verified Source References & Epistemic Uncertainty Footer */}
        <div className="pt-3 border-t border-[#E3EAF0] dark:border-[#1F354D] space-y-2.5 text-xs">
          {groundedKnowledge.verifiedSources.length > 0 ? (
            <div className="space-y-1">
              <div className="font-semibold text-[#003049ff] dark:text-white">
                Verified Source References
              </div>
              <ul className="space-y-1 text-[#475569] dark:text-[#B5C5D6]">
                {groundedKnowledge.verifiedSources.map((src) => (
                  <li key={src.id} className="flex flex-wrap items-center gap-x-2">
                    <span className="font-medium text-[#003049ff] dark:text-[#eae2b7ff]">{src.title}</span>
                    <span>· {src.publisher}</span>
                    <span>· Published {src.publicationDate}</span>
                    <span>· {formatReviewStatusLabel(src.reviewStatus)}</span>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#d62828ff] dark:text-[#f77f00ff] hover:underline inline-flex items-center gap-1"
                    >
                      <span>Verify Source</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="flex items-start gap-2 text-[#64748B] dark:text-[#9FB1C5]">
              <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                No curated repository citations matched this query; JeevaMind never invents or guesses reference citations.
              </span>
            </div>
          )}

          <div className="rounded-lg bg-amber-50/75 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800/60 p-3 flex items-start gap-2 text-amber-950 dark:text-amber-100">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-300" aria-hidden="true" />
            <div>
              <span className="font-semibold">Uncertainty &amp; Scope Notice: </span>
              <span>{generatedExplanation.uncertaintyAndLimitations}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
