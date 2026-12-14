import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Bookmark,
  BookOpen,
  Download,
  ExternalLink,
  Layers,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  Square,
  Trash2,
} from 'lucide-react';
import { useI18n, type LanguageCode } from '../i18n';
import { ANATOMICAL_STRUCTURES } from '../data/anatomyStructures';
import { BIOLOGY_TOPICS } from '../data/biologyData';
import {
  AI_NON_AUTHORITY_POLICY,
  CURATED_KNOWLEDGE_ENTRIES,
  CURATED_SOURCES,
  PRODUCT_SCOPE_BOUNDARY,
  formatReviewStatusLabel,
  type TutorModeId,
} from '../data/knowledgeRepository';
import {
  buildStudyNoteMarkdown,
  deleteStudyNote,
  getPedagogicalStyleDefinition,
  getTutorModeDefinition,
  loadStudyNotes,
  PEDAGOGICAL_STYLES,
  retrieveCuratedKnowledge,
  saveStudyNote,
  searchCuratedRepository,
  TUTOR_MODES,
  type JeevaMindApiResponse,
  type JeevaMindLevel,
  type PedagogicalStyleId,
  type StudyNoteRecord,
} from '../utils/knowledgeRetrieval';
import {
  AiServiceError,
  askJeevaMindStream,
  checkAiHealth,
  type AiTurn,
} from '../services/aiService';
import { JeevaMindResponseView } from '../components/ai/JeevaMindResponseView';
import {
  Button,
  EmptyState,
  ErrorState,
  InfoPanel,
  LoadingState,
  MetadataRow,
  SegmentedTabs,
  SurfaceCard,
} from '../components/ui/Primitives';

export const AiAssistantPage: React.FC = () => {
  const { t, language } = useI18n();
  const [searchParams] = useSearchParams();

  const [replyLanguage, setReplyLanguage] = useState<LanguageCode>(language);
  const [tutorMode, setTutorMode] = useState<TutorModeId>('human-anatomy');
  const [modeGroupFilter, setModeGroupFilter] = useState<string>('all');
  const [level, setLevel] = useState<JeevaMindLevel>('beginner');
  const [pedagogicalStyle, setPedagogicalStyle] = useState<PedagogicalStyleId>('balanced');
  const [selectedStructureId, setSelectedStructureId] = useState<string>('');
  const [selectedTopicSlug, setSelectedTopicSlug] = useState<string>('');
  const [prompt, setPrompt] = useState('');
  const [history, setHistory] = useState<AiTurn[]>([]);
  const [loading, setLoading] = useState(false);
  const [streamChars, setStreamChars] = useState(0);
  const [liveGrounded, setLiveGrounded] =
    useState<JeevaMindApiResponse['groundedKnowledge'] | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [errorGroundedPreview, setErrorGroundedPreview] =
    useState<JeevaMindApiResponse['groundedKnowledge'] | null>(null);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [workspaceTab, setWorkspaceTab] = useState<'tutor' | 'notes' | 'sources'>('tutor');
  const [studyNotes, setStudyNotes] = useState<StudyNoteRecord[]>(() => loadStudyNotes());
  const [savedResponseIndices, setSavedResponseIndices] = useState<Set<number>>(() => new Set());
  const [knowledgeQuery, setKnowledgeQuery] = useState('');
  const [knowledgeSourceFilter, setKnowledgeSourceFilter] = useState('all');

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setReplyLanguage(language);
  }, [language]);

  useEffect(() => {
    const qStructure = searchParams.get('structure');
    const qMode = searchParams.get('mode') as TutorModeId | null;
    const qTopic = searchParams.get('topic');
    const qLevel = searchParams.get('level') as JeevaMindLevel | null;
    const qLang = searchParams.get('lang') as LanguageCode | null;

    if (qStructure && ANATOMICAL_STRUCTURES.some((s) => s.id === qStructure)) {
      setSelectedStructureId(qStructure);
      setTutorMode('human-anatomy');
    }
    if (qTopic && BIOLOGY_TOPICS.some((item) => item.slug === qTopic)) {
      setSelectedTopicSlug(qTopic);
    }
    if (qMode && TUTOR_MODES.some((m) => m.id === qMode)) {
      setTutorMode(qMode);
    }
    if (qLevel === 'beginner' || qLevel === 'undergraduate' || qLevel === 'medical-student') {
      setLevel(qLevel);
    }
    if (qLang === 'en' || qLang === 'si' || qLang === 'ta') {
      setReplyLanguage(qLang);
    }
  }, [searchParams]);

  useEffect(() => {
    checkAiHealth().then((res) => setAiConfigured(res.aiConfigured));
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const activeModeDef = useMemo(() => getTutorModeDefinition(tutorMode), [tutorMode]);
  const activeStyleDef = useMemo(
    () => getPedagogicalStyleDefinition(pedagogicalStyle),
    [pedagogicalStyle]
  );

  const visibleTutorModes = useMemo(
    () =>
      modeGroupFilter === 'all'
        ? TUTOR_MODES
        : TUTOR_MODES.filter((m) => m.categoryGroup === modeGroupFilter),
    [modeGroupFilter]
  );

  const activeStructure = useMemo(
    () => ANATOMICAL_STRUCTURES.find((s) => s.id === selectedStructureId) ?? null,
    [selectedStructureId]
  );

  const activeTopic = useMemo(
    () => BIOLOGY_TOPICS.find((item) => item.slug === selectedTopicSlug) ?? null,
    [selectedTopicSlug]
  );

  const liveRetrievalPreview = useMemo(
    () =>
      retrieveCuratedKnowledge({
        query: prompt || activeTopic?.title || activeModeDef.labels.en,
        tutorMode,
        structureId: selectedStructureId || null,
        topicSlug: selectedTopicSlug || null,
        level,
      }),
    [prompt, activeTopic?.title, activeModeDef.labels.en, tutorMode, selectedStructureId, selectedTopicSlug, level]
  );

  const filteredCuratedEntries = useMemo(
    () =>
      searchCuratedRepository({
        query: knowledgeQuery,
        sourceId: knowledgeSourceFilter,
        mode: 'all',
      }),
    [knowledgeQuery, knowledgeSourceFilter]
  );

  const submitPrompt = async (textToSubmit: string) => {
    const trimmed = textToSubmit.trim();
    if (!trimmed || loading) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setWorkspaceTab('tutor');
    setErrorMsg(null);
    setErrorGroundedPreview(null);
    setLiveGrounded(null);
    setStreamChars(0);
    setLoading(true);
    const nextHistory: AiTurn[] = [...history, { role: 'user', text: trimmed }];
    setHistory(nextHistory);
    setPrompt('');

    try {
      const apiRes = await askJeevaMindStream(
        {
          prompt: trimmed,
          language: replyLanguage,
          tutorMode,
          level,
          structureId: selectedStructureId || null,
          topicSlug: selectedTopicSlug || null,
          pedagogicalStyle,
          history: history.map((h) => ({ role: h.role, text: h.text })),
        },
        {
          signal: controller.signal,
          onGrounded: (payload) => setLiveGrounded(payload.groundedKnowledge),
          onProgress: (p) => setStreamChars(p.chars),
        }
      );
      setHistory([
        ...nextHistory,
        {
          role: 'assistant',
          text: apiRes.generatedExplanation.directAnswer,
          response: apiRes,
        },
      ]);
      setLiveGrounded(null);
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setErrorMsg('Generation stopped by learner.');
      } else {
        if (err instanceof AiServiceError && err.groundedKnowledge) {
          setErrorGroundedPreview(err.groundedKnowledge);
        }
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Unable to reach JeevaMind server endpoint.'
        );
      }
      setLiveGrounded(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNotes = (idx: number, res: JeevaMindApiResponse) => {
    const newNote: StudyNoteRecord = {
      id: `note-${Date.now()}-${idx}`,
      createdAt: new Date().toISOString().slice(0, 10),
      title: activeStructure
        ? `${activeStructure.commonName} · ${activeModeDef.labels[replyLanguage]}`
        : activeTopic
        ? `${activeTopic.title} · ${activeModeDef.labels[replyLanguage]}`
        : `${activeModeDef.labels[replyLanguage]} Study Note`,
      tutorMode: res.tutorMode,
      level: res.level,
      language: res.language,
      structureId: activeStructure?.id,
      notes: res.generatedExplanation.structuredLearningNotes,
      sources: res.groundedKnowledge.verifiedSources.map((s) => ({
        title: s.title,
        publisher: s.publisher,
        url: s.url,
      })),
    };
    setStudyNotes(saveStudyNote(newNote));
    setSavedResponseIndices((prev) => {
      const next = new Set(prev);
      next.add(idx);
      return next;
    });
  };

  const downloadMarkdown = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2 max-w-3xl">
          <MetadataRow
            items={[
              'JeevaMind',
              `${TUTOR_MODES.length} Subject Tutors`,
              `${CURATED_KNOWLEDGE_ENTRIES.length} Curated Entries`,
              `${CURATED_SOURCES.length} Reviewed Sources`,
              'Server-Side Gemini Streaming',
            ]}
          />
          <h1 className="text-3xl font-bold text-[#003049ff] dark:text-white">
            {t.ai.title}
          </h1>
          <p className="text-sm sm:text-base text-[#64748B] dark:text-[#9FB1C5]">
            {t.ai.subtitle}
          </p>
        </div>

        <SegmentedTabs
          ariaLabel="JeevaMind workspace section"
          activeId={workspaceTab}
          onChange={(id) => setWorkspaceTab(id as 'tutor' | 'notes' | 'sources')}
          className="shrink-0"
          tabs={[
            { id: 'tutor', label: 'Tutor Studio' },
            { id: 'notes', label: `Study Notes (${studyNotes.length})` },
            { id: 'sources', label: `Knowledge & Sources (${CURATED_KNOWLEDGE_ENTRIES.length})` },
          ]}
        />
      </header>

      <InfoPanel title="Clinical Boundary, WHO AI Governance & Educational Scope" tone="warning">
        <div className="flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold">{PRODUCT_SCOPE_BOUNDARY}</p>
            <p>{t.ai.disclaimer}</p>
            <p className="text-xs opacity-90">{AI_NON_AUTHORITY_POLICY}</p>
          </div>
        </div>
      </InfoPanel>

      {aiConfigured === false && (
        <InfoPanel title="Server Gemini Configuration Notice" tone="neutral">
          The server reported that <code>GEMINI_API_KEY</code> is not configured in this runtime environment. Curated repository retrieval still runs on every query, while live Gemini explanations require <code>GEMINI_API_KEY</code> in Settings &gt; Secrets.
        </InfoPanel>
      )}

      {/* Main 2-Column Studio Layout */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* LEFT RAIL: All 17 Specialized AI Tutor Modes */}
        <aside
          aria-label="Specialized AI learning modes"
          className="w-full lg:w-76 shrink-0 bg-white dark:bg-[#102135] border border-[#E3EAF0] dark:border-[#1F354D] rounded-xl p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold text-[#003049ff] dark:text-white flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#d62828ff]" aria-hidden="true" />
              <span>Biology &amp; Anatomy Tutors ({TUTOR_MODES.length})</span>
            </h2>
          </div>

          <label htmlFor="tutor-domain-filter" className="sr-only">
            Filter tutor discipline group
          </label>
          <select
            id="tutor-domain-filter"
            value={modeGroupFilter}
            onChange={(e) => setModeGroupFilter(e.target.value)}
            className="w-full rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#003049ff] px-2.5 py-1.5 text-xs text-[#003049ff] dark:text-[#eae2b7ff]"
          >
            <option value="all">All Subject Tutors ({TUTOR_MODES.length})</option>
            <option value="Human & Medical Sciences">Human &amp; Medical Sciences</option>
            <option value="Cellular & Molecular">Cellular &amp; Molecular</option>
            <option value="Organismal & Environmental">Organismal &amp; Ecology</option>
            <option value="Cross-System">Cross-System Biology</option>
          </select>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5 max-h-[540px] overflow-y-auto pr-0.5">
            {visibleTutorModes.map((m) => {
              const active = tutorMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setTutorMode(m.id);
                    setWorkspaceTab('tutor');
                  }}
                  aria-pressed={active}
                  className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#003049ff] dark:bg-[#d62828ff] text-white border-[#003049ff] dark:border-[#d62828ff]'
                      : 'bg-[#eae2b7ff] dark:bg-[#003049ff] text-[#003049ff] dark:text-[#eae2b7ff] border-[#E3EAF0] dark:border-[#1F354D] hover:border-[#d62828ff]'
                  }`}
                >
                  <div className="font-semibold truncate">{m.labels[replyLanguage]}</div>
                  <div
                    className={`text-[11px] truncate mt-0.5 ${
                      active ? 'text-white/80' : 'text-[#64748B] dark:text-[#9FB1C5]'
                    }`}
                  >
                    {m.shortDesc}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* RIGHT WORKSPACE */}
        <div className="flex-1 min-w-0 w-full space-y-5">
          {workspaceTab === 'tutor' && (
            <>
              {/* Configuration Controls Card */}
              <SurfaceCard className="p-4 sm:p-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-[#64748B] dark:text-[#9FB1C5]">
                      Academic Explanation Depth
                    </div>
                    <SegmentedTabs
                      ariaLabel="Academic explanation level"
                      activeId={level}
                      onChange={(id) => setLevel(id as JeevaMindLevel)}
                      className="w-full grid grid-cols-3"
                      tabs={[
                        { id: 'beginner', label: 'Beginner' },
                        { id: 'undergraduate', label: 'Undergrad' },
                        { id: 'medical-student', label: 'Medical' },
                      ]}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-[#64748B] dark:text-[#9FB1C5]">
                      Response Language
                    </div>
                    <SegmentedTabs
                      ariaLabel="Response language"
                      activeId={replyLanguage}
                      onChange={(id) => setReplyLanguage(id as LanguageCode)}
                      className="w-full grid grid-cols-3"
                      tabs={[
                        { id: 'en', label: 'English' },
                        { id: 'si', label: 'සිංහල' },
                        { id: 'ta', label: 'தமிழ்' },
                      ]}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="jeevamind-style-select"
                      className="block text-xs font-semibold text-[#64748B] dark:text-[#9FB1C5]"
                    >
                      Tutor Teaching Style
                    </label>
                    <select
                      id="jeevamind-style-select"
                      value={pedagogicalStyle}
                      onChange={(e) => setPedagogicalStyle(e.target.value as PedagogicalStyleId)}
                      className="w-full rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#003049ff] px-3 py-2 text-xs sm:text-sm text-[#003049ff] dark:text-[#eae2b7ff]"
                    >
                      {PEDAGOGICAL_STYLES.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.labels[replyLanguage]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="jeevamind-structure-select"
                      className="block text-xs font-semibold text-[#64748B] dark:text-[#9FB1C5]"
                    >
                      Anatomical Structure Context (Optional)
                    </label>
                    <select
                      id="jeevamind-structure-select"
                      value={selectedStructureId}
                      onChange={(e) => setSelectedStructureId(e.target.value)}
                      className="w-full rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#003049ff] px-3 py-2 text-xs sm:text-sm text-[#003049ff] dark:text-[#eae2b7ff]"
                    >
                      <option value="">None (General Mode Query)</option>
                      {ANATOMICAL_STRUCTURES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.commonName} · {s.fmaId}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="jeevamind-topic-select"
                      className="block text-xs font-semibold text-[#64748B] dark:text-[#9FB1C5]"
                    >
                      Biology Lesson Context (Optional)
                    </label>
                    <select
                      id="jeevamind-topic-select"
                      value={selectedTopicSlug}
                      onChange={(e) => setSelectedTopicSlug(e.target.value)}
                      className="w-full rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#003049ff] px-3 py-2 text-xs sm:text-sm text-[#003049ff] dark:text-[#eae2b7ff]"
                    >
                      <option value="">None (Automatic Mode Grounding)</option>
                      {BIOLOGY_TOPICS.map((item) => (
                        <option key={item.slug} value={item.slug}>
                          {item.title} ({item.categoryGroup})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {(activeStructure || activeTopic) && (
                  <div className="rounded-lg bg-[#eae2b7ff] dark:bg-[#3A1515] border border-[#BBE5E0] dark:border-[#5C1A1A] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="space-y-0.5">
                      {activeStructure && (
                        <div>
                          <span className="font-semibold text-[#d62828ff] dark:text-[#f77f00ff]">
                            3D Structure Attached:{' '}
                          </span>
                          <span className="text-[#003049ff] dark:text-white font-medium">
                            {activeStructure.commonName} ({activeStructure.latinName}) · {activeStructure.fmaId}
                          </span>
                        </div>
                      )}
                      {activeTopic && (
                        <div>
                          <span className="font-semibold text-[#d62828ff] dark:text-[#f77f00ff]">
                            JeevaBio Lesson Attached:{' '}
                          </span>
                          <span className="text-[#003049ff] dark:text-white font-medium">
                            {activeTopic.title}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {activeStructure && (
                        <Link
                          to={`/anatomy/explorer?structure=${activeStructure.id}`}
                          className="font-medium text-[#d62828ff] dark:text-[#f77f00ff] hover:underline"
                        >
                          Inspect in 3D Atlas
                        </Link>
                      )}
                      {activeTopic && (
                        <Link
                          to={`/biology/${activeTopic.slug}`}
                          className="font-medium text-[#d62828ff] dark:text-[#f77f00ff] hover:underline"
                        >
                          Open Lesson
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedStructureId('');
                          setSelectedTopicSlug('');
                        }}
                        className="text-[#64748B] dark:text-[#9FB1C5] hover:underline cursor-pointer"
                      >
                        Clear Context
                      </button>
                    </div>
                  </div>
                )}
              </SurfaceCard>

              {/* Conversation & Prompt Area */}
              <SurfaceCard className="p-4 sm:p-6 space-y-5">
                {history.length === 0 ? (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="text-base font-semibold text-[#003049ff] dark:text-white">
                          {activeModeDef.labels[replyLanguage]} · {activeStyleDef.labels[replyLanguage]}
                        </h2>
                        <p className="text-xs text-[#475569] dark:text-[#9FB1C5] mt-0.5">
                          {activeModeDef.shortDesc}
                        </p>
                      </div>
                      <Link
                        to={activeModeDef.relatedModulePath}
                        className="inline-flex items-center min-h-[24px] text-xs font-medium text-[#d62828ff] dark:text-[#f77f00ff] hover:underline"
                      >
                        Open Related Module →
                      </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {(activeStructure
                        ? [
                            `Explain the anatomical relations, blood supply, and functions of ${activeStructure.commonName}.`,
                            `Give me a step-by-step histology and embryology breakdown of ${activeStructure.commonName} with a knowledge check.`,
                          ]
                        : activeModeDef.starterPrompts[replyLanguage]
                      ).map((sample) => (
                        <button
                          key={sample}
                          type="button"
                          onClick={() => submitPrompt(sample)}
                          className="text-left p-3.5 rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#162B43] hover:border-[#d62828ff] text-xs sm:text-sm leading-relaxed text-[#003049ff] dark:text-[#eae2b7ff] cursor-pointer transition-colors"
                        >
                          {sample}
                        </button>
                      ))}
                    </div>

                    {liveRetrievalPreview.chunks.length > 0 && (
                      <div className="rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#003049ff] p-3.5 space-y-1.5 text-xs">
                        <div className="font-semibold text-[#003049ff] dark:text-white flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-[#d62828ff]" aria-hidden="true" />
                          <span>
                            Ready Curated Grounding ({liveRetrievalPreview.chunks.length} matched{' '}
                            {liveRetrievalPreview.chunks.length === 1 ? 'record' : 'records'})
                          </span>
                        </div>
                        <ul className="space-y-1 text-[#64748B] dark:text-[#9FB1C5]">
                          {liveRetrievalPreview.chunks.slice(0, 2).map((ch) => (
                            <li key={ch.entryId}>
                              · <span className="font-medium text-[#003049ff] dark:text-[#eae2b7ff]">{ch.title}</span> — {ch.source.title} ({ch.sectionReference})
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-5">
                    {history.map((turn, idx) =>
                      turn.role === 'user' ? (
                        <div
                          key={idx}
                          className="rounded-xl p-4 bg-[#003049ff] text-white ml-4 sm:ml-10"
                        >
                          <div className="text-[11px] font-semibold text-[#f77f00ff] mb-1">
                            Learner Question
                          </div>
                          <div className="text-sm sm:text-base leading-relaxed">{turn.text}</div>
                        </div>
                      ) : turn.response ? (
                        <JeevaMindResponseView
                          key={idx}
                          response={turn.response}
                          onAskFollowUp={submitPrompt}
                          onSaveStudyNotes={(res) => handleSaveNotes(idx, res)}
                          isNoteSaved={savedResponseIndices.has(idx)}
                        />
                      ) : null
                    )}
                  </div>
                )}

                {loading && (
                  <div className="space-y-3">
                    {liveGrounded && liveGrounded.chunks.length > 0 && (
                      <div className="rounded-xl border border-[#BBE5E0] dark:border-[#5C1A1A] bg-[#eae2b7ff] dark:bg-[#3A1515] p-4 space-y-2 text-xs">
                        <div className="font-semibold text-[#d62828ff] dark:text-[#f77f00ff] flex items-center gap-1.5">
                          <BookOpen className="w-4 h-4" aria-hidden="true" />
                          <span>
                            Curated Grounding Retrieved ({liveGrounded.chunks.length} verified records)
                          </span>
                        </div>
                        {liveGrounded.chunks.map((chunk) => (
                          <div key={chunk.entryId} className="text-[#003049ff] dark:text-[#eae2b7ff]">
                            <span className="font-semibold">{chunk.title}:</span> {chunk.reviewedSummary}
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-3">
                      <LoadingState
                        message={
                          streamChars > 0
                            ? `Streaming structured Gemini explanation (${streamChars} chars received)...`
                            : 'Retrieving curated sources and opening Gemini stream...'
                        }
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => abortRef.current?.abort()}
                      >
                        <Square className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Stop</span>
                      </Button>
                    </div>
                  </div>
                )}

                {errorMsg && (
                  <div className="space-y-3">
                    <ErrorState
                      title="AI Request Error"
                      message={errorMsg}
                      onRetry={() => setErrorMsg(null)}
                      retryLabel="Dismiss"
                    />
                    {errorGroundedPreview && errorGroundedPreview.chunks.length > 0 && (
                      <div className="rounded-xl border border-[#BBE5E0] dark:border-[#5C1A1A] bg-[#eae2b7ff] dark:bg-[#3A1515] p-4 space-y-2.5 text-xs">
                        <div className="font-semibold text-[#d62828ff] dark:text-[#f77f00ff]">
                          Curated Repository Grounding (Verified Educational Records)
                        </div>
                        {errorGroundedPreview.chunks.map((chunk) => (
                          <div key={chunk.entryId} className="space-y-1">
                            <div className="font-semibold text-[#003049ff] dark:text-white">
                              {chunk.title}
                            </div>
                            <p className="text-[#003049ff] dark:text-[#eae2b7ff]">
                              {chunk.reviewedSummary}
                            </p>
                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B] dark:text-[#9FB1C5]">
                              <span>
                                Source: {chunk.source.title} · {chunk.sectionReference} (
                                {chunk.source.publicationDate})
                              </span>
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
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Input Form */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitPrompt(prompt);
                  }}
                  className="space-y-3 pt-3 border-t border-[#E3EAF0] dark:border-[#1F354D]"
                >
                  <label htmlFor="jeevamind-prompt" className="sr-only">
                    {t.ai.inputPlaceholder}
                  </label>
                  <textarea
                    id="jeevamind-prompt"
                    aria-label={t.ai.inputPlaceholder}
                    rows={3}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={t.ai.inputPlaceholder}
                    className="w-full rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-white dark:bg-[#003049ff] p-3.5 text-sm text-[#003049ff] dark:text-[#eae2b7ff]"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        abortRef.current?.abort();
                        setHistory([]);
                        setErrorMsg(null);
                        setErrorGroundedPreview(null);
                        setLiveGrounded(null);
                      }}
                      disabled={history.length === 0 && !errorMsg}
                    >
                      <RefreshCw className="w-4 h-4" aria-hidden="true" />
                      <span>{t.ai.clearChat}</span>
                    </Button>

                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      disabled={loading || !prompt.trim()}
                    >
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>{t.ai.sendButton}</span>
                    </Button>
                  </div>
                </form>
              </SurfaceCard>
            </>
          )}

          {workspaceTab === 'notes' && (
            <SurfaceCard className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-[#003049ff] dark:text-white flex items-center gap-2">
                    <Bookmark className="w-5 h-5 text-[#d62828ff]" aria-hidden="true" />
                    <span>Saved Structured Learning Notes</span>
                  </h2>
                  <p className="text-xs text-[#64748B] dark:text-[#9FB1C5]">
                    Stored locally in your browser alongside verified reference links. Export any sheet as Markdown for offline revision.
                  </p>
                </div>
              </div>

              {studyNotes.length === 0 ? (
                <EmptyState
                  title="No saved study notes yet"
                  description="Ask JeevaMind a question and click Save Learning Notes on any structured answer to build your personal revision sheet."
                  action={
                    <Button variant="primary" size="sm" onClick={() => setWorkspaceTab('tutor')}>
                      Return to AI Tutor
                    </Button>
                  }
                />
              ) : (
                <div className="space-y-3">
                  {studyNotes.map((note) => (
                    <div
                      key={note.id}
                      className="rounded-xl border border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#003049ff] p-4 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <MetadataRow
                            items={[
                              note.createdAt,
                              note.level === 'beginner'
                                ? 'Beginner'
                                : note.level === 'undergraduate'
                                ? 'Undergraduate'
                                : 'Medical Student',
                              note.language.toUpperCase(),
                            ]}
                          />
                          <h3 className="text-sm sm:text-base font-semibold text-[#003049ff] dark:text-white mt-0.5">
                            {note.title}
                          </h3>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              downloadMarkdown(
                                `jeevalink-note-${note.id}.md`,
                                buildStudyNoteMarkdown(note)
                              )
                            }
                            aria-label={`Export study note ${note.title} as Markdown`}
                            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#d62828ff] cursor-pointer"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setStudyNotes(deleteStudyNote(note.id))}
                            aria-label={`Delete study note ${note.title}`}
                            className="p-1.5 rounded-lg text-[#64748B] hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <ul className="space-y-1 text-xs sm:text-sm text-[#003049ff] dark:text-[#eae2b7ff]">
                        {note.notes.map((line, i) => (
                          <li key={i}>· {line}</li>
                        ))}
                      </ul>
                      {note.sources.length > 0 && (
                        <div className="pt-2 border-t border-[#E3EAF0] dark:border-[#1F354D] text-[11px] text-[#64748B] dark:text-[#9FB1C5]">
                          Sources: {note.sources.map((s) => `${s.title} (${s.publisher})`).join('; ')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </SurfaceCard>
          )}

          {workspaceTab === 'sources' && (
            <div className="space-y-5">
              {/* Interactive Curated Knowledge Repository Explorer */}
              <SurfaceCard className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-[#003049ff] dark:text-white">
                      Curated Knowledge Base Explorer ({CURATED_KNOWLEDGE_ENTRIES.length} Reviewed Entries)
                    </h2>
                    <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#9FB1C5] mt-1">
                      Search verified textbook summaries, scientific terminology, and key facts before prompting Gemini.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="md:col-span-2 relative">
                    <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                    <label htmlFor="knowledge-explorer-search" className="sr-only">
                      Search curated knowledge entries
                    </label>
                    <input
                      id="knowledge-explorer-search"
                      type="text"
                      value={knowledgeQuery}
                      onChange={(e) => setKnowledgeQuery(e.target.value)}
                      placeholder="Search heart, Bohr effect, spliceosome, ADME, RuBisCO, Hardy-Weinberg..."
                      className="w-full rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#003049ff] pl-9 pr-3 py-2 text-xs sm:text-sm text-[#003049ff] dark:text-[#eae2b7ff]"
                    />
                  </div>
                  <div>
                    <label htmlFor="knowledge-source-filter" className="sr-only">
                      Filter by verified source
                    </label>
                    <select
                      id="knowledge-source-filter"
                      value={knowledgeSourceFilter}
                      onChange={(e) => setKnowledgeSourceFilter(e.target.value)}
                      className="w-full rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#003049ff] px-3 py-2 text-xs sm:text-sm text-[#003049ff] dark:text-[#eae2b7ff]"
                    >
                      <option value="all">All Verified Sources ({CURATED_SOURCES.length})</option>
                      {CURATED_SOURCES.map((src) => (
                        <option key={src.id} value={src.id}>
                          {src.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {filteredCuratedEntries.length === 0 ? (
                  <EmptyState
                    title="No curated repository entries matched"
                    description="Clear your filter or query to browse all verified curriculum chunks."
                    action={
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setKnowledgeQuery('');
                          setKnowledgeSourceFilter('all');
                        }}
                      >
                        Reset Filters
                      </Button>
                    }
                  />
                ) : (
                  <div className="space-y-3">
                    {filteredCuratedEntries.map((entry) => (
                      <div
                        key={entry.id}
                        className="rounded-xl border border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#003049ff] p-4 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <MetadataRow
                              items={[
                                entry.source.title,
                                entry.sectionReference,
                                formatReviewStatusLabel(entry.reviewStatus),
                              ]}
                            />
                            <h3 className="text-sm sm:text-base font-semibold text-[#003049ff] dark:text-white mt-0.5">
                              {entry.title}
                            </h3>
                          </div>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setTutorMode(entry.modes[0] ?? 'general-biology');
                              if (entry.relatedStructureIds?.[0]) {
                                setSelectedStructureId(entry.relatedStructureIds[0]);
                              }
                              setPrompt(`Explain ${entry.title} and test my understanding.`);
                              setWorkspaceTab('tutor');
                            }}
                          >
                            Study with Tutor
                          </Button>
                        </div>

                        <p className="text-xs sm:text-sm text-[#003049ff] dark:text-[#eae2b7ff] leading-relaxed">
                          {entry.reviewedSummary}
                        </p>

                        <ul className="space-y-1 text-xs text-[#475569] dark:text-[#B5C5D6]">
                          {entry.verifiedKeyFacts.map((fact) => (
                            <li key={fact}>· {fact}</li>
                          ))}
                        </ul>

                        <div className="pt-2 border-t border-[#E3EAF0] dark:border-[#1F354D] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B] dark:text-[#9FB1C5]">
                          <span>
                            {entry.source.publisher} · Last reviewed {entry.lastReviewedAt}
                          </span>
                          <a
                            href={entry.source.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-[#d62828ff] dark:text-[#f77f00ff] hover:underline"
                          >
                            <span>Verify Source</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </SurfaceCard>

              {/* Curated Reference Directory Table */}
              <SurfaceCard className="space-y-4">
                <div>
                  <h2 className="text-lg font-bold text-[#003049ff] dark:text-white">
                    Curated Educational Sources Directory ({CURATED_SOURCES.length})
                  </h2>
                  <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#9FB1C5] mt-1">
                    JeevaMind grounds explanations against these reviewed open-educational textbooks and ontological references, and explicitly flags queries that fall outside this repository.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-[#E3EAF0] dark:border-[#1F354D] text-[#64748B] dark:text-[#9FB1C5]">
                        <th className="py-2.5 pr-4 font-semibold">Title &amp; Scope</th>
                        <th className="py-2.5 pr-4 font-semibold">Publisher</th>
                        <th className="py-2.5 pr-4 font-semibold">Published</th>
                        <th className="py-2.5 pr-4 font-semibold">Review Status</th>
                        <th className="py-2.5 font-semibold">URL</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E3EAF0] dark:divide-[#1F354D]">
                      {CURATED_SOURCES.map((src) => (
                        <tr key={src.id}>
                          <td className="py-3 pr-4">
                            <div className="font-semibold text-[#003049ff] dark:text-white">
                              {src.title}
                            </div>
                            <div className="text-xs text-[#64748B] dark:text-[#9FB1C5]">
                              {src.editionOrSection}
                            </div>
                          </td>
                          <td className="py-3 pr-4 text-[#003049ff] dark:text-[#eae2b7ff]">
                            {src.publisher}
                          </td>
                          <td className="py-3 pr-4 font-mono tabular-nums text-xs text-[#64748B] dark:text-[#9FB1C5]">
                            {src.publicationDate}
                          </td>
                          <td className="py-3 pr-4 text-xs text-[#d62828ff] dark:text-[#f77f00ff] font-medium">
                            <div>{formatReviewStatusLabel(src.reviewStatus)}</div>
                            <div className="text-[11px] text-[#64748B] dark:text-[#9FB1C5]">
                              Checked {src.lastChecked}
                            </div>
                          </td>
                          <td className="py-3">
                            <a
                              href={src.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#d62828ff] hover:underline"
                            >
                              <span>Open</span>
                              <ExternalLink className="w-3 h-3" aria-hidden="true" />
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </SurfaceCard>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
