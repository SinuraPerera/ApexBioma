import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  Plus,
  RotateCw,
  Shuffle,
  Trash2,
} from 'lucide-react';
import { useAcademy } from '../context/AcademyContext';
import { ACADEMY_SRS_CARDS, LEARNER_TRACKS } from '../data/academyData';
import { formatReviewStatusLabel, getCuratedSourceById } from '../data/knowledgeRepository';
import {
  classifyFlashcardMaturity,
  computeFlashcardDeckStats,
  formatIsoDate,
  getDueFlashcards,
  previewSrsIntervals,
  type SrsRating,
} from '../utils/academyLogic';
import { AcademySubNav } from '../components/academy/AcademySubNav';
import {
  Button,
  EmptyState,
  MetadataRow,
  SurfaceCard,
  TextInput,
} from '../components/ui/Primitives';

type DeckViewFilter = 'all' | 'due' | 'new' | 'learning' | 'mastered';

const DECK_VIEW_OPTIONS: Array<{ id: DeckViewFilter; label: string }> = [
  { id: 'all', label: 'All Cards' },
  { id: 'due', label: 'Due Today' },
  { id: 'new', label: 'New' },
  { id: 'learning', label: 'Learning' },
  { id: 'mastered', label: 'Mastered' },
];

export const AcademyFlashcardsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialSubject = searchParams.get('subject') ?? 'all';

  const {
    academy,
    rateSrsCard,
    addCustomFlashcard,
    removeCustomFlashcard,
    toggleBookmark,
    isBookmarked,
  } = useAcademy();

  const [subjectFilter, setSubjectFilter] = useState<string>(initialSubject);
  const [trackOnly, setTrackOnly] = useState<boolean>(false);
  const [deckFilter, setDeckFilter] = useState<DeckViewFilter>('all');
  const [shuffleSeed, setShuffleSeed] = useState<number>(0);
  const [index, setIndex] = useState<number>(0);
  const [flipped, setFlipped] = useState<boolean>(false);
  const [hintVisible, setHintVisible] = useState<boolean>(false);
  const [sessionReviewed, setSessionReviewed] = useState<number>(0);

  // Custom flashcard composer state
  const [composerOpen, setComposerOpen] = useState<boolean>(false);
  const [customFront, setCustomFront] = useState<string>('');
  const [customBack, setCustomBack] = useState<string>('');
  const [customSubject, setCustomSubject] = useState<string>('Human Anatomy');
  const [customHint, setCustomHint] = useState<string>('');
  const [composerError, setComposerError] = useState<string>('');

  const todayIso = formatIsoDate(new Date());
  const currentTrack =
    LEARNER_TRACKS.find((t) => t.id === academy.selectedTrack) ?? LEARNER_TRACKS[0];

  const allCards = useMemo(
    () => [...(academy.customFlashcards ?? []), ...ACADEMY_SRS_CARDS],
    [academy.customFlashcards]
  );

  const subjects = useMemo(
    () => Array.from(new Set(allCards.map((c) => c.subject))).sort(),
    [allCards]
  );

  const baseFiltered = useMemo(() => {
    return allCards.filter((c) => {
      if (subjectFilter !== 'all' && c.subject !== subjectFilter) return false;
      if (trackOnly && !c.tracks.includes(academy.selectedTrack)) return false;
      return true;
    });
  }, [allCards, subjectFilter, trackOnly, academy.selectedTrack]);

  const deckStats = useMemo(
    () => computeFlashcardDeckStats(baseFiltered, academy.srsMap, todayIso),
    [baseFiltered, academy.srsMap, todayIso]
  );

  const dueCards = useMemo(
    () => getDueFlashcards(baseFiltered, academy.srsMap, todayIso),
    [baseFiltered, academy.srsMap, todayIso]
  );

  const deck = useMemo(() => {
    let list = baseFiltered;
    if (deckFilter === 'due') {
      list = dueCards;
    } else if (deckFilter !== 'all') {
      list = baseFiltered.filter(
        (c) => classifyFlashcardMaturity(academy.srsMap[c.id]) === deckFilter
      );
    }
    if (shuffleSeed === 0) return list;
    return [...list].sort((a, b) => {
      const ha = ((a.id.charCodeAt(0) + shuffleSeed * 31) * 17) % 97;
      const hb = ((b.id.charCodeAt(0) + shuffleSeed * 31) * 17) % 97;
      return ha - hb;
    });
  }, [baseFiltered, dueCards, deckFilter, academy.srsMap, shuffleSeed]);

  const safeIndex = deck.length > 0 ? index % deck.length : 0;
  const card = deck[safeIndex];
  const cardState = card ? academy.srsMap[card.id] : undefined;
  const intervalPreview = card ? previewSrsIntervals(cardState, card.id) : null;
  const isCustomCard = Boolean(card?.id.startsWith('custom-srs-'));
  const maturity = classifyFlashcardMaturity(cardState);

  const handleRate = useCallback(
    (rating: SrsRating) => {
      if (!card) return;
      rateSrsCard(card.id, rating);
      setSessionReviewed((n) => n + 1);
      setFlipped(false);
      setHintVisible(false);
      if (deck.length > 1) {
        setIndex((prev) => (prev + 1) % deck.length);
      }
    },
    [card, rateSrsCard, deck.length]
  );

  // Keyboard shortcuts for active recall flow (Space to flip, 1-4 to rate, Left/Right to navigate)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (!card) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === '1') {
        handleRate('again');
      } else if (e.key === '2') {
        handleRate('hard');
      } else if (e.key === '3') {
        handleRate('good');
      } else if (e.key === '4') {
        handleRate('easy');
      } else if (e.key === 'ArrowRight') {
        setFlipped(false);
        setHintVisible(false);
        setIndex((prev) => (prev + 1) % deck.length);
      } else if (e.key === 'ArrowLeft') {
        setFlipped(false);
        setHintVisible(false);
        setIndex((prev) => (prev - 1 + deck.length) % deck.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [card, deck.length, handleRate]);

  const handleCreateCustomCard = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addCustomFlashcard({
      front: customFront,
      back: customBack,
      subject: customSubject,
      hint: customHint,
    });
    if (!res.ok) {
      setComposerError(res.error);
      return;
    }
    setComposerError('');
    setCustomFront('');
    setCustomBack('');
    setCustomHint('');
    setComposerOpen(false);
    setSubjectFilter('all');
    setDeckFilter('all');
    setIndex(0);
    setFlipped(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
      <header className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <MetadataRow
              items={[
                'SM-2 Spaced Repetition',
                `${deckStats.dueToday} Due Today`,
                `${deckStats.masteredCount} Mastered`,
                sessionReviewed > 0 ? `${sessionReviewed} Reviewed This Session` : `${allCards.length} Total Cards`,
              ]}
            />
            <h1 className="text-3xl font-bold text-[#003049ff] dark:text-white">
              Active Recall &amp; Spaced Repetition Deck
            </h1>
            <p className="text-base text-[#64748B] dark:text-[#9FB1C5]">
              Test recall before flipping, preview SM-2 scheduling intervals, build personal study cards, and navigate hands-free with keyboard shortcuts.
            </p>
          </div>

          <Button
            variant={composerOpen ? 'secondary' : 'primary'}
            size="sm"
            onClick={() => setComposerOpen((v) => !v)}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{composerOpen ? 'Close Card Creator' : 'New Custom Card'}</span>
          </Button>
        </div>
        <AcademySubNav />
      </header>

      {/* Deck Maturity & Retention Telemetry Strip */}
      <section
        aria-label="Flashcard deck statistics"
        className="grid grid-cols-2 sm:grid-cols-5 gap-3"
      >
        <div className="p-3.5 rounded-xl bg-white dark:bg-[#102135] border border-[#E3EAF0] dark:border-[#1F354D]">
          <div className="text-xs text-[#64748B] dark:text-[#9FB1C5]">Due Today</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#d62828ff] dark:text-[#f77f00ff] mt-0.5">
            {deckStats.dueToday}
          </div>
        </div>
        <div className="p-3.5 rounded-xl bg-white dark:bg-[#102135] border border-[#E3EAF0] dark:border-[#1F354D]">
          <div className="text-xs text-[#64748B] dark:text-[#9FB1C5]">New Cards</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#003049ff] dark:text-white mt-0.5">
            {deckStats.newCount}
          </div>
        </div>
        <div className="p-3.5 rounded-xl bg-white dark:bg-[#102135] border border-[#E3EAF0] dark:border-[#1F354D]">
          <div className="text-xs text-[#64748B] dark:text-[#9FB1C5]">Learning</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-amber-600 dark:text-amber-300 mt-0.5">
            {deckStats.learningCount}
          </div>
        </div>
        <div className="p-3.5 rounded-xl bg-white dark:bg-[#102135] border border-[#E3EAF0] dark:border-[#1F354D]">
          <div className="text-xs text-[#64748B] dark:text-[#9FB1C5]">Mastered</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#15803D] dark:text-[#6EE7B7] mt-0.5">
            {deckStats.masteredCount}
          </div>
        </div>
        <div className="col-span-2 sm:col-span-1 p-3.5 rounded-xl bg-white dark:bg-[#102135] border border-[#E3EAF0] dark:border-[#1F354D]">
          <div className="text-xs text-[#64748B] dark:text-[#9FB1C5]">Retention</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#003049ff] dark:text-white mt-0.5">
            {deckStats.retentionPercent}%
          </div>
        </div>
      </section>

      {/* Personal Custom Flashcard Creator */}
      {composerOpen && (
        <SurfaceCard className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-[#003049ff] dark:text-white">
              Create Personal Spaced Repetition Flashcard
            </h2>
            <span className="text-xs text-[#64748B] dark:text-[#9FB1C5]">
              Saved locally for {currentTrack.title}
            </span>
          </div>

          <form onSubmit={handleCreateCustomCard} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <TextInput
                  id="custom-fc-front"
                  label="Recall Prompt (Front)"
                  placeholder="e.g., Which cranial nerve mediates taste to the anterior two-thirds of the tongue?"
                  value={customFront}
                  onChange={(e) => setCustomFront(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="custom-fc-subject"
                  className="text-sm font-medium text-[#003049ff] dark:text-[#eae2b7ff]"
                >
                  Subject
                </label>
                <select
                  id="custom-fc-subject"
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value)}
                  className="w-full rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-white dark:bg-[#003049ff] px-3 py-2.5 text-sm text-[#003049ff] dark:text-[#eae2b7ff] min-h-[42px]"
                >
                  {subjects.map((subj) => (
                    <option key={subj} value={subj}>
                      {subj}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <TextInput
                  id="custom-fc-back"
                  label="Verified Answer (Back)"
                  placeholder="e.g., Chorda tympani branch of the Facial nerve (CN VII)"
                  value={customBack}
                  onChange={(e) => setCustomBack(e.target.value)}
                />
              </div>
              <TextInput
                id="custom-fc-hint"
                label="Memory Hint (Optional)"
                placeholder="e.g., CN VII branch"
                value={customHint}
                onChange={(e) => setCustomHint(e.target.value)}
              />
            </div>

            {composerError && (
              <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {composerError}
              </p>
            )}

            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setComposerOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add Card to SM-2 Deck</span>
              </Button>
            </div>
          </form>
        </SurfaceCard>
      )}

      {/* Deck Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border border-[#E3EAF0] dark:border-[#1F354D] bg-white dark:bg-[#102135]">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="fc-subject" className="text-xs font-semibold text-[#64748B] dark:text-[#9FB1C5]">
              Subject:
            </label>
            <select
              id="fc-subject"
              value={subjectFilter}
              onChange={(e) => {
                setSubjectFilter(e.target.value);
                setIndex(0);
                setFlipped(false);
                setHintVisible(false);
              }}
              className="rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#003049ff] px-3 py-1.5 text-sm text-[#003049ff] dark:text-[#eae2b7ff]"
            >
              <option value="all">All Subjects ({allCards.length})</option>
              {subjects.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-[#003049ff] dark:text-[#eae2b7ff] cursor-pointer">
            <input
              type="checkbox"
              checked={trackOnly}
              onChange={(e) => {
                setTrackOnly(e.target.checked);
                setIndex(0);
                setFlipped(false);
              }}
              className="accent-[#d62828ff] w-4 h-4"
            />
            <span>Track: {currentTrack.title}</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {DECK_VIEW_OPTIONS.map((opt) => {
            const active = deckFilter === opt.id;
            const count =
              opt.id === 'all'
                ? deckStats.total
                : opt.id === 'due'
                ? deckStats.dueToday
                : opt.id === 'new'
                ? deckStats.newCount
                : opt.id === 'learning'
                ? deckStats.learningCount
                : deckStats.masteredCount;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setDeckFilter(opt.id);
                  setIndex(0);
                  setFlipped(false);
                  setHintVisible(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors tabular-nums ${
                  active
                    ? 'bg-[#003049ff] text-white border-[#003049ff] dark:bg-[#d62828ff] dark:border-[#d62828ff]'
                    : 'bg-[#eae2b7ff] dark:bg-[#162B43] text-[#64748B] dark:text-[#9FB1C5] border-[#E3EAF0] dark:border-[#1F354D] hover:border-[#d62828ff]'
                }`}
              >
                {opt.label} ({count})
              </button>
            );
          })}

          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setShuffleSeed((s) => s + 1);
              setIndex(0);
              setFlipped(false);
              setHintVisible(false);
            }}
            aria-label="Shuffle current deck"
          >
            <Shuffle className="w-4 h-4" aria-hidden="true" />
            <span>Shuffle</span>
          </Button>
        </div>
      </div>

      {!card ? (
        <EmptyState
          title={
            deckFilter === 'due'
              ? 'All due flashcards reviewed'
              : 'No cards in this maturity filter'
          }
          description="You have cleared every card in this filter. Switch back to All Cards to preview upcoming decks or create a personal study card."
          action={
            <Button variant="secondary" size="sm" onClick={() => setDeckFilter('all')}>
              Browse All Cards ({deckStats.total})
            </Button>
          }
        />
      ) : (
        <>
          <SurfaceCard className="min-h-[320px] flex flex-col justify-between gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <MetadataRow
                items={[
                  card.subject,
                  `Card ${safeIndex + 1} of ${deck.length}`,
                  maturity === 'new'
                    ? 'New Card'
                    : `${maturity === 'mastered' ? 'Mastered' : 'Learning'} · Interval ${cardState?.intervalDays ?? 0}d · Ease ${cardState?.easeFactor ?? 2.5} · Next ${cardState?.dueDate ?? todayIso}`,
                ]}
              />

              <div className="flex items-center gap-2">
                {isCustomCard && (
                  <button
                    type="button"
                    onClick={() => {
                      removeCustomFlashcard(card.id);
                      setFlipped(false);
                      setIndex(0);
                    }}
                    aria-label="Delete custom flashcard"
                    className="p-1.5 rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] text-[#64748B] hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    toggleBookmark({
                      kind: 'flashcard',
                      targetId: card.id,
                      title: card.front.slice(0, 75),
                      subject: card.subject,
                    })
                  }
                  aria-label="Bookmark flashcard"
                  className={`p-1.5 rounded-lg border cursor-pointer ${
                    isBookmarked('flashcard', card.id)
                      ? 'border-[#d62828ff] bg-[#eae2b7ff] text-[#d62828ff] dark:bg-[#3A1515] dark:text-[#f77f00ff]'
                      : 'border-[#E3EAF0] dark:border-[#1F354D] text-[#64748B]'
                  }`}
                >
                  <Bookmark className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="w-full text-left py-4 space-y-3 cursor-pointer focus-visible:outline-2"
              >
                <div className="text-xs font-semibold uppercase tracking-wide text-[#d62828ff] dark:text-[#f77f00ff]">
                  {flipped ? 'Verified Answer' : 'Active Recall Prompt'}
                </div>
                <div className="text-xl font-semibold text-[#003049ff] dark:text-white leading-snug">
                  {flipped ? card.back : card.front}
                </div>
              </button>

              {!flipped && (
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B] dark:text-[#9FB1C5]">
                  {hintVisible ? (
                    <span>Hint: {card.hint}</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setHintVisible(true)}
                      className="inline-flex items-center gap-1.5 font-medium text-[#d62828ff] dark:text-[#f77f00ff] hover:underline cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Show Hint</span>
                    </button>
                  )}
                  <span>· Click card or press Space to reveal answer</span>
                </div>
              )}

              {flipped && (() => {
                const cardSource = getCuratedSourceById(card.sourceId);
                return (
                  <div className="text-xs text-[#64748B] dark:text-[#9FB1C5] flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span>Source: {card.sourceRef}</span>
                    <span>· {formatReviewStatusLabel(card.reviewStatus)}</span>
                    <span>· Reviewed {card.lastReviewedAt}</span>
                    {cardSource && !isCustomCard && (
                      <a
                        href={cardSource.url}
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
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E3EAF0] dark:border-[#1F354D]">
              <Button variant="secondary" size="sm" onClick={() => setFlipped((f) => !f)}>
                <RotateCw className="w-4 h-4" aria-hidden="true" />
                <span>{flipped ? 'Show Question' : 'Reveal Answer'}</span>
              </Button>

              {intervalPreview && (
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleRate('again')}
                    className="!border-rose-300 dark:!border-rose-800/70 !bg-rose-50/80 dark:!bg-rose-950/30 !text-rose-800 dark:!text-rose-200 hover:!bg-rose-100 dark:hover:!bg-rose-900/40"
                  >
                    <span>1 · Again</span>
                    <span className="font-mono text-xs tabular-nums opacity-80">({intervalPreview.again})</span>
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => handleRate('hard')}>
                    <span>2 · Hard</span>
                    <span className="font-mono text-xs tabular-nums opacity-75">({intervalPreview.hard})</span>
                  </Button>
                  <Button variant="primary" size="sm" onClick={() => handleRate('good')}>
                    <span>3 · Good</span>
                    <span className="font-mono text-xs tabular-nums opacity-90">({intervalPreview.good})</span>
                  </Button>
                  <Button variant="navy" size="sm" onClick={() => handleRate('easy')}>
                    <span>4 · Easy</span>
                    <span className="font-mono text-xs tabular-nums opacity-90">({intervalPreview.easy})</span>
                  </Button>
                </div>
              )}
            </div>
          </SurfaceCard>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setFlipped(false);
                setHintVisible(false);
                setIndex((prev) => (prev - 1 + deck.length) % deck.length);
              }}
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>Previous Card</span>
            </Button>
            <span className="text-xs text-[#64748B] dark:text-[#9FB1C5]">
              Shortcuts: Space flip · 1–4 rate recall · ← / → switch card
            </span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setFlipped(false);
                setHintVisible(false);
                setIndex((prev) => (prev + 1) % deck.length);
              }}
            >
              <span>Next Card</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          </div>
        </>
      )}
    </div>
  );
};
