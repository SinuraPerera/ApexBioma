import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookmarkPlus,
  Check,
  ClipboardCopy,
  ClipboardList,
  Maximize,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n';
import { usePreferences } from '../context/PreferencesContext';
import {
  BODY_MAP_ONSET_OPTIONS,
  BODY_MAP_REGIONS,
  SYMPTOM_DESCRIPTORS,
} from '../data/aacData';
import {
  advanceScanIndex,
  buildBodyMapPhrase,
  createBodyMapLogEntry,
  createCustomTile,
  formatBodyMapLogSummary,
  getPainSeverityBand,
  savePendingAacTile,
  type BodyMapOnsetId,
} from '../utils/aacLogic';
import { playGentleCue, speakText, stopSpeaking } from '../services/speechService';
import {
  Button,
  InfoPanel,
  MetadataRow,
  SegmentedTabs,
  SurfaceCard,
} from '../components/ui/Primitives';

export const BodyMapPage: React.FC = () => {
  const { t, language } = useI18n();
  const navigate = useNavigate();
  const {
    prefs,
    addCustomAacTile,
    addBodyMapLog,
    removeBodyMapLog,
    clearBodyMapLogs,
    recordRecentAacPhrase,
  } = usePreferences();

  const [view, setView] = useState<'front' | 'back'>('front');
  const [multiRegionMode, setMultiRegionMode] = useState(false);
  const [selectedRegionIds, setSelectedRegionIds] = useState<string[]>(['thorax']);
  const [intensity, setIntensity] = useState<number>(5);
  const [symptomId, setSymptomId] = useState<string>('sharp');
  const [onsetId, setOnsetId] = useState<BodyMapOnsetId>('hours');
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [largeDisplayOpen, setLargeDisplayOpen] = useState(false);
  const [scanIndex, setScanIndex] = useState(0);
  const largeDisplayCloseRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (largeDisplayOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      const timer = window.setTimeout(() => largeDisplayCloseRef.current?.focus(), 0);
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          setLargeDisplayOpen(false);
        }
      };
      window.addEventListener('keydown', onKey);
      return () => {
        window.clearTimeout(timer);
        window.removeEventListener('keydown', onKey);
        previousFocusRef.current?.focus?.();
      };
    }
  }, [largeDisplayOpen]);

  const selectedRegions = useMemo(
    () =>
      selectedRegionIds
        .map((id) => BODY_MAP_REGIONS.find((r) => r.id === id))
        .filter((r): r is NonNullable<typeof r> => Boolean(r)),
    [selectedRegionIds]
  );

  const activeRegions = selectedRegions.length > 0 ? selectedRegions : [BODY_MAP_REGIONS[0]];

  const selectedSymptom = useMemo(
    () => SYMPTOM_DESCRIPTORS.find((s) => s.id === symptomId) ?? SYMPTOM_DESCRIPTORS[0],
    [symptomId]
  );

  const selectedOnset = useMemo(
    () => BODY_MAP_ONSET_OPTIONS.find((o) => o.id === onsetId) ?? BODY_MAP_ONSET_OPTIONS[0],
    [onsetId]
  );

  const painBand = useMemo(() => getPainSeverityBand(intensity), [intensity]);

  const constructedPhrase = useMemo(
    () =>
      buildBodyMapPhrase({
        regionNames: activeRegions.map((r) => r.labels),
        intensity,
        symptom: selectedSymptom.labels,
        onset: selectedOnset.labels,
        language,
      }),
    [activeRegions, intensity, selectedSymptom, selectedOnset, language]
  );

  const toggleRegionSelection = useCallback(
    (id: string) => {
      if (!multiRegionMode) {
        setSelectedRegionIds([id]);
        return;
      }
      setSelectedRegionIds((prev) => {
        if (prev.includes(id)) {
          return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
        }
        if (prev.length >= 3) {
          return [...prev.slice(1), id];
        }
        return [...prev, id];
      });
    },
    [multiRegionMode]
  );

  const handleSpeak = (overrideRate?: number) => {
    recordRecentAacPhrase(constructedPhrase);
    const res = speakText(constructedPhrase, language, {
      rate: overrideRate ?? prefs.speechRate,
      pitch: prefs.speechPitch,
      voiceURI: prefs.preferredVoices[language],
    });
    if (res.usedFallbackNotice && res.reason) {
      setSpeechNotice(res.reason);
    } else {
      setSpeechNotice(null);
    }
  };

  const buildTrilingualBodyTile = () => {
    const enPhrase = buildBodyMapPhrase({
      regionNames: activeRegions.map((r) => r.labels),
      intensity,
      symptom: selectedSymptom.labels,
      onset: selectedOnset.labels,
      language: 'en',
    });
    const siPhrase = buildBodyMapPhrase({
      regionNames: activeRegions.map((r) => r.labels),
      intensity,
      symptom: selectedSymptom.labels,
      onset: selectedOnset.labels,
      language: 'si',
    });
    const taPhrase = buildBodyMapPhrase({
      regionNames: activeRegions.map((r) => r.labels),
      intensity,
      symptom: selectedSymptom.labels,
      onset: selectedOnset.labels,
      language: 'ta',
    });
    const shortRegion = activeRegions.map((r) => r.labels.en).join(' + ').slice(0, 32);
    return {
      enPhrase,
      siPhrase,
      taPhrase,
      shortRegion,
    };
  };

  const handleSaveAsPhrase = () => {
    const { enPhrase, siPhrase, taPhrase } = buildTrilingualBodyTile();
    const created = createCustomTile({
      phrase: enPhrase.slice(0, 78),
      phraseSi: siPhrase.slice(0, 78),
      phraseTa: taPhrase.slice(0, 78),
      boardId: prefs.customAacBoards[0]?.id ?? 'board-personal',
      categoryName: prefs.customAacBoards[0]?.name ?? 'Personal',
      iconKey: 'pain',
      speakable: true,
      language,
    });
    if (created.ok) {
      addCustomAacTile(created.tile);
      setSpeechNotice('Saved this body pain statement to your Custom Boards.');
    }
  };

  const handleSendToAacBoard = () => {
    const { enPhrase, siPhrase, taPhrase, shortRegion } = buildTrilingualBodyTile();
    savePendingAacTile({
      id: `bodymap-${Date.now()}`,
      categoryId: 'pain',
      iconKey: 'pain',
      speakable: true,
      labels: {
        en: `${shortRegion} (${intensity}/10)`,
        si: `${activeRegions.map((r) => r.labels.si).join(' + ').slice(0, 32)} (${intensity}/10)`,
        ta: `${activeRegions.map((r) => r.labels.ta).join(' + ').slice(0, 32)} (${intensity}/10)`,
      },
      spokenPhrase: {
        en: enPhrase,
        si: siPhrase,
        ta: taPhrase,
      },
    });
    navigate('/communication/board');
  };

  const handleSaveToVisitLog = () => {
    const entry = createBodyMapLogEntry({
      regionIds: activeRegions.map((r) => r.id),
      regionLabel: activeRegions.map((r) => r.labels[language] || r.labels.en).join(', '),
      intensity,
      symptomId: selectedSymptom.id,
      symptomLabel: selectedSymptom.labels[language] || selectedSymptom.labels.en,
      onsetId,
      onsetLabel: selectedOnset.labels[language] || selectedOnset.labels.en,
      phrase: constructedPhrase,
    });
    addBodyMapLog(entry);
    setSpeechNotice('Saved check-in to your local Visit Communication Log (stored offline).');
  };

  const handleCopyLogSummary = async () => {
    const summary = formatBodyMapLogSummary(prefs.bodyMapLogs);
    if (!summary) return;
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 2200);
    } catch {
      setSpeechNotice('Clipboard access was unavailable on this browser.');
    }
  };

  const visibleRegions = BODY_MAP_REGIONS.filter(
    (r) => r.view === 'both' || r.view === view
  );

  // Switch scanning integration for motor access on Body Map
  useEffect(() => {
    setScanIndex(0);
  }, [view, visibleRegions.length]);

  useEffect(() => {
    if (!prefs.switchScanningEnabled || prefs.switchScanMode !== 'auto' || largeDisplayOpen) {
      return;
    }
    const timer = window.setInterval(() => {
      setScanIndex((prev) => advanceScanIndex(prev, visibleRegions.length));
    }, prefs.switchScanIntervalMs);
    return () => window.clearInterval(timer);
  }, [prefs.switchScanningEnabled, prefs.switchScanMode, prefs.switchScanIntervalMs, visibleRegions.length, largeDisplayOpen]);

  useEffect(() => {
    if (!prefs.switchScanningEnabled || largeDisplayOpen) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (prefs.switchScanMode === 'step' && (e.key === 'ArrowRight' || e.key === 'ArrowDown')) {
        e.preventDefault();
        setScanIndex((prev) => advanceScanIndex(prev, visibleRegions.length));
      } else if (e.code === 'Space' || e.key === 'Enter') {
        const targetRegion = visibleRegions[scanIndex % visibleRegions.length];
        if (targetRegion) {
          e.preventDefault();
          playGentleCue(580, 60);
          toggleRegionSelection(targetRegion.id);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [prefs.switchScanningEnabled, prefs.switchScanMode, largeDisplayOpen, visibleRegions, scanIndex, toggleRegionSelection]);

  const isSelected = (id: string) => selectedRegionIds.includes(id);

  const fillFor = (id: string, defaultFill = '#E2E8F0') => {
    if (isSelected(id)) {
      return prefs.highContrastAac ? '#fcbf49ff' : '#d62828ff';
    }
    return defaultFill;
  };

  const textFillFor = (id: string) => {
    if (isSelected(id)) {
      return prefs.highContrastAac ? '#000000' : '#FFFFFF';
    }
    return '#003049ff';
  };

  const regionInteractiveProps = (id: string, accessibleName: string) => ({
    role: 'button' as const,
    tabIndex: 0,
    'aria-label': `Select ${accessibleName}`,
    'aria-pressed': isSelected(id),
    onClick: () => toggleRegionSelection(id),
    onKeyDown: (e: React.KeyboardEvent<SVGElement>) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleRegionSelection(id);
      }
    },
  });

  const handleSwitchView = (nextView: 'front' | 'back') => {
    setView(nextView);
    if (!multiRegionMode) {
      const stillVisible = BODY_MAP_REGIONS.some(
        (r) => selectedRegionIds.includes(r.id) && (r.view === 'both' || r.view === nextView)
      );
      if (!stillVisible) {
        setSelectedRegionIds([nextView === 'back' ? 'lower-back' : 'thorax']);
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <MetadataRow items={['JeevaVoice', 'Multi-Region Body Map', 'Offline Visit Log']} />
          <h1 className="text-2xl sm:text-3xl font-bold text-[#003049ff] dark:text-white mt-1">
            {t.communication.bodyMapTitle}
          </h1>
          <p className="text-sm text-[#475569] dark:text-[#A7B8CA] mt-1">
            {t.communication.bodyMapSubtitle}
          </p>
        </div>
        <Link to="/communication/board">
          <Button variant="secondary" size="md">
            {t.communication.openBoard}
          </Button>
        </Link>
      </div>

      {/* Explicit Non-Diagnostic Disclaimer */}
      <InfoPanel title="Non-Diagnostic Pain Communication Aid" tone="info">
        <div className="flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{t.communication.nonDiagnosticPainNotice}</span>
        </div>
      </InfoPanel>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Complete Front & Back Anatomical SVG Map */}
        <SurfaceCard
          className={`lg:col-span-5 lg:sticky lg:top-20 lg:self-start flex flex-col items-center gap-4 ${
            prefs.highContrastAac ? 'bg-black! border-2! border-yellow-300!' : ''
          }`}
        >
          <div className="w-full flex flex-wrap items-center justify-between gap-2">
            <SegmentedTabs
              ariaLabel="Body orientation view"
              activeId={view}
              onChange={(id) => handleSwitchView(id as 'front' | 'back')}
              tabs={[
                { id: 'front', label: t.communication.frontView },
                { id: 'back', label: t.communication.backView },
              ]}
            />
            <button
              type="button"
              onClick={() => {
                setMultiRegionMode((prev) => {
                  const next = !prev;
                  if (!next && selectedRegionIds.length > 1) {
                    setSelectedRegionIds([selectedRegionIds[0]]);
                  }
                  return next;
                });
              }}
              aria-pressed={multiRegionMode}
              data-testid="bodymap-multiregion-toggle"
              className={`px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer min-h-[40px] ${
                multiRegionMode
                  ? 'bg-[#d62828ff] text-white border-[#d62828ff]'
                  : 'bg-[#eae2b7ff] dark:bg-[#162B43] text-[#003049ff] dark:text-[#eae2b7ff] border-[#CBD5E1] dark:border-[#1F354D]'
              }`}
            >
              {multiRegionMode ? 'Multi-Area: On (Max 3)' : 'Multi-Area Select'}
            </button>
          </div>

          {/* Selected regions summary chips */}
          <div className="w-full flex flex-wrap items-center gap-1.5" aria-label="Selected body regions">
            {activeRegions.map((reg) => (
              <span
                key={reg.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#eae2b7ff] dark:bg-[#3A1515] border border-[#d62828ff]/40 text-xs font-semibold text-[#d62828ff] dark:text-[#f77f00ff]"
              >
                <span>{reg.labels[language] || reg.labels.en}</span>
                {activeRegions.length > 1 && (
                  <button
                    type="button"
                    onClick={() => toggleRegionSelection(reg.id)}
                    aria-label={`Remove ${reg.labels.en}`}
                    className="p-0.5 rounded hover:bg-black/10 cursor-pointer"
                  >
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                )}
              </span>
            ))}
          </div>

          <svg
            viewBox="0 0 280 480"
            className="w-full max-w-[300px] h-auto select-none"
            role="group"
            aria-label={`Interactive ${view} human body region diagram`}
          >
            {view === 'front' ? (
              <>
                <path
                  d="M112 36a28 24 0 0 1 56 0v6h-56v-6z"
                  {...regionInteractiveProps('head-forehead', 'Head and forehead')}
                  className="cursor-pointer transition-colors"
                  fill={fillFor('head-forehead', '#CBD5E1')}
                  stroke="#003049ff"
                  strokeWidth="1.5"
                />
                <text x="140" y="34" textAnchor="middle" fontSize="9.5" fontWeight="600" fill={textFillFor('head-forehead')} className="pointer-events-none">
                  Head
                </text>

                <rect
                  x="112"
                  y="42"
                  width="56"
                  height="30"
                  rx="8"
                  {...regionInteractiveProps('face-throat', 'Face, eyes and throat')}
                  className="cursor-pointer transition-colors"
                  fill={fillFor('face-throat', '#E2E8F0')}
                  stroke="#003049ff"
                  strokeWidth="1.5"
                />
                <text x="140" y="61" textAnchor="middle" fontSize="9.5" fontWeight="600" fill={textFillFor('face-throat')} className="pointer-events-none">
                  Face
                </text>

                <rect
                  x="125"
                  y="73"
                  width="30"
                  height="20"
                  rx="4"
                  {...regionInteractiveProps('neck-front', 'Front of neck')}
                  className="cursor-pointer"
                  fill={fillFor('neck-front', '#CBD5E1')}
                  stroke="#003049ff"
                  strokeWidth="1.5"
                />

                <rect
                  x="94"
                  y="96"
                  width="92"
                  height="64"
                  rx="10"
                  {...regionInteractiveProps('thorax', 'Chest / Thorax')}
                  className="cursor-pointer"
                  fill={fillFor('thorax')}
                  stroke="#003049ff"
                  strokeWidth="1.5"
                />
                <text x="140" y="132" textAnchor="middle" fontSize="11" fontWeight="600" fill={textFillFor('thorax')} className="pointer-events-none">
                  Chest / Thorax
                </text>

                <rect
                  x="98"
                  y="164"
                  width="84"
                  height="52"
                  rx="8"
                  {...regionInteractiveProps('upper-abdomen', 'Upper abdomen / Stomach')}
                  className="cursor-pointer"
                  fill={fillFor('upper-abdomen')}
                  stroke="#003049ff"
                  strokeWidth="1.5"
                />
                <text x="140" y="194" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={textFillFor('upper-abdomen')} className="pointer-events-none">
                  Stomach
                </text>

                <rect
                  x="100"
                  y="220"
                  width="80"
                  height="46"
                  rx="10"
                  {...regionInteractiveProps('pelvis', 'Pelvis / Lower abdomen')}
                  className="cursor-pointer"
                  fill={fillFor('pelvis')}
                  stroke="#003049ff"
                  strokeWidth="1.5"
                />
                <text x="140" y="247" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={textFillFor('pelvis')} className="pointer-events-none">
                  Pelvis
                </text>
              </>
            ) : (
              <>
                <circle
                  cx="140"
                  cy="44"
                  r="27"
                  {...regionInteractiveProps('back-head-neck', 'Back of head and neck')}
                  className="cursor-pointer"
                  fill={fillFor('back-head-neck', '#CBD5E1')}
                  stroke="#003049ff"
                  strokeWidth="1.5"
                />
                <rect
                  x="125"
                  y="70"
                  width="30"
                  height="22"
                  rx="4"
                  aria-hidden="true"
                  onClick={() => toggleRegionSelection('back-head-neck')}
                  className="cursor-pointer"
                  fill={fillFor('back-head-neck', '#CBD5E1')}
                  stroke="#003049ff"
                  strokeWidth="1.5"
                />
                <text x="140" y="48" textAnchor="middle" fontSize="9.5" fontWeight="600" fill={textFillFor('back-head-neck')} className="pointer-events-none">
                  Back Head
                </text>

                <rect
                  x="94"
                  y="96"
                  width="92"
                  height="78"
                  rx="10"
                  {...regionInteractiveProps('upper-back', 'Upper back and shoulders')}
                  className="cursor-pointer"
                  fill={fillFor('upper-back')}
                  stroke="#003049ff"
                  strokeWidth="1.5"
                />
                <text x="140" y="138" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={textFillFor('upper-back')} className="pointer-events-none">
                  Upper Back
                </text>

                <rect
                  x="98"
                  y="178"
                  width="84"
                  height="48"
                  rx="8"
                  {...regionInteractiveProps('lower-back', 'Lower back / Lumbar spine')}
                  className="cursor-pointer"
                  fill={fillFor('lower-back')}
                  stroke="#003049ff"
                  strokeWidth="1.5"
                />
                <text x="140" y="206" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={textFillFor('lower-back')} className="pointer-events-none">
                  Lower Back
                </text>

                <rect
                  x="98"
                  y="230"
                  width="84"
                  height="40"
                  rx="10"
                  {...regionInteractiveProps('hips-glutes', 'Hips and posterior pelvis')}
                  className="cursor-pointer"
                  fill={fillFor('hips-glutes')}
                  stroke="#003049ff"
                  strokeWidth="1.5"
                />
                <text x="140" y="254" textAnchor="middle" fontSize="10" fontWeight="600" fill={textFillFor('hips-glutes')} className="pointer-events-none">
                  Hips
                </text>
              </>
            )}

            {/* Arms */}
            <rect
              x="48"
              y="98"
              width="36"
              height="112"
              rx="14"
              {...regionInteractiveProps(
                view === 'front' ? 'upper-right' : 'upper-left',
                view === 'front' ? 'Right arm' : 'Left arm'
              )}
              className="cursor-pointer"
              fill={fillFor(view === 'front' ? 'upper-right' : 'upper-left', '#CBD5E1')}
              stroke="#003049ff"
              strokeWidth="1.5"
            />
            <rect
              x="50"
              y="214"
              width="32"
              height="38"
              rx="10"
              {...regionInteractiveProps(
                view === 'front' ? 'hand-right' : 'hand-left',
                view === 'front' ? 'Right hand' : 'Left hand'
              )}
              className="cursor-pointer"
              fill={fillFor(view === 'front' ? 'hand-right' : 'hand-left', '#E2E8F0')}
              stroke="#003049ff"
              strokeWidth="1.5"
            />

            <rect
              x="196"
              y="98"
              width="36"
              height="112"
              rx="14"
              {...regionInteractiveProps(
                view === 'front' ? 'upper-left' : 'upper-right',
                view === 'front' ? 'Left arm' : 'Right arm'
              )}
              className="cursor-pointer"
              fill={fillFor(view === 'front' ? 'upper-left' : 'upper-right', '#CBD5E1')}
              stroke="#003049ff"
              strokeWidth="1.5"
            />
            <rect
              x="198"
              y="214"
              width="32"
              height="38"
              rx="10"
              {...regionInteractiveProps(
                view === 'front' ? 'hand-left' : 'hand-right',
                view === 'front' ? 'Left hand' : 'Right hand'
              )}
              className="cursor-pointer"
              fill={fillFor(view === 'front' ? 'hand-left' : 'hand-right', '#E2E8F0')}
              stroke="#003049ff"
              strokeWidth="1.5"
            />

            {/* Legs */}
            <rect
              x="98"
              y="274"
              width="36"
              height="142"
              rx="14"
              {...regionInteractiveProps(
                view === 'front' ? 'lower-right' : 'lower-left',
                view === 'front' ? 'Right leg' : 'Left leg'
              )}
              className="cursor-pointer"
              fill={fillFor(view === 'front' ? 'lower-right' : 'lower-left', '#CBD5E1')}
              stroke="#003049ff"
              strokeWidth="1.5"
            />
            <rect
              x="146"
              y="274"
              width="36"
              height="142"
              rx="14"
              {...regionInteractiveProps(
                view === 'front' ? 'lower-left' : 'lower-right',
                view === 'front' ? 'Left leg' : 'Right leg'
              )}
              className="cursor-pointer"
              fill={fillFor(view === 'front' ? 'lower-left' : 'lower-right', '#CBD5E1')}
              stroke="#003049ff"
              strokeWidth="1.5"
            />

            {/* Feet & Ankles */}
            <rect
              x="94"
              y="420"
              width="42"
              height="32"
              rx="10"
              {...regionInteractiveProps('feet-ankles', 'Right foot and ankle')}
              className="cursor-pointer"
              fill={fillFor('feet-ankles', '#E2E8F0')}
              stroke="#003049ff"
              strokeWidth="1.5"
            />
            <rect
              x="144"
              y="420"
              width="42"
              height="32"
              rx="10"
              {...regionInteractiveProps('feet-ankles', 'Left foot and ankle')}
              className="cursor-pointer"
              fill={fillFor('feet-ankles', '#E2E8F0')}
              stroke="#003049ff"
              strokeWidth="1.5"
            />
          </svg>
        </SurfaceCard>

        {/* Accessible Region List + Adjustable Pain Scale + Output */}
        <div className="lg:col-span-7 space-y-6">
          {prefs.switchScanningEnabled && (
            <div className="rounded-xl bg-[#d62828ff] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-bold">
                Body Map Switch Scan ({(scanIndex % Math.max(1, visibleRegions.length)) + 1}/
                {visibleRegions.length}):{' '}
                {visibleRegions[scanIndex % Math.max(1, visibleRegions.length)]?.labels[language] ||
                  visibleRegions[scanIndex % Math.max(1, visibleRegions.length)]?.labels.en}
              </span>
              <div className="flex items-center gap-2">
                {prefs.switchScanMode === 'step' && (
                  <button
                    type="button"
                    onClick={() => setScanIndex((p) => advanceScanIndex(p, visibleRegions.length))}
                    className="px-3 py-1.5 rounded-lg bg-black/25 text-xs font-bold min-h-[36px] cursor-pointer"
                  >
                    Step Next
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const reg = visibleRegions[scanIndex % visibleRegions.length];
                    if (reg) {
                      playGentleCue(580, 60);
                      toggleRegionSelection(reg.id);
                    }
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-white text-[#003049ff] text-xs font-bold min-h-[36px] cursor-pointer"
                >
                  Switch Select
                </button>
              </div>
            </div>
          )}

          <SurfaceCard className="space-y-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <h2 className="text-sm font-semibold text-[#003049ff] dark:text-white">
                  Select Body Region ({view === 'front' ? t.communication.frontView : t.communication.backView})
                </h2>
                {selectedRegionIds.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setSelectedRegionIds([selectedRegionIds[0]])}
                    className="text-xs font-semibold text-[#d62828ff] dark:text-[#f77f00ff] hover:underline cursor-pointer"
                  >
                    Reset to 1 region
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {visibleRegions.map((region, rIdx) => {
                  const active = isSelected(region.id);
                  const isScanned =
                    prefs.switchScanningEnabled &&
                    scanIndex % Math.max(1, visibleRegions.length) === rIdx;
                  return (
                    <button
                      key={region.id}
                      type="button"
                      onClick={() => toggleRegionSelection(region.id)}
                      aria-pressed={active}
                      className={`px-3.5 py-2.5 rounded-lg border text-left text-sm font-medium transition-colors cursor-pointer min-h-[52px] ${
                        active
                          ? prefs.highContrastAac
                            ? 'bg-yellow-300 text-black border-yellow-300'
                            : 'bg-[#d62828ff] text-white border-[#d62828ff]'
                          : 'bg-[#eae2b7ff] dark:bg-[#162B43] text-[#003049ff] dark:text-[#eae2b7ff] border-[#CBD5E1] dark:border-[#1F354D] hover:border-[#d62828ff]'
                      } ${isScanned ? 'ring-4 ring-amber-400' : ''}`}
                    >
                      <div className="font-semibold">{region.labels[language] || region.labels.en}</div>
                      {!prefs.simplifiedAacMode && (
                        <div className={`text-xs ${active ? (prefs.highContrastAac ? 'text-black/80' : 'text-teal-50') : 'text-[#475569] dark:text-[#A7B8CA]'}`}>
                          {region.clinicalArea}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Adjustable 1–10 Pain Scale (Accessible Buttons + Slider) */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
                <label htmlFor="pain-intensity-slider">{t.communication.painIntensity}</label>
                <span className="font-mono tabular-nums text-[#d62828ff] dark:text-[#f77f00ff]">
                  {painBand.level} / 10 · {painBand.labels[language] || painBand.labels.en}
                </span>
              </div>

              <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5" role="group" aria-label="Select pain level 1 to 10">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                  const selected = intensity === num;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setIntensity(num)}
                      aria-pressed={selected}
                      aria-label={`Pain intensity ${num} out of 10`}
                      className={`min-h-[44px] rounded-lg border font-mono text-sm font-bold tabular-nums cursor-pointer transition-colors ${
                        selected
                          ? num >= 8
                            ? 'bg-rose-700 text-white border-rose-700'
                            : num >= 4
                            ? 'bg-amber-700 text-white border-amber-700'
                            : 'bg-[#d62828ff] text-white border-[#d62828ff]'
                          : 'bg-[#eae2b7ff] dark:bg-[#162B43] text-[#003049ff] dark:text-[#eae2b7ff] border-[#CBD5E1] dark:border-[#1F354D]'
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}
              </div>

              <input
                id="pain-intensity-slider"
                type="range"
                min={1}
                max={10}
                step={1}
                value={intensity}
                onChange={(e) => setIntensity(Number(e.target.value))}
                className="w-full min-h-[28px] py-1 accent-[#d62828ff] cursor-pointer"
              />
              <div className="flex justify-between text-xs text-[#475569] dark:text-[#A7B8CA]">
                <span>1–3 Mild</span>
                <span>4–6 Moderate</span>
                <span>7–8 Severe</span>
                <span>9–10 Very Severe</span>
              </div>
            </div>

            {/* Sensation Descriptor */}
            <div>
              <div className="text-sm font-semibold text-[#003049ff] dark:text-white mb-2">
                {t.communication.symptomType}
              </div>
              <div className="flex flex-wrap gap-2">
                {SYMPTOM_DESCRIPTORS.map((sym) => {
                  const active = sym.id === symptomId;
                  return (
                    <button
                      key={sym.id}
                      type="button"
                      onClick={() => setSymptomId(sym.id)}
                      aria-pressed={active}
                      className={`px-3.5 py-2.5 rounded-lg text-sm font-medium border cursor-pointer min-h-[44px] ${
                        active
                          ? 'bg-[#003049ff] text-white border-[#003049ff] dark:bg-[#d62828ff] dark:border-[#d62828ff]'
                          : 'bg-white dark:bg-[#162B43] text-[#003049ff] dark:text-[#eae2b7ff] border-[#CBD5E1] dark:border-[#1F354D]'
                      }`}
                    >
                      {sym.labels[language] || sym.labels.en}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Onset / Duration */}
            <div>
              <div className="text-sm font-semibold text-[#003049ff] dark:text-white mb-2">
                How Long / Onset
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {BODY_MAP_ONSET_OPTIONS.map((opt) => {
                  const active = opt.id === onsetId;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setOnsetId(opt.id)}
                      aria-pressed={active}
                      className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-medium border cursor-pointer min-h-[44px] ${
                        active
                          ? 'bg-[#d62828ff] text-white border-[#d62828ff]'
                          : 'bg-[#eae2b7ff] dark:bg-[#162B43] text-[#003049ff] dark:text-[#eae2b7ff] border-[#CBD5E1] dark:border-[#1F354D]'
                      }`}
                    >
                      {opt.labels[language] || opt.labels.en}
                    </button>
                  );
                })}
              </div>
            </div>
          </SurfaceCard>

          <SurfaceCard className="space-y-4">
            <div className="text-xs font-medium text-[#475569] dark:text-[#A7B8CA]">
              Constructed Communication Statement
            </div>
            <div
              data-testid="bodymap-output-message"
              role="status"
              aria-live="polite"
              className="text-lg sm:text-xl font-bold text-[#003049ff] dark:text-white leading-snug"
            >
              {constructedPhrase}
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Button variant="primary" size="lg" onClick={() => handleSpeak()}>
                <Volume2 className="w-5 h-5" aria-hidden="true" />
                <span>{t.communication.addToMessage}</span>
              </Button>
              <Button variant="secondary" size="md" onClick={() => handleSpeak(0.75)}>
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Slow (0.75×)</span>
              </Button>
              <Button
                variant="navy"
                size="md"
                onClick={handleSendToAacBoard}
                data-testid="bodymap-send-to-aac"
              >
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
                <span>Add to AAC Strip</span>
              </Button>
              <Button variant="secondary" size="md" onClick={() => setLargeDisplayOpen(true)}>
                <Maximize className="w-4 h-4" aria-hidden="true" />
                <span>{t.communication.showLargeScreen}</span>
              </Button>
              <Button variant="secondary" size="md" onClick={() => stopSpeaking()}>
                <VolumeX className="w-4 h-4" aria-hidden="true" />
                <span>Stop</span>
              </Button>
              <Button variant="ghost" size="md" onClick={handleSaveAsPhrase}>
                <BookmarkPlus className="w-4 h-4 text-[#d62828ff]" aria-hidden="true" />
                <span>Save Phrase</span>
              </Button>
              <Button
                variant="secondary"
                size="md"
                onClick={handleSaveToVisitLog}
                data-testid="bodymap-save-visit-log"
              >
                <ClipboardList className="w-4 h-4 text-[#d62828ff]" aria-hidden="true" />
                <span>Log for Visit</span>
              </Button>
            </div>

            {speechNotice && (
              <InfoPanel title={t.communication.voiceDiagnosticTitle} tone="warning">
                {speechNotice}
              </InfoPanel>
            )}
          </SurfaceCard>

          {/* Local Offline Visit Preparation Log */}
          <SurfaceCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#003049ff] dark:text-white">
                  Offline Symptom Visit Log ({prefs.bodyMapLogs.length})
                </h2>
                <p className="text-xs text-[#475569] dark:text-[#A7B8CA]">
                  Saved locally on this device to help describe discomfort timelines to a nurse or doctor.
                </p>
              </div>
              {prefs.bodyMapLogs.length > 0 && (
                <div className="flex items-center gap-2">
                  <Button variant="secondary" size="sm" onClick={handleCopyLogSummary}>
                    {copiedNotice ? (
                      <Check className="w-3.5 h-3.5 text-[#d62828ff]" aria-hidden="true" />
                    ) : (
                      <ClipboardCopy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{copiedNotice ? 'Copied Summary' : 'Copy Visit Summary'}</span>
                  </Button>
                  <Button variant="ghost" size="sm" onClick={clearBodyMapLogs}>
                    <Trash2 className="w-3.5 h-3.5 text-rose-600" aria-hidden="true" />
                    <span>Clear Log</span>
                  </Button>
                </div>
              )}
            </div>

            {prefs.bodyMapLogs.length === 0 ? (
              <p className="text-xs text-[#475569] dark:text-[#A7B8CA] py-2">
                No visit entries saved yet. Use “Log for Visit” above to keep a local record offline.
              </p>
            ) : (
              <ul className="space-y-2.5" data-testid="bodymap-visit-log-list">
                {prefs.bodyMapLogs.slice(0, 6).map((entry) => (
                  <li
                    key={entry.id}
                    className="p-3 rounded-lg bg-[#eae2b7ff] dark:bg-[#162B43] border border-[#E3EAF0] dark:border-[#1F354D] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-xs font-mono text-[#475569] dark:text-[#A7B8CA]">
                        {new Date(entry.createdAt).toLocaleString()} · {entry.intensity}/10 · {entry.onsetLabel}
                      </div>
                      <div className="text-sm font-semibold text-[#003049ff] dark:text-white">
                        {entry.phrase}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          speakText(entry.phrase, language, {
                            rate: prefs.speechRate,
                            pitch: prefs.speechPitch,
                            voiceURI: prefs.preferredVoices[language],
                          })
                        }
                        aria-label={`Speak logged entry for ${entry.regionLabel}`}
                        className="p-2 rounded-lg border border-[#CBD5E1] dark:border-[#1F354D] hover:border-[#d62828ff] min-w-[38px] min-h-[38px] flex items-center justify-center cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeBodyMapLog(entry.id)}
                        aria-label={`Delete logged entry for ${entry.regionLabel}`}
                        className="p-2 rounded-lg border border-[#CBD5E1] dark:border-[#1F354D] text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 min-w-[38px] min-h-[38px] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </SurfaceCard>
        </div>
      </div>

      {/* Full-Screen Caregiver Display */}
      {largeDisplayOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full screen body map message"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#003049ff] text-white p-6 sm:p-12"
        >
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-semibold text-[#f77f00ff]">
              JeevaVoice Body Communication Display · {painBand.level}/10 ({selectedOnset.labels[language] || selectedOnset.labels.en})
            </span>
            <Button
              ref={largeDisplayCloseRef}
              variant="secondary"
              size="md"
              onClick={() => setLargeDisplayOpen(false)}
            >
              <X className="w-4 h-4" aria-hidden="true" />
              <span>{t.common.close}</span>
            </Button>
          </div>
          <div className="my-auto text-center max-w-4xl mx-auto space-y-4">
            <p className="text-3xl sm:text-5xl font-bold leading-tight text-balance">
              {constructedPhrase}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Button variant="primary" size="lg" onClick={() => handleSpeak()}>
              <Volume2 className="w-5 h-5" aria-hidden="true" />
              <span>{t.common.speak}</span>
            </Button>
            <Button variant="secondary" size="lg" onClick={() => handleSpeak(0.75)}>
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
              <span>Slow Replay (0.75×)</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
