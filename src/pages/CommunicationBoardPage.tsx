import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Delete,
  FolderPlus,
  Home,
  Keyboard,
  Maximize,
  Menu,
  MessageSquarePlus,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Search,
  Siren,
  Smile,
  Star,
  Trash2,
  Undo2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useI18n, type LanguageCode } from '../i18n';
import { usePreferences } from '../context/PreferencesContext';
import {
  AAC_CATEGORIES,
  CORE_AAC_TILES,
  CUSTOM_ICON_CHOICES,
  QUICK_MODIFIER_TILES,
} from '../data/aacData';
import {
  advanceScanIndex,
  appendTilesToSentence,
  appendTileToSentence,
  buildSwitchScanTargets,
  clearSentence,
  consumePendingAacTile,
  createCustomBoard,
  createCustomTile,
  createSavedSentence,
  formatSentenceText,
  getTileAccessibleLabel,
  moveTokenInSentence,
  removeTokenAtIndex,
  shouldAcceptMotorTap,
  undoSentenceChange,
  updateCustomBoardInList,
  updateCustomTileInList,
  type AacCategoryId,
  type AacSentenceState,
  type AacTile,
  type SwitchScanActionId,
} from '../utils/aacLogic';
import {
  diagnoseSpeechForLanguage,
  pauseSpeaking,
  playGentleCue,
  resumeSpeaking,
  speakText,
  stopSpeaking,
  type VoiceDiagnostic,
} from '../services/speechService';
import { AacPictogram } from '../components/aac/AacPictogram';
import { AccessibilityProfileBar } from '../components/aac/AccessibilityProfileBar';
import { Button, InfoPanel, ModalDialog, TextInput } from '../components/ui/Primitives';

const HOME_COLUMN_PRIORITY: AacCategoryId[] = [
  'social',
  'family',
  'basic-needs',
  'food-drink',
  'medical-needs',
  'emotions',
  'pain',
  'emergency',
];

function buildHomeBoardOrder(
  customTiles: AacTile[],
  coreTiles: AacTile[],
  pinnedIds: string[]
): AacTile[] {
  const buckets = new Map<AacCategoryId, AacTile[]>();
  for (const cat of HOME_COLUMN_PRIORITY) {
    buckets.set(
      cat,
      coreTiles.filter((t) => t.categoryId === cat)
    );
  }
  const ordered: AacTile[] = [...customTiles];
  const maxLen = Math.max(...Array.from(buckets.values()).map((b) => b.length), 0);
  for (let round = 0; round < maxLen; round += 3) {
    for (const cat of HOME_COLUMN_PRIORITY) {
      const list = buckets.get(cat) ?? [];
      ordered.push(...list.slice(round, round + 3));
    }
  }
  if (pinnedIds.length === 0) return ordered;
  const pinnedSet = new Set(pinnedIds);
  const pinnedFirst = ordered.filter((t) => pinnedSet.has(t.id));
  const rest = ordered.filter((t) => !pinnedSet.has(t.id));
  return [...pinnedFirst, ...rest];
}

export const CommunicationBoardPage: React.FC = () => {
  const { t, language } = useI18n();
  const navigate = useNavigate();
  const {
    prefs,
    setSpeechRate,
    setSpeechPitch,
    setPreferredVoice,
    setAutoSpeakOnTap,
    setShowSecondaryLanguageLabels,
    setSecondaryLanguage,
    addCustomAacBoard,
    updateCustomAacBoard,
    removeCustomAacBoard,
    addCustomAacTile,
    updateCustomAacTile,
    removeCustomAacTile,
    togglePinnedTileId,
    addSavedSentence,
    removeSavedSentence,
    recordRecentAacPhrase,
  } = usePreferences();

  const [activeCategory, setActiveCategory] = useState<AacCategoryId | 'all'>('all');
  const [boardViewMode, setBoardViewMode] = useState<'tiles' | 'pinned' | 'saved'>('tiles');
  const [activeBoardId, setActiveBoardId] = useState<string>('all');
  const [pageIndex, setPageIndex] = useState(0);
  const [sentenceState, setSentenceState] = useState<AacSentenceState>({
    tokens: [],
    history: [],
  });
  const [speechBanner, setSpeechBanner] = useState<string | null>(null);
  const [copiedStrip, setCopiedStrip] = useState(false);
  const [speechState, setSpeechState] = useState<'idle' | 'speaking' | 'paused'>('idle');
  const [speakingTokenIdx, setSpeakingTokenIdx] = useState<number | null>(null);

  const [voiceDiag, setVoiceDiag] = useState<VoiceDiagnostic>(() =>
    diagnoseSpeechForLanguage(language, prefs.preferredVoices[language])
  );

  // Clean distraction-free drawers / modals
  const [menuModalOpen, setMenuModalOpen] = useState(false);
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);
  const [keyboardModalOpen, setKeyboardModalOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [largeDisplayOpen, setLargeDisplayOpen] = useState(false);

  const [quickTypeText, setQuickTypeText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Custom tile create & edit modal
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [editingTileId, setEditingTileId] = useState<string | null>(null);
  const [customPhrase, setCustomPhrase] = useState('');
  const [customPhraseSi, setCustomPhraseSi] = useState('');
  const [customPhraseTa, setCustomPhraseTa] = useState('');
  const [customIconKey, setCustomIconKey] = useState('message');
  const [customBoardId, setCustomBoardId] = useState<string>(
    prefs.customAacBoards[0]?.id ?? 'board-personal'
  );
  const [customSpeakable, setCustomSpeakable] = useState(true);
  const [customFormError, setCustomFormError] = useState<string | null>(null);

  // Custom board create & rename modal
  const [boardModalOpen, setBoardModalOpen] = useState(false);
  const [editingBoardId, setEditingBoardId] = useState<string | null>(null);
  const [newBoardName, setNewBoardName] = useState('');
  const [newBoardDesc, setNewBoardDesc] = useState('');
  const [boardFormError, setBoardFormError] = useState<string | null>(null);

  // Switch scanning, tremor guard, dwell-select, and live announcements
  const [scanIndex, setScanIndex] = useState(0);
  const [scanPaused, setScanPaused] = useState(false);
  const [dwellTileId, setDwellTileId] = useState<string | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');
  const tileRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lastTapRef = useRef<{ atMs: number; tileId: string } | null>(null);
  const dwellTimerRef = useRef<number | null>(null);
  const largeDisplayCloseRef = useRef<HTMLButtonElement | null>(null);
  const largeDisplayPrevFocusRef = useRef<HTMLElement | null>(null);

  // Consume any pending Body Map handoff tile on mount
  useEffect(() => {
    const pending = consumePendingAacTile();
    if (pending) {
      setSentenceState((prev) => appendTileToSentence(prev, pending));
      setLiveAnnouncement(`Added body map statement: ${pending.labels[language] || pending.labels.en}`);
    }
  }, [language]);

  useEffect(() => {
    if (!largeDisplayOpen) return;
    largeDisplayPrevFocusRef.current = document.activeElement as HTMLElement | null;
    const tId = window.setTimeout(() => largeDisplayCloseRef.current?.focus(), 0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setLargeDisplayOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(tId);
      window.removeEventListener('keydown', onKey);
      largeDisplayPrevFocusRef.current?.focus?.();
    };
  }, [largeDisplayOpen]);

  useEffect(() => {
    return () => {
      if (dwellTimerRef.current !== null) {
        window.clearTimeout(dwellTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!prefs.dwellSelectEnabled && dwellTimerRef.current !== null) {
      window.clearTimeout(dwellTimerRef.current);
      dwellTimerRef.current = null;
      setDwellTileId(null);
    }
  }, [prefs.dwellSelectEnabled]);

  useEffect(() => {
    const refreshDiag = () =>
      setVoiceDiag(diagnoseSpeechForLanguage(language, prefs.preferredVoices[language]));
    refreshDiag();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener?.('voiceschanged', refreshDiag);
      return () => window.speechSynthesis.removeEventListener?.('voiceschanged', refreshDiag);
    }
  }, [language, prefs.preferredVoices]);

  useEffect(() => {
    if (!prefs.customAacBoards.some((b) => b.id === customBoardId)) {
      setCustomBoardId(prefs.customAacBoards[0]?.id ?? 'board-personal');
    }
    if (activeBoardId !== 'all' && !prefs.customAacBoards.some((b) => b.id === activeBoardId)) {
      setActiveBoardId('all');
    }
  }, [prefs.customAacBoards, customBoardId, activeBoardId]);

  const homeOrderedTiles = useMemo(
    () => buildHomeBoardOrder(prefs.customAacTiles, CORE_AAC_TILES, prefs.pinnedTileIds),
    [prefs.customAacTiles, prefs.pinnedTileIds]
  );

  const allCombinedTiles = useMemo(
    () => [...prefs.customAacTiles, ...CORE_AAC_TILES, ...QUICK_MODIFIER_TILES],
    [prefs.customAacTiles]
  );

  const categoryTiles = useMemo(() => {
    if (boardViewMode === 'pinned') {
      const pinnedSet = new Set(prefs.pinnedTileIds);
      return allCombinedTiles.filter((tile) => pinnedSet.has(tile.id));
    }
    if (activeCategory === 'all') {
      return homeOrderedTiles;
    }
    if (activeCategory === 'custom') {
      const customOnly = prefs.customAacTiles;
      if (activeBoardId === 'all') return customOnly;
      return customOnly.filter(
        (tile) => (tile.customBoardId || 'board-personal') === activeBoardId
      );
    }
    return CORE_AAC_TILES.filter((tile) => tile.categoryId === activeCategory);
  }, [
    boardViewMode,
    prefs.pinnedTileIds,
    allCombinedTiles,
    homeOrderedTiles,
    prefs.customAacTiles,
    activeCategory,
    activeBoardId,
  ]);

  const pageSize = prefs.simplifiedAacMode || prefs.aacButtonSize === 'lg' ? 12 : 24;
  const totalPages = Math.max(1, Math.ceil(categoryTiles.length / pageSize));
  const safePageIndex = Math.min(pageIndex, totalPages - 1);

  const visibleTiles = useMemo(() => {
    const start = safePageIndex * pageSize;
    return categoryTiles.slice(start, start + pageSize);
  }, [categoryTiles, safePageIndex, pageSize]);

  useEffect(() => {
    setPageIndex(0);
    setScanIndex(0);
  }, [activeCategory, activeBoardId, boardViewMode, pageSize]);

  useEffect(() => {
    setScanIndex(0);
  }, [safePageIndex, visibleTiles.length]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return homeOrderedTiles.slice(0, 12);
    return homeOrderedTiles.filter(
      (tile) =>
        tile.labels.en.toLowerCase().includes(q) ||
        tile.labels.si.toLowerCase().includes(q) ||
        tile.labels.ta.toLowerCase().includes(q) ||
        tile.spokenPhrase.en.toLowerCase().includes(q)
    );
  }, [homeOrderedTiles, searchQuery]);

  const formattedMessage = useMemo(
    () => formatSentenceText(sentenceState.tokens, language),
    [sentenceState.tokens, language]
  );

  const secondaryMessage = useMemo(
    () =>
      prefs.showSecondaryLanguageLabels && prefs.secondaryLanguage !== language
        ? formatSentenceText(sentenceState.tokens, prefs.secondaryLanguage)
        : '',
    [sentenceState.tokens, prefs.showSecondaryLanguageLabels, prefs.secondaryLanguage, language]
  );

  // Map character offsets in formattedMessage to token index for live highlight
  const tokenRanges = useMemo(() => {
    const ranges: Array<{ start: number; end: number }> = [];
    let cursor = 0;
    for (const token of sentenceState.tokens) {
      const text = (token.spokenPhrase[language] || token.labels[language] || token.labels.en).trim();
      const start = cursor;
      const end = start + text.length;
      ranges.push({ start, end });
      cursor = end + 1;
    }
    return ranges;
  }, [sentenceState.tokens, language]);

  const speakMessageText = useCallback(
    (textToSpeak: string, options?: { rateOverride?: number; trackTokens?: boolean }) => {
      if (!textToSpeak.trim()) return;
      recordRecentAacPhrase(textToSpeak);
      setLiveAnnouncement(`Spoken message: ${textToSpeak}`);
      const res = speakText(textToSpeak, language, {
        rate: options?.rateOverride ?? prefs.speechRate,
        pitch: prefs.speechPitch,
        voiceURI: prefs.preferredVoices[language],
        onStart: () => {
          setSpeechState('speaking');
          if (options?.trackTokens) setSpeakingTokenIdx(0);
        },
        onBoundary: (charIndex) => {
          if (!options?.trackTokens) return;
          const idx = tokenRanges.findIndex((r) => charIndex >= r.start && charIndex <= r.end);
          if (idx >= 0) setSpeakingTokenIdx(idx);
        },
        onEnd: () => {
          setSpeechState('idle');
          setSpeakingTokenIdx(null);
        },
        onError: () => {
          setSpeechState('idle');
          setSpeakingTokenIdx(null);
        },
      });
      if (res.usedFallbackNotice && res.reason) {
        setSpeechBanner(res.reason);
        setSpeechState('idle');
        setSpeakingTokenIdx(null);
      } else {
        setSpeechBanner(null);
      }
    },
    [language, prefs.speechRate, prefs.speechPitch, prefs.preferredVoices, recordRecentAacPhrase, tokenRanges]
  );

  const handleTileSelect = useCallback(
    (tile: AacTile) => {
      const now = Date.now();
      const accepted = shouldAcceptMotorTap({
        lastTapAtMs: lastTapRef.current?.atMs ?? null,
        lastTileId: lastTapRef.current?.tileId ?? null,
        currentTileId: tile.id,
        nowMs: now,
        debounceMs: prefs.tapDebounceMs,
      });
      if (!accepted) {
        setLiveAnnouncement('Filtered rapid duplicate tap with Tremor Tap Guard.');
        return;
      }
      lastTapRef.current = { atMs: now, tileId: tile.id };
      const spokenLabel = tile.labels[language] || tile.labels.en;
      setSentenceState((prev) => appendTileToSentence(prev, tile));
      setSpeechBanner(null);
      setLiveAnnouncement(`Added ${spokenLabel}`);
      if (prefs.autoSpeakOnTap && tile.speakable !== false) {
        const spoken = tile.spokenPhrase[language] || spokenLabel;
        speakMessageText(spoken);
      }
    },
    [language, prefs.autoSpeakOnTap, prefs.tapDebounceMs, speakMessageText]
  );

  const cancelDwellTimer = useCallback(() => {
    if (dwellTimerRef.current !== null) {
      window.clearTimeout(dwellTimerRef.current);
      dwellTimerRef.current = null;
    }
    setDwellTileId(null);
  }, []);

  const startDwellTimer = useCallback(
    (tile: AacTile) => {
      if (!prefs.dwellSelectEnabled) return;
      cancelDwellTimer();
      setDwellTileId(tile.id);
      dwellTimerRef.current = window.setTimeout(() => {
        dwellTimerRef.current = null;
        setDwellTileId(null);
        playGentleCue(580, 55);
        handleTileSelect(tile);
      }, prefs.dwellDelayMs);
    },
    [prefs.dwellSelectEnabled, prefs.dwellDelayMs, cancelDwellTimer, handleTileSelect]
  );

  const handleSpeakFullSentence = useCallback(
    (rateOverride?: number) => {
      if (!formattedMessage) return;
      speakMessageText(formattedMessage, { rateOverride, trackTokens: true });
    },
    [formattedMessage, speakMessageText]
  );

  const handleTogglePauseSpeech = () => {
    if (speechState === 'speaking') {
      pauseSpeaking();
      setSpeechState('paused');
    } else if (speechState === 'paused') {
      resumeSpeaking();
      setSpeechState('speaking');
    }
  };

  const handleStopSpeech = () => {
    stopSpeaking();
    setSpeechState('idle');
    setSpeakingTokenIdx(null);
  };

  const handleCopySentence = async () => {
    if (!formattedMessage) return;
    try {
      await navigator.clipboard.writeText(formattedMessage);
      setCopiedStrip(true);
      setLiveAnnouncement('Copied message to clipboard');
      window.setTimeout(() => setCopiedStrip(false), 2000);
    } catch {
      setSpeechBanner('Clipboard access was unavailable on this browser.');
    }
  };

  const handleSaveSentencePreset = () => {
    const res = createSavedSentence({
      tokens: sentenceState.tokens,
      language,
    });
    if (!res.ok) {
      setSpeechBanner(res.error);
      return;
    }
    addSavedSentence(res.sentence);
    setSpeechBanner('Saved sentence to “Saved Sentences” for 1-tap offline recall.');
  };

  const handleUrgentAlert = useCallback(() => {
    playGentleCue(740, 120);
    const urgentTile = CORE_AAC_TILES.find((tile) => tile.id === 'em-help-now');
    if (urgentTile) {
      const phrase = urgentTile.spokenPhrase[language] || urgentTile.spokenPhrase.en;
      setSentenceState((prev) => appendTileToSentence(prev, urgentTile));
      speakMessageText(phrase);
    }
    setBoardViewMode('tiles');
    setActiveCategory('emergency');
  }, [language, speakMessageText]);

  const handleQuickTypeSubmit = (e: React.FormEvent, speakNow: boolean) => {
    e.preventDefault();
    const clean = quickTypeText.trim();
    if (!clean) return;
    const quickTile: AacTile = {
      id: `typed-${Date.now()}`,
      categoryId: 'custom',
      iconKey: 'message',
      speakable: true,
      labels: { en: clean, si: clean, ta: clean },
      spokenPhrase: { en: clean, si: clean, ta: clean },
    };
    setSentenceState((prev) => appendTileToSentence(prev, quickTile));
    if (speakNow) {
      speakMessageText(clean);
    }
    setQuickTypeText('');
    setKeyboardModalOpen(false);
  };

  const openCreateCustomTileModal = () => {
    setEditingTileId(null);
    setCustomPhrase('');
    setCustomPhraseSi('');
    setCustomPhraseTa('');
    setCustomIconKey('message');
    setCustomSpeakable(true);
    setCustomFormError(null);
    setCustomModalOpen(true);
  };

  const openEditCustomTileModal = (tile: AacTile) => {
    setEditingTileId(tile.id);
    setCustomPhrase(tile.labels.en);
    setCustomPhraseSi(tile.labels.si);
    setCustomPhraseTa(tile.labels.ta);
    setCustomIconKey(tile.iconKey || 'message');
    setCustomBoardId(tile.customBoardId || prefs.customAacBoards[0]?.id || 'board-personal');
    setCustomSpeakable(tile.speakable ?? true);
    setCustomFormError(null);
    setCustomModalOpen(true);
  };

  const openCreateBoardModal = () => {
    setEditingBoardId(null);
    setNewBoardName('');
    setNewBoardDesc('');
    setBoardFormError(null);
    setBoardModalOpen(true);
  };

  const openEditBoardModal = (boardId: string) => {
    const target = prefs.customAacBoards.find((b) => b.id === boardId);
    if (!target) return;
    setEditingBoardId(target.id);
    setNewBoardName(target.name);
    setNewBoardDesc(target.description || '');
    setBoardFormError(null);
    setBoardModalOpen(true);
  };

  const scanTargets = useMemo(
    () =>
      buildSwitchScanTargets(
        visibleTiles,
        (tile) => tile.labels[language] || tile.labels.en,
        {
          hasMessage: sentenceState.tokens.length > 0,
          isHomeCategory: activeCategory === 'all' && boardViewMode === 'tiles',
        }
      ),
    [visibleTiles, language, sentenceState.tokens.length, activeCategory, boardViewMode]
  );

  const safeScanIndex = scanTargets.length > 0 ? scanIndex % scanTargets.length : 0;
  const activeScanTarget = scanTargets[safeScanIndex] ?? null;
  const isScannedAction = (actionId: SwitchScanActionId) =>
    prefs.switchScanningEnabled &&
    activeScanTarget?.kind === 'action' &&
    activeScanTarget.actionId === actionId;

  const handleStepSwitch = useCallback(() => {
    if (scanTargets.length === 0) return;
    setScanIndex((prev) => {
      const next = advanceScanIndex(prev, scanTargets.length);
      const target = scanTargets[next];
      if (target) {
        setLiveAnnouncement(`Highlighted ${target.label}`);
      }
      return next;
    });
  }, [scanTargets]);

  useEffect(() => {
    if (
      !prefs.switchScanningEnabled ||
      prefs.switchScanMode !== 'auto' ||
      scanPaused ||
      scanTargets.length === 0
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setScanIndex((prev) => advanceScanIndex(prev, scanTargets.length));
    }, prefs.switchScanIntervalMs);
    return () => window.clearInterval(timer);
  }, [prefs.switchScanningEnabled, prefs.switchScanMode, prefs.switchScanIntervalMs, scanPaused, scanTargets.length]);

  const triggerSwitchSelection = useCallback(() => {
    if (!activeScanTarget) return;
    if (activeScanTarget.kind === 'tile') {
      playGentleCue(580, 65);
      handleTileSelect(activeScanTarget.tile);
      return;
    }
    if (activeScanTarget.actionId === 'speak') {
      playGentleCue(660, 80);
      handleSpeakFullSentence();
    } else if (activeScanTarget.actionId === 'undo') {
      playGentleCue(500, 65);
      setSentenceState((prev) => undoSentenceChange(prev));
      setLiveAnnouncement('Removed last word');
    } else if (activeScanTarget.actionId === 'clear') {
      playGentleCue(420, 80);
      handleStopSpeech();
      setSentenceState((prev) => clearSentence(prev));
      setSpeechBanner(null);
      setLiveAnnouncement('Cleared message');
    } else if (activeScanTarget.actionId === 'home') {
      playGentleCue(520, 65);
      setBoardViewMode('tiles');
      setActiveCategory('all');
      setPageIndex(0);
      setLiveAnnouncement('Returned to Home board');
    }
  }, [activeScanTarget, handleTileSelect, handleSpeakFullSentence]);

  // Global keyboard shortcuts when Keyboard mode or Switch Scanning is active
  useEffect(() => {
    if (
      customModalOpen ||
      boardModalOpen ||
      largeDisplayOpen ||
      menuModalOpen ||
      voiceModalOpen ||
      keyboardModalOpen ||
      searchModalOpen
    ) {
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (prefs.switchScanningEnabled) {
        if (prefs.switchScanMode === 'step' && (e.key === 'ArrowRight' || e.key === 'ArrowDown')) {
          e.preventDefault();
          handleStepSwitch();
          return;
        }
        if ((e.key === 'p' || e.key === 'P') && prefs.switchScanMode === 'auto') {
          e.preventDefault();
          setScanPaused((p) => !p);
          return;
        }
        if (e.code === 'Space' || e.key === 'Enter') {
          e.preventDefault();
          triggerSwitchSelection();
        }
        return;
      }

      if (!prefs.keyboardAacMode) return;

      if (e.key >= '1' && e.key <= '9' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const idx = Number(e.key) - 1;
        if (idx < visibleTiles.length) {
          e.preventDefault();
          handleTileSelect(visibleTiles[idx]);
          tileRefs.current[idx]?.focus();
        }
        return;
      }

      if (e.key === 'Backspace' && sentenceState.tokens.length > 0) {
        e.preventDefault();
        setSentenceState((prev) => removeTokenAtIndex(prev, prev.tokens.length - 1));
        return;
      }

      if ((e.key === 's' || e.key === 'S') && !e.metaKey && !e.ctrlKey && formattedMessage) {
        e.preventDefault();
        handleSpeakFullSentence();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    customModalOpen,
    boardModalOpen,
    largeDisplayOpen,
    menuModalOpen,
    voiceModalOpen,
    keyboardModalOpen,
    searchModalOpen,
    prefs.switchScanningEnabled,
    prefs.switchScanMode,
    prefs.keyboardAacMode,
    handleStepSwitch,
    triggerSwitchSelection,
    visibleTiles,
    handleTileSelect,
    sentenceState.tokens.length,
    formattedMessage,
    handleSpeakFullSentence,
  ]);

  const handleTileGridKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (!prefs.keyboardAacMode) return;
    const cols = prefs.simplifiedAacMode || prefs.aacButtonSize === 'lg' ? 4 : 6;
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = Math.min(visibleTiles.length - 1, idx + 1);
    else if (e.key === 'ArrowLeft') nextIdx = Math.max(0, idx - 1);
    else if (e.key === 'ArrowDown') nextIdx = Math.min(visibleTiles.length - 1, idx + cols);
    else if (e.key === 'ArrowUp') nextIdx = Math.max(0, idx - cols);

    if (nextIdx !== null && nextIdx !== idx) {
      e.preventDefault();
      tileRefs.current[nextIdx]?.focus();
    }
  };

  const handleAddCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenBoard = prefs.customAacBoards.find((b) => b.id === customBoardId);
    if (editingTileId) {
      const updated = updateCustomTileInList(prefs.customAacTiles, editingTileId, {
        phrase: customPhrase,
        phraseSi: customPhraseSi,
        phraseTa: customPhraseTa,
        boardId: chosenBoard?.id ?? 'board-personal',
        categoryName: chosenBoard?.name ?? 'Personal',
        iconKey: customIconKey,
        speakable: customSpeakable,
      });
      if (!updated.ok) {
        setCustomFormError(updated.error);
        return;
      }
      const nextTile = updated.tiles.find((item) => item.id === editingTileId);
      if (nextTile) {
        updateCustomAacTile(nextTile);
      }
      setEditingTileId(null);
      setCustomFormError(null);
      setCustomModalOpen(false);
      return;
    }

    const res = createCustomTile({
      phrase: customPhrase,
      phraseSi: customPhraseSi,
      phraseTa: customPhraseTa,
      boardId: chosenBoard?.id ?? 'board-personal',
      categoryName: chosenBoard?.name ?? 'Personal',
      iconKey: customIconKey,
      speakable: customSpeakable,
      language,
    });
    if (!res.ok) {
      setCustomFormError(res.error);
      return;
    }
    addCustomAacTile(res.tile);
    setCustomPhrase('');
    setCustomPhraseSi('');
    setCustomPhraseTa('');
    setCustomFormError(null);
    setCustomModalOpen(false);
    setBoardViewMode('tiles');
    setActiveCategory('custom');
    setActiveBoardId(chosenBoard?.id ?? 'all');
  };

  const handleAddBoardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingBoardId) {
      const res = updateCustomBoardInList(prefs.customAacBoards, editingBoardId, {
        name: newBoardName,
        description: newBoardDesc,
      });
      if (!res.ok) {
        setBoardFormError(res.error);
        return;
      }
      const nextBoard = res.boards.find((b) => b.id === editingBoardId);
      if (nextBoard) updateCustomAacBoard(nextBoard);
      setEditingBoardId(null);
      setNewBoardName('');
      setNewBoardDesc('');
      setBoardFormError(null);
      setBoardModalOpen(false);
      return;
    }

    const res = createCustomBoard({ name: newBoardName, description: newBoardDesc });
    if (!res.ok) {
      setBoardFormError(res.error);
      return;
    }
    addCustomAacBoard(res.board);
    setCustomBoardId(res.board.id);
    setBoardViewMode('tiles');
    setActiveCategory('custom');
    setActiveBoardId(res.board.id);
    setNewBoardName('');
    setNewBoardDesc('');
    setBoardFormError(null);
    setBoardModalOpen(false);
  };

  const activeCategoryMeta = AAC_CATEGORIES.find((c) => c.id === activeCategory);
  const boardHeadingLabel =
    boardViewMode === 'pinned'
      ? `PINNED (${prefs.pinnedTileIds.length})`
      : boardViewMode === 'saved'
      ? `SAVED SENTENCES (${prefs.savedSentences.length})`
      : activeCategory === 'all'
      ? 'HOME'
      : (activeCategoryMeta?.labels[language] || activeCategoryMeta?.labels.en || 'BOARD').toUpperCase();

  const isLargeOrSimple = prefs.aacButtonSize === 'lg' || prefs.simplifiedAacMode;
  const gridColsClass = isLargeOrSimple
    ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3'
    : prefs.aacButtonSize === 'sm'
    ? 'grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-6 gap-2'
    : 'grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 sm:gap-2.5';

  const tileHeightClass = isLargeOrSimple
    ? 'min-h-[146px] sm:min-h-[164px] p-3.5'
    : prefs.aacButtonSize === 'sm'
    ? 'min-h-[96px] p-2'
    : 'min-h-[116px] sm:min-h-[130px] p-2.5';

  const iconSizeClass = isLargeOrSimple
    ? 'w-14 h-14 sm:w-16 sm:h-16'
    : prefs.aacButtonSize === 'sm'
    ? 'w-9 h-9 sm:w-10 sm:h-10'
    : 'w-11 h-11 sm:w-14 sm:h-14';

  const bottomCategories = prefs.simplifiedAacMode
    ? AAC_CATEGORIES.filter((c) =>
        ['basic-needs', 'food-drink', 'pain', 'medical-needs', 'emergency'].includes(c.id)
      )
    : AAC_CATEGORIES;

  const frameClass = prefs.highContrastAac
    ? 'bg-black text-yellow-300'
    : 'bg-[#36271E] text-white';

  const topKeyClass = prefs.highContrastAac
    ? 'bg-black border-2 border-yellow-300 text-yellow-300 hover:bg-neutral-900'
    : 'bg-[#6A4D3B] hover:bg-[#7C5A46] border-2 border-[#231812] text-white shadow-sm';

  const canShowQuickTileActions =
    !prefs.simplifiedAacMode &&
    !prefs.switchScanningEnabled &&
    !prefs.dwellSelectEnabled &&
    prefs.tapDebounceMs === 0;

  return (
    <div
      data-testid="aac-tablet-board"
      className={`min-h-[calc(100vh-4rem)] flex flex-col justify-between select-none ${frameClass}`}
    >
      <div role="status" aria-live="polite" className="sr-only" data-testid="aac-live-status">
        {liveAnnouncement}
      </div>

      {/* TOP AAC COMMUNICATION BAR */}
      <div className="px-2.5 sm:px-4 pt-2.5 pb-1.5 flex flex-wrap sm:flex-nowrap items-stretch gap-2 sm:gap-2.5">
        {!prefs.simplifiedAacMode && (
          <button
            type="button"
            onClick={() => setKeyboardModalOpen(true)}
            aria-label="Open keyboard text entry"
            className={`order-2 flex-1 sm:order-1 sm:flex-none sm:w-[88px] shrink-0 rounded-xl flex flex-col items-center justify-center gap-1 min-h-[60px] sm:min-h-[82px] cursor-pointer transition-colors ${topKeyClass}`}
          >
            <Keyboard className="w-6 h-6 sm:w-8 sm:h-8" aria-hidden="true" />
            <span className="text-[11px] sm:text-xs font-bold leading-none">Keyboard</span>
          </button>
        )}

        {!prefs.simplifiedAacMode && (
          <button
            type="button"
            onClick={() => setVoiceModalOpen(true)}
            aria-label="Voice, pitch, and bilingual label settings"
            className={`order-3 flex-1 sm:order-2 sm:flex-none sm:w-[88px] shrink-0 rounded-xl flex flex-col items-center justify-center gap-1 min-h-[60px] sm:min-h-[82px] cursor-pointer transition-colors ${topKeyClass}`}
          >
            <Smile className="w-6 h-6 sm:w-8 sm:h-8 text-amber-300" aria-hidden="true" />
            <span className="text-[11px] sm:text-xs font-bold leading-none">Voice</span>
          </button>
        )}

        {/* LARGE WHITE MESSAGE WINDOW */}
        <div
          aria-label="Dynamic message builder"
          className={`order-1 basis-full sm:order-3 sm:basis-auto sm:flex-1 min-w-0 rounded-xl border-2 px-3 py-2 flex items-center justify-between gap-2 min-h-[68px] sm:min-h-[82px] ${
            prefs.highContrastAac
              ? 'bg-neutral-950 border-yellow-300 text-yellow-300'
              : 'bg-white border-[#1C1410] text-[#111827] shadow-inner'
          }`}
        >
          <div className="flex-1 min-w-0 flex items-center gap-2 overflow-x-auto py-0.5">
            {sentenceState.tokens.length === 0 ? (
              <span
                className={`text-sm sm:text-lg font-medium truncate ${
                  prefs.highContrastAac ? 'text-yellow-200/90' : 'text-[#475569]'
                }`}
              >
                {t.communication.sentencePlaceholder}
              </span>
            ) : (
              sentenceState.tokens.map((token, idx) => {
                const tokenLabel = token.labels[language] || token.labels.en;
                const isActiveSpoken = speakingTokenIdx === idx;
                return (
                  <div
                    key={`${token.id}-${idx}`}
                    className={`inline-flex items-center gap-1 rounded-lg border-2 px-1.5 py-1 shrink-0 transition-colors ${
                      isActiveSpoken
                        ? 'bg-[#eae2b7ff] text-[#0F172A] border-[#d62828ff] ring-2 ring-[#d62828ff]'
                        : prefs.highContrastAac
                        ? 'bg-yellow-300 text-black border-yellow-300'
                        : 'bg-[#F8FAFC] text-[#111827] border-[#CBD5E1]'
                    }`}
                  >
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setSentenceState((prev) => moveTokenInSentence(prev, idx, idx - 1))
                        }
                        aria-label={`Move "${tokenLabel}" left`}
                        className="p-1.5 rounded hover:bg-black/10 cursor-pointer min-h-[34px] min-w-[28px] flex items-center justify-center"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}

                    <AacPictogram
                      iconKey={token.iconKey}
                      highContrast={prefs.highContrastAac}
                      className="w-7 h-7 shrink-0"
                    />
                    <span className="text-sm sm:text-base font-bold px-1 whitespace-nowrap">
                      {tokenLabel}
                    </span>

                    {idx < sentenceState.tokens.length - 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setSentenceState((prev) => moveTokenInSentence(prev, idx, idx + 1))
                        }
                        aria-label={`Move "${tokenLabel}" right`}
                        className="p-1.5 rounded hover:bg-black/10 cursor-pointer min-h-[34px] min-w-[28px] flex items-center justify-center"
                      >
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setSentenceState((prev) => removeTokenAtIndex(prev, idx))}
                      aria-label={`Remove "${tokenLabel}" from message`}
                      className="p-1.5 rounded hover:bg-rose-600 hover:text-white cursor-pointer min-h-[34px] min-w-[28px] flex items-center justify-center"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Inline Sentence Builder Utilities */}
          {sentenceState.tokens.length > 0 && (
            <div className="flex items-center gap-1 shrink-0">
              {!prefs.simplifiedAacMode && (
                <>
                  <button
                    type="button"
                    onClick={() => handleSpeakFullSentence(0.75)}
                    aria-label="Speak sentence slowly at 0.75 speed"
                    title="Slow Replay (0.75×)"
                    data-testid="aac-slow-speak-button"
                    className={`hidden md:flex p-2 rounded-lg border cursor-pointer min-h-[44px] min-w-[44px] items-center justify-center ${
                      prefs.highContrastAac
                        ? 'border-yellow-300 text-yellow-300 hover:bg-neutral-900'
                        : 'border-[#CBD5E1] bg-[#F1F5F9] text-[#111827] hover:bg-[#E2E8F0]'
                    }`}
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  </button>

                  {speechState !== 'idle' && (
                    <button
                      type="button"
                      onClick={handleTogglePauseSpeech}
                      aria-label={speechState === 'paused' ? 'Resume speech' : 'Pause speech'}
                      title={speechState === 'paused' ? 'Resume speech' : 'Pause speech'}
                      className={`p-2 rounded-lg border cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center ${
                        prefs.highContrastAac
                          ? 'border-yellow-300 text-yellow-300 hover:bg-neutral-900'
                          : 'border-[#CBD5E1] bg-[#F1F5F9] text-[#111827] hover:bg-[#E2E8F0]'
                      }`}
                    >
                      {speechState === 'paused' ? (
                        <Play className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Pause className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleSaveSentencePreset}
                    aria-label="Save current sentence for quick reuse"
                    title="Save sentence preset"
                    data-testid="aac-save-sentence-button"
                    className={`hidden sm:flex p-2 rounded-lg border cursor-pointer min-h-[44px] min-w-[44px] items-center justify-center ${
                      prefs.highContrastAac
                        ? 'border-yellow-300 text-yellow-300 hover:bg-neutral-900'
                        : 'border-[#CBD5E1] bg-[#F1F5F9] text-[#d62828ff] hover:bg-[#E2E8F0]'
                    }`}
                  >
                    <BookmarkPlus className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={handleCopySentence}
                    aria-label="Copy message text"
                    title="Copy message"
                    className={`hidden lg:flex p-2 rounded-lg border cursor-pointer min-h-[44px] min-w-[44px] items-center justify-center ${
                      prefs.highContrastAac
                        ? 'border-yellow-300 text-yellow-300 hover:bg-neutral-900'
                        : 'border-[#CBD5E1] bg-[#F1F5F9] text-[#111827] hover:bg-[#E2E8F0]'
                    }`}
                  >
                    {copiedStrip ? (
                      <Check className="w-4 h-4 text-[#d62828ff]" aria-hidden="true" />
                    ) : (
                      <Copy className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() =>
                  setSentenceState((prev) => removeTokenAtIndex(prev, prev.tokens.length - 1))
                }
                aria-label="Delete last word"
                title="Delete last word"
                className={`p-2 rounded-lg border cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center ${
                  prefs.highContrastAac
                    ? 'border-yellow-300 text-yellow-300 hover:bg-neutral-900'
                    : 'border-[#CBD5E1] bg-[#F1F5F9] text-[#111827] hover:bg-[#E2E8F0]'
                }`}
              >
                <Delete className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setLargeDisplayOpen(true)}
                aria-label={t.communication.showLargeScreen}
                title={t.communication.showLargeScreen}
                data-testid="aac-fullscreen-display-button"
                className={`flex p-2 rounded-lg border cursor-pointer min-h-[44px] min-w-[44px] items-center justify-center ${
                  prefs.highContrastAac
                    ? 'border-yellow-300 text-yellow-300 hover:bg-neutral-900'
                    : 'border-[#CBD5E1] bg-[#F1F5F9] text-[#111827] hover:bg-[#E2E8F0]'
                }`}
              >
                <Maximize className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* PROMINENT SPEAK BUTTON */}
        <button
          type="button"
          onClick={() => handleSpeakFullSentence()}
          disabled={!formattedMessage}
          aria-label={t.common.speak}
          data-testid="aac-speak-button"
          data-scan-active={isScannedAction('speak') ? 'true' : undefined}
          className={`order-4 flex-1 sm:order-4 sm:flex-none sm:w-[92px] shrink-0 rounded-xl flex flex-col items-center justify-center gap-1 min-h-[60px] sm:min-h-[82px] font-bold transition-colors border-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
            prefs.highContrastAac
              ? 'bg-yellow-300 text-black border-yellow-300'
              : 'bg-[#15803D] hover:bg-[#166534] text-white border-[#0F3F21] shadow-sm'
          } ${isScannedAction('speak') ? 'ring-4 ring-yellow-300 ring-offset-2 ring-offset-[#36271E] scale-[1.03]' : ''}`}
        >
          <Volume2 className="w-6 h-6 sm:w-8 sm:h-8" aria-hidden="true" />
          <span className="text-[11px] sm:text-xs leading-none">{t.common.speak}</span>
        </button>

        {/* MENU BUTTON */}
        <button
          type="button"
          onClick={() => setMenuModalOpen(true)}
          aria-label="Open board settings and accessibility profiles"
          data-testid="aac-menu-button"
          className={`order-5 flex-1 sm:order-5 sm:flex-none sm:w-[88px] shrink-0 rounded-xl flex flex-col items-center justify-center gap-1 min-h-[60px] sm:min-h-[82px] cursor-pointer transition-colors ${topKeyClass}`}
        >
          <Menu className="w-6 h-6 sm:w-8 sm:h-8" aria-hidden="true" />
          <span className="text-[11px] sm:text-xs font-bold leading-none">Menu</span>
        </button>
      </div>

      {/* BOARD LOCATION HEADER + BOARD QUICK VIEWS */}
      <div className="px-2.5 sm:px-4 pb-1.5 flex flex-wrap items-center justify-between gap-2">
        <h1
          data-testid="aac-board-title"
          className={`text-xs sm:text-sm font-bold tracking-widest uppercase border-b pb-0.5 ${
            prefs.highContrastAac
              ? 'text-yellow-300 border-yellow-300'
              : 'text-[#F3EAE3] border-[#9E8473]'
          }`}
        >
          {boardHeadingLabel}
          {boardViewMode !== 'saved' && totalPages > 1 ? ` · ${safePageIndex + 1}/${totalPages}` : ''}
        </h1>

        {!prefs.simplifiedAacMode && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setBoardViewMode('tiles')}
              aria-pressed={boardViewMode === 'tiles'}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer min-h-[32px] ${
                boardViewMode === 'tiles'
                  ? 'bg-white text-[#111827]'
                  : 'bg-[#4B372B] text-[#E5D7CE] hover:bg-[#5E4537]'
              }`}
            >
              Board
            </button>
            <button
              type="button"
              onClick={() => setBoardViewMode('pinned')}
              aria-pressed={boardViewMode === 'pinned'}
              data-testid="aac-view-pinned"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer min-h-[32px] ${
                boardViewMode === 'pinned'
                  ? 'bg-white text-[#111827]'
                  : 'bg-[#4B372B] text-[#E5D7CE] hover:bg-[#5E4537]'
              }`}
            >
              <Star className="w-3 h-3" aria-hidden="true" />
              <span>Pinned ({prefs.pinnedTileIds.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setBoardViewMode('saved')}
              aria-pressed={boardViewMode === 'saved'}
              data-testid="aac-view-saved"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer min-h-[32px] ${
                boardViewMode === 'saved'
                  ? 'bg-white text-[#111827]'
                  : 'bg-[#4B372B] text-[#E5D7CE] hover:bg-[#5E4537]'
              }`}
            >
              <BookmarkCheck className="w-3 h-3" aria-hidden="true" />
              <span>Saved ({prefs.savedSentences.length})</span>
            </button>
          </div>
        )}
      </div>

      {/* QUICK SENTENCE MODIFIERS STRIP */}
      {!prefs.simplifiedAacMode && boardViewMode === 'tiles' && (
        <div
          aria-label="Quick sentence modifiers"
          className="px-2.5 sm:px-4 pb-1.5 flex items-center gap-1.5 overflow-x-auto"
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#D6C7BD] shrink-0 mr-1">
            Starters:
          </span>
          {QUICK_MODIFIER_TILES.map((mod) => {
            const label = mod.labels[language] || mod.labels.en;
            return (
              <button
                key={mod.id}
                type="button"
                data-testid={`aac-modifier-${mod.id}`}
                onClick={() => handleTileSelect(mod)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-bold shrink-0 cursor-pointer min-h-[34px] transition-colors ${
                  prefs.highContrastAac
                    ? 'bg-black text-yellow-300 border-yellow-300 hover:bg-neutral-900'
                    : 'bg-[#5A4031] hover:bg-[#6D4F3D] text-white border-[#231812]'
                }`}
              >
                + {label}
              </button>
            );
          })}
        </div>
      )}

      {/* CONSTRUCTED SENTENCE PREVIEW + SPEECH / SCAN STATUS */}
      {(formattedMessage || speechBanner || prefs.switchScanningEnabled) && (
        <div className="px-2.5 sm:px-4 pb-2 space-y-1.5">
          {formattedMessage && (
            <div
              data-testid="aac-constructed-message"
              className={`rounded-lg px-3 py-1.5 text-center space-y-0.5 ${
                prefs.highContrastAac
                  ? 'bg-neutral-950 text-yellow-300 border border-yellow-300/60'
                  : 'bg-[#261B15] text-[#F8FAFC] border border-white/10'
              }`}
            >
              <div className="text-base sm:text-lg font-bold tracking-tight">
                {formattedMessage}
              </div>
              {secondaryMessage && (
                <div className="text-xs sm:text-sm text-[#99F6E4]">
                  {secondaryMessage}
                </div>
              )}
            </div>
          )}

          {speechBanner && (
            <div
              role="status"
              className="rounded-lg bg-amber-950/90 border border-amber-400/50 text-amber-100 px-3 py-2 text-xs sm:text-sm flex items-center justify-between gap-3"
            >
              <span>{speechBanner}</span>
              <button
                type="button"
                onClick={() => setSpeechBanner(null)}
                className="font-bold underline cursor-pointer shrink-0 min-h-[32px] px-2"
              >
                Dismiss
              </button>
            </div>
          )}

          {prefs.switchScanningEnabled && (
            <div
              data-testid="aac-switch-banner"
              className="rounded-xl bg-[#d62828ff] text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2"
            >
              <span className="text-sm font-bold">
                Switch Scanning ({safeScanIndex + 1}/{Math.max(1, scanTargets.length)})
                {activeScanTarget ? ` · ${activeScanTarget.label}` : ''} —{' '}
                {prefs.switchScanMode === 'step'
                  ? 'Press ArrowRight / Step Next, then Space / Switch Select'
                  : 'Press Space or tap Switch Select'}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {prefs.switchScanMode === 'step' ? (
                  <button
                    type="button"
                    data-testid="aac-switch-step"
                    onClick={handleStepSwitch}
                    className="px-3.5 py-1.5 rounded-lg bg-black/30 hover:bg-black/45 text-xs font-bold cursor-pointer min-h-[36px]"
                  >
                    Step Next
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setScanPaused((p) => !p)}
                    className="px-3 py-1.5 rounded-lg bg-black/30 hover:bg-black/45 text-xs font-bold cursor-pointer min-h-[36px]"
                  >
                    {scanPaused ? 'Resume' : 'Pause'}
                  </button>
                )}
                <button
                  type="button"
                  data-testid="aac-switch-select"
                  onClick={triggerSwitchSelection}
                  className="px-4 py-1.5 rounded-lg bg-white text-[#003049ff] text-xs font-bold cursor-pointer min-h-[36px]"
                >
                  Switch Select
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* CUSTOM BOARDS SUB-BAR (ONLY WHEN CUSTOM TAB IS ACTIVE) */}
      {boardViewMode === 'tiles' && activeCategory === 'custom' && (
        <div className="px-2.5 sm:px-4 pb-2">
          <div className="rounded-xl bg-[#4B372B] border border-white/15 p-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveBoardId('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer min-h-[38px] ${
                  activeBoardId === 'all'
                    ? 'bg-white text-[#111827]'
                    : 'bg-[#36271E] text-[#E5D7CE] hover:bg-[#5E4537]'
                }`}
              >
                All Saved ({prefs.customAacTiles.length})
              </button>
              {prefs.customAacBoards.map((board) => (
                <div key={board.id} className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setActiveBoardId(board.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer min-h-[38px] ${
                      activeBoardId === board.id
                        ? 'bg-white text-[#111827]'
                        : 'bg-[#36271E] text-[#E5D7CE] hover:bg-[#5E4537]'
                    }`}
                  >
                    {board.name}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditBoardModal(board.id)}
                    aria-label={`Rename board "${board.name}"`}
                    className="p-2 rounded-lg bg-[#36271E] text-[#E5D7CE] hover:bg-[#5E4537] cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  {prefs.customAacBoards.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        removeCustomAacBoard(board.id);
                        if (activeBoardId === board.id) setActiveBoardId('all');
                      }}
                      aria-label={`Delete board "${board.name}"`}
                      className="p-2 rounded-lg bg-rose-950/70 text-rose-200 hover:bg-rose-800 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={openCreateBoardModal}
                className="px-3 py-1.5 rounded-lg bg-[#6A4D3B] hover:bg-[#7C5A46] text-white text-xs font-bold cursor-pointer min-h-[38px]"
              >
                + New Board
              </button>
              <button
                type="button"
                onClick={openCreateCustomTileModal}
                className="px-3 py-1.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold cursor-pointer min-h-[38px]"
              >
                + Add Phrase
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MAIN CORE WORKSPACE */}
      <div className="flex-1 px-2.5 sm:px-4 pb-2 flex flex-col lg:flex-row gap-2.5">
        <div className="flex-1 min-w-0 flex flex-col">
          {boardViewMode === 'saved' ? (
            prefs.savedSentences.length === 0 ? (
              <div className="flex-1 rounded-xl border-2 border-dashed border-white/25 bg-[#2A1E17] p-8 flex flex-col items-center justify-center text-center gap-3 min-h-[280px]">
                <p className="text-lg font-bold text-white">No saved sentences yet</p>
                <p className="text-sm text-[#D6C7BD] max-w-md">
                  Build a multi-symbol sentence in the top strip and tap Save to store it offline for 1-tap speaking.
                </p>
              </div>
            ) : (
              <section
                aria-label="Saved offline sentences"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 content-start"
                data-testid="aac-saved-sentences-list"
              >
                {prefs.savedSentences.map((saved) => {
                  const text = formatSentenceText(saved.tokens, language) || saved.label;
                  return (
                    <div
                      key={saved.id}
                      className="rounded-xl border-2 border-[#1F2937] bg-white text-[#111827] p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="text-xs font-mono text-[#475569]">
                          {saved.tokens.length} symbols · Saved offline
                        </div>
                        <div className="text-base font-bold leading-snug">{text}</div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSentenceState((prev) => appendTilesToSentence(prev, saved.tokens));
                            setBoardViewMode('tiles');
                          }}
                          className="px-3 py-2 rounded-lg bg-[#d62828ff] text-white text-xs font-bold cursor-pointer min-h-[38px]"
                        >
                          Load to Strip
                        </button>
                        <button
                          type="button"
                          onClick={() => speakMessageText(text)}
                          aria-label={`Speak saved sentence "${text}"`}
                          className="px-3 py-2 rounded-lg bg-[#15803D] text-white text-xs font-bold cursor-pointer min-h-[38px]"
                        >
                          Speak
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSavedSentence(saved.id)}
                          aria-label={`Delete saved sentence "${text}"`}
                          className="p-2 rounded-lg border border-rose-300 text-rose-700 hover:bg-rose-50 cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center ml-auto"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </section>
            )
          ) : visibleTiles.length === 0 ? (
            <div className="flex-1 rounded-xl border-2 border-dashed border-white/25 bg-[#2A1E17] p-8 flex flex-col items-center justify-center text-center gap-3 min-h-[280px]">
              <p className="text-lg font-bold text-white">
                {boardViewMode === 'pinned'
                  ? 'No pinned symbols yet'
                  : 'No saved phrases in this board yet'}
              </p>
              <p className="text-sm text-[#D6C7BD] max-w-md">
                {boardViewMode === 'pinned'
                  ? 'Tap the star icon on any communication tile to pin it here for instant access.'
                  : 'Add your own personalised phrases and symbols so they remain ready offline on this device.'}
              </p>
              {boardViewMode !== 'pinned' && (
                <Button variant="primary" size="lg" onClick={openCreateCustomTileModal}>
                  <MessageSquarePlus className="w-5 h-5" aria-hidden="true" />
                  <span>{t.communication.addCustomTile}</span>
                </Button>
              )}
            </div>
          ) : (
            <section
              aria-label="Symbol communication tiles"
              className={`grid ${gridColsClass} flex-1 content-start`}
            >
              {visibleTiles.map((tile, idx) => {
                const catMeta = AAC_CATEGORIES.find((c) => c.id === tile.categoryId);
                const label = tile.labels[language] || tile.labels.en;
                const secondaryLabel =
                  prefs.showSecondaryLanguageLabels && prefs.secondaryLanguage !== language
                    ? tile.labels[prefs.secondaryLanguage]
                    : null;
                const accessibleLabel = getTileAccessibleLabel(tile, language);
                const isPinned = prefs.pinnedTileIds.includes(tile.id);
                const isScanned =
                  prefs.switchScanningEnabled &&
                  activeScanTarget?.kind === 'tile' &&
                  activeScanTarget.tileIndex === idx;
                const isDwelling = prefs.dwellSelectEnabled && dwellTileId === tile.id;

                return (
                  <div key={tile.id} className="relative">
                    <button
                      ref={(el) => {
                        tileRefs.current[idx] = el;
                      }}
                      type="button"
                      data-testid={`aac-tile-${tile.id}`}
                      data-scan-active={isScanned ? 'true' : undefined}
                      data-dwelling={isDwelling ? 'true' : undefined}
                      aria-label={accessibleLabel}
                      onClick={() => {
                        cancelDwellTimer();
                        handleTileSelect(tile);
                      }}
                      onPointerEnter={() => startDwellTimer(tile)}
                      onPointerLeave={cancelDwellTimer}
                      onPointerCancel={cancelDwellTimer}
                      onKeyDown={(e) => handleTileGridKeyDown(e, idx)}
                      className={`relative w-full h-full rounded-xl border-2 flex flex-col items-center justify-between gap-1 transition-transform active:scale-[0.97] cursor-pointer overflow-hidden ${tileHeightClass} ${
                        prefs.highContrastAac
                          ? 'bg-black text-yellow-300 border-yellow-300 hover:bg-neutral-900'
                          : catMeta?.boardTileClass ?? 'bg-white border-[#1F2937] text-[#111827]'
                      } ${
                        isScanned
                          ? 'ring-4 ring-yellow-300 ring-offset-2 ring-offset-[#36271E] scale-[1.02]'
                          : ''
                      } ${
                        isDwelling
                          ? 'ring-4 ring-[#d62828ff] dark:ring-yellow-300 scale-[1.01]'
                          : ''
                      }`}
                    >
                      <div className="w-full flex items-center justify-between min-h-[18px]">
                        {prefs.keyboardAacMode && !prefs.switchScanningEnabled && idx < 9 ? (
                          <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded bg-black/10">
                            {idx + 1}
                          </span>
                        ) : (
                          <span />
                        )}
                      </div>

                      <div className="flex-1 flex items-center justify-center py-0.5">
                        <AacPictogram
                          iconKey={tile.iconKey}
                          highContrast={prefs.highContrastAac}
                          className={iconSizeClass}
                        />
                      </div>

                      <div className="w-full text-center space-y-0.5">
                        <span
                          className={`block font-bold leading-tight line-clamp-2 ${
                            isLargeOrSimple ? 'text-base sm:text-lg' : 'text-xs sm:text-sm'
                          }`}
                        >
                          {label}
                        </span>
                        {secondaryLabel && (
                          <span className="block text-[11px] font-medium opacity-80 line-clamp-1">
                            {secondaryLabel}
                          </span>
                        )}
                      </div>

                      {isDwelling && (
                        <span
                          aria-hidden="true"
                          data-testid="aac-dwell-indicator"
                          className="absolute bottom-0 inset-x-0 h-2 bg-[#d62828ff] dark:bg-yellow-300 animate-pulse"
                        />
                      )}
                    </button>

                    {/* Quick Speak Icon Corner */}
                    {tile.speakable !== false && canShowQuickTileActions && (
                      <button
                        type="button"
                        onClick={() => {
                          const spoken = tile.spokenPhrase[language] || label;
                          speakMessageText(spoken);
                        }}
                        aria-label={`Speak "${label}" aloud`}
                        className={`absolute top-1.5 right-1.5 p-1.5 rounded-lg border cursor-pointer min-h-[28px] min-w-[28px] flex items-center justify-center ${
                          prefs.highContrastAac
                            ? 'bg-yellow-300 text-black border-yellow-300'
                            : 'bg-white/90 text-[#111827] border-black/20 hover:bg-white'
                        }`}
                      >
                        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}

                    {/* Pin / Favorite Corner Toggle (for core tiles when quick actions enabled) */}
                    {!tile.isCustom && canShowQuickTileActions && (
                      <button
                        type="button"
                        onClick={() => togglePinnedTileId(tile.id)}
                        aria-label={isPinned ? `Unpin "${label}"` : `Pin "${label}"`}
                        aria-pressed={isPinned}
                        className={`absolute top-1.5 right-9 p-1 rounded-lg border cursor-pointer min-h-[28px] min-w-[28px] flex items-center justify-center ${
                          isPinned
                            ? 'bg-amber-300 text-[#111827] border-amber-700'
                            : 'bg-white/80 text-[#475569] border-black/15 hover:bg-white'
                        }`}
                      >
                        <Star
                          className={`w-3.5 h-3.5 ${isPinned ? 'fill-current' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    )}

                    {tile.isCustom && (
                      <div className="absolute top-1.5 left-1.5 flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditCustomTileModal(tile)}
                          aria-label={`Edit custom tile "${label}"`}
                          className="p-1.5 rounded-lg bg-white/95 text-[#003049ff] border border-slate-300 min-w-[30px] min-h-[30px] flex items-center justify-center cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeCustomAacTile(tile.id)}
                          aria-label={`Delete custom tile "${label}"`}
                          className="p-1.5 rounded-lg bg-white/95 text-rose-700 border border-rose-300 min-w-[30px] min-h-[30px] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
          )}
        </div>

        {/* RIGHT UTILITY RAIL */}
        <aside
          aria-label="Board utility controls"
          className="grid grid-cols-4 sm:grid-cols-8 lg:grid-cols-1 lg:w-[98px] shrink-0 gap-2"
        >
          {!prefs.simplifiedAacMode && (
            <button
              type="button"
              data-scan-active={isScannedAction('undo') ? 'true' : undefined}
              onClick={() => {
                if (boardViewMode !== 'tiles') {
                  setBoardViewMode('tiles');
                } else if (activeCategory !== 'all') {
                  setActiveCategory('all');
                } else {
                  setSentenceState((prev) => undoSentenceChange(prev));
                }
              }}
              className={`rounded-xl min-h-[64px] lg:min-h-[68px] flex flex-col items-center justify-center gap-1 p-1.5 cursor-pointer transition-colors ${topKeyClass} ${
                isScannedAction('undo') ? 'ring-4 ring-yellow-300 ring-offset-2 ring-offset-[#36271E]' : ''
              }`}
            >
              <Undo2 className="w-6 h-6" aria-hidden="true" />
              <span className="text-[11px] font-bold leading-none">
                {activeCategory !== 'all' || boardViewMode !== 'tiles' ? 'Go back' : t.common.undo}
              </span>
            </button>
          )}

          <button
            type="button"
            data-scan-active={isScannedAction('home') ? 'true' : undefined}
            onClick={() => {
              setBoardViewMode('tiles');
              setActiveCategory('all');
              setPageIndex(0);
            }}
            className={`rounded-xl min-h-[64px] lg:min-h-[68px] flex flex-col items-center justify-center gap-1 p-1.5 cursor-pointer transition-colors ${topKeyClass} ${
              isScannedAction('home') ? 'ring-4 ring-yellow-300 ring-offset-2 ring-offset-[#36271E]' : ''
            }`}
          >
            <Home className="w-6 h-6" aria-hidden="true" />
            <span className="text-[11px] font-bold leading-none">Home</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/communication/body-map')}
            className={`rounded-xl min-h-[64px] lg:min-h-[68px] flex flex-col items-center justify-center gap-1 p-1.5 cursor-pointer transition-colors ${
              prefs.highContrastAac
                ? 'bg-black border-2 border-yellow-300 text-yellow-300'
                : 'bg-[#d62828ff] hover:bg-[#003049ff] border-2 border-[#08332E] text-white'
            }`}
          >
            <AacPictogram
              iconKey="body-map"
              highContrast={prefs.highContrastAac}
              className="w-6 h-6"
            />
            <span className="text-[11px] font-bold leading-none">Body Map</span>
          </button>

          {!prefs.simplifiedAacMode && (
            <>
              <button
                type="button"
                onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
                disabled={safePageIndex <= 0}
                className={`rounded-xl min-h-[64px] lg:min-h-[68px] flex flex-col items-center justify-center gap-1 p-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-colors ${topKeyClass}`}
              >
                <ChevronLeft className="w-6 h-6" aria-hidden="true" />
                <span className="text-[11px] font-bold leading-none">Previous</span>
              </button>

              <button
                type="button"
                onClick={() => setPageIndex((p) => Math.min(totalPages - 1, p + 1))}
                disabled={safePageIndex >= totalPages - 1}
                className={`rounded-xl min-h-[64px] lg:min-h-[68px] flex flex-col items-center justify-center gap-1 p-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-colors ${topKeyClass}`}
              >
                <ChevronRight className="w-6 h-6" aria-hidden="true" />
                <span className="text-[11px] font-bold leading-none">Next</span>
              </button>
            </>
          )}

          <button
            type="button"
            data-scan-active={isScannedAction('clear') ? 'true' : undefined}
            onClick={() => {
              handleStopSpeech();
              setSentenceState((prev) => clearSentence(prev));
              setSpeechBanner(null);
            }}
            disabled={sentenceState.tokens.length === 0 && speechState === 'idle'}
            className={`rounded-xl min-h-[64px] lg:min-h-[68px] flex flex-col items-center justify-center gap-1 p-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-colors ${topKeyClass} ${
              isScannedAction('clear') ? 'ring-4 ring-yellow-300 ring-offset-2 ring-offset-[#36271E]' : ''
            }`}
          >
            <VolumeX className="w-6 h-6" aria-hidden="true" />
            <span className="text-[11px] font-bold leading-none">{t.common.clear}</span>
          </button>

          {!prefs.simplifiedAacMode && (
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              className={`rounded-xl min-h-[64px] lg:min-h-[68px] flex flex-col items-center justify-center gap-1 p-1.5 cursor-pointer transition-colors ${topKeyClass}`}
            >
              <Search className="w-6 h-6" aria-hidden="true" />
              <span className="text-[11px] font-bold leading-none">Search</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleUrgentAlert}
            className={`rounded-xl min-h-[64px] lg:min-h-[72px] flex flex-col items-center justify-center gap-1 p-1.5 cursor-pointer border-2 transition-colors ${
              prefs.highContrastAac
                ? 'bg-yellow-300 text-black border-yellow-300'
                : 'bg-[#B91C1C] hover:bg-[#991B1B] text-white border-[#450A0A]'
            }`}
          >
            <Siren className="w-6 h-6" aria-hidden="true" />
            <span className="text-[11px] font-bold leading-none">Alert</span>
          </button>
        </aside>
      </div>

      {/* BOTTOM WHITE CATEGORY FOLDER BAR */}
      <div
        role="tablist"
        aria-label="Communication categories"
        className={`px-2.5 sm:px-4 pb-3 pt-1 grid gap-2 ${
          prefs.simplifiedAacMode
            ? 'grid-cols-3 sm:grid-cols-6'
            : 'grid-cols-5 lg:grid-cols-10'
        }`}
      >
        <button
          ref={(el) => {
            tabRefs.current[0] = el;
          }}
          type="button"
          role="tab"
          aria-selected={boardViewMode === 'tiles' && activeCategory === 'all'}
          tabIndex={activeCategory === 'all' ? 0 : -1}
          onClick={() => {
            setBoardViewMode('tiles');
            setActiveCategory('all');
          }}
          onKeyDown={(e) => {
            const count = 1 + bottomCategories.length;
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              setBoardViewMode('tiles');
              setActiveCategory(bottomCategories[0]?.id ?? 'all');
              tabRefs.current[1 % count]?.focus();
            } else if (e.key === 'ArrowLeft' || e.key === 'End') {
              e.preventDefault();
              const lastIdx = count - 1;
              const lastCat = bottomCategories[lastIdx - 1];
              setBoardViewMode('tiles');
              if (lastCat) setActiveCategory(lastCat.id);
              tabRefs.current[lastIdx]?.focus();
            }
          }}
          className={`rounded-xl border-2 px-2 py-2 flex flex-col items-center justify-center gap-1 min-h-[76px] sm:min-h-[84px] cursor-pointer transition-all ${
            prefs.highContrastAac
              ? activeCategory === 'all' && boardViewMode === 'tiles'
                ? 'bg-yellow-300 text-black border-yellow-300'
                : 'bg-black text-yellow-300 border-yellow-300'
              : activeCategory === 'all' && boardViewMode === 'tiles'
              ? 'bg-[#eae2b7ff] text-[#0F172A] border-[#d62828ff] ring-2 ring-[#d62828ff]'
              : 'bg-white text-[#111827] border-[#1F2937] hover:bg-[#F8FAFC]'
          }`}
        >
          <AacPictogram
            iconKey="home"
            highContrast={prefs.highContrastAac}
            className="w-8 h-8 sm:w-9 sm:h-9"
          />
          <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-tight leading-none truncate max-w-full">
            All Core
          </span>
        </button>

        {bottomCategories.map((cat, catIdx) => {
          const active = boardViewMode === 'tiles' && activeCategory === cat.id;
          const shortLabel = cat.shortLabels[language] || cat.shortLabels.en;
          const tabIndexPos = catIdx + 1;
          return (
            <button
              key={cat.id}
              ref={(el) => {
                tabRefs.current[tabIndexPos] = el;
              }}
              type="button"
              role="tab"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              aria-label={cat.labels[language] || cat.labels.en}
              onClick={() => {
                setBoardViewMode('tiles');
                setActiveCategory(cat.id);
              }}
              onKeyDown={(e) => {
                const count = 1 + bottomCategories.length;
                let targetIdx: number | null = null;
                if (e.key === 'ArrowRight') targetIdx = (tabIndexPos + 1) % count;
                else if (e.key === 'ArrowLeft') targetIdx = (tabIndexPos - 1 + count) % count;
                else if (e.key === 'Home') targetIdx = 0;
                else if (e.key === 'End') targetIdx = count - 1;
                if (targetIdx !== null) {
                  e.preventDefault();
                  setBoardViewMode('tiles');
                  if (targetIdx === 0) setActiveCategory('all');
                  else setActiveCategory(bottomCategories[targetIdx - 1].id);
                  tabRefs.current[targetIdx]?.focus();
                }
              }}
              className={`rounded-xl border-2 px-2 py-2 flex flex-col items-center justify-center gap-1 min-h-[76px] sm:min-h-[84px] cursor-pointer transition-all ${
                prefs.highContrastAac
                  ? active
                    ? 'bg-yellow-300 text-black border-yellow-300'
                    : 'bg-black text-yellow-300 border-yellow-300'
                  : active
                  ? 'bg-[#eae2b7ff] text-[#0F172A] border-[#d62828ff] ring-2 ring-[#d62828ff]'
                  : 'bg-white text-[#111827] border-[#1F2937] hover:bg-[#F8FAFC]'
              }`}
            >
              <AacPictogram
                iconKey={cat.iconKey}
                highContrast={prefs.highContrastAac}
                className="w-8 h-8 sm:w-9 sm:h-9"
              />
              <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-tight leading-none truncate max-w-full">
                {shortLabel}
              </span>
            </button>
          );
        })}
      </div>

      {/* MENU MODAL */}
      <ModalDialog
        open={menuModalOpen}
        onClose={() => setMenuModalOpen(false)}
        title="Board Settings & Accessibility Profiles"
      >
        <div className="space-y-5 max-h-[75vh] overflow-y-auto pr-1">
          <AccessibilityProfileBar
            isScanningPaused={scanPaused}
            onToggleScanPause={() => setScanPaused((p) => !p)}
            onTriggerSwitch={triggerSwitchSelection}
            onStepSwitch={handleStepSwitch}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                setMenuModalOpen(false);
                openCreateCustomTileModal();
              }}
            >
              <MessageSquarePlus className="w-4 h-4 text-[#d62828ff]" aria-hidden="true" />
              <span>{t.communication.addCustomTile}</span>
            </Button>

            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                setMenuModalOpen(false);
                openCreateBoardModal();
              }}
            >
              <FolderPlus className="w-4 h-4 text-[#d62828ff]" aria-hidden="true" />
              <span>{t.communication.addCustomBoard}</span>
            </Button>

            {formattedMessage && (
              <Button
                variant="primary"
                size="md"
                onClick={() => {
                  handleSaveSentencePreset();
                  setMenuModalOpen(false);
                }}
              >
                <BookmarkPlus className="w-4 h-4" aria-hidden="true" />
                <span>Save Current Message</span>
              </Button>
            )}

            <Button
              variant="navy"
              size="md"
              onClick={() => {
                setMenuModalOpen(false);
                navigate('/communication/body-map');
              }}
            >
              <span>{t.communication.openBodyMap}</span>
            </Button>
          </div>

          {prefs.recentAacPhrases.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#64748B] dark:text-[#9FB1C5]">
                Recent Spoken Phrases
              </div>
              <div className="flex flex-wrap gap-2">
                {prefs.recentAacPhrases.slice(0, 6).map((phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => speakMessageText(phrase)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#162B43] text-xs font-semibold hover:border-[#d62828ff] cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-[#d62828ff]" aria-hidden="true" />
                    <span className="max-w-[240px] truncate">{phrase}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </ModalDialog>

      {/* VOICE, PITCH & BILINGUAL LABELS MODAL */}
      <ModalDialog
        open={voiceModalOpen}
        onClose={() => setVoiceModalOpen(false)}
        title={t.communication.voiceDiagnosticTitle}
      >
        <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
          <InfoPanel
            title={voiceDiag.hasVoiceForLanguage ? 'Voice Ready' : 'Visual Fallback Active'}
            tone={voiceDiag.hasVoiceForLanguage ? 'info' : 'warning'}
          >
            {voiceDiag.hasVoiceForLanguage
              ? `${t.communication.voiceAvailable} (${voiceDiag.matchedVoiceName} · ${voiceDiag.matchedVoiceLang})`
              : t.communication.voiceUnavailable}
          </InfoPanel>

          {voiceDiag.voicesForLanguage.length > 0 && (
            <div className="space-y-1.5">
              <label htmlFor="modal-voice-select" className="block text-sm font-semibold">
                Preferred Voice ({language.toUpperCase()})
              </label>
              <select
                id="modal-voice-select"
                value={prefs.preferredVoices[language] ?? ''}
                onChange={(e) => setPreferredVoice(language, e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] dark:border-[#1F354D] bg-white dark:bg-[#003049ff] px-3 py-2 text-xs min-h-[40px]"
              >
                <option value="">Auto-select best available voice</option>
                {voiceDiag.voicesForLanguage.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-2">
            <span className="block text-sm font-semibold">Speech Speed</span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { rate: 0.75, label: 'Slow (0.75×)' },
                { rate: 0.95, label: 'Natural (0.95×)' },
                { rate: 1.15, label: 'Brisk (1.15×)' },
              ].map((opt) => (
                <button
                  key={opt.rate}
                  type="button"
                  onClick={() => setSpeechRate(opt.rate)}
                  aria-pressed={prefs.speechRate === opt.rate}
                  className={`py-2.5 px-3 rounded-lg border text-xs font-bold cursor-pointer min-h-[40px] ${
                    prefs.speechRate === opt.rate
                      ? 'bg-[#d62828ff] text-white border-[#d62828ff]'
                      : 'bg-[#eae2b7ff] dark:bg-[#162B43] border-[#CBD5E1] dark:border-[#1F354D]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-semibold">Voice Pitch</span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { pitch: 0.85, label: 'Calm Low' },
                { pitch: 1.0, label: 'Standard' },
                { pitch: 1.15, label: 'Bright' },
              ].map((opt) => (
                <button
                  key={opt.pitch}
                  type="button"
                  onClick={() => setSpeechPitch(opt.pitch)}
                  aria-pressed={prefs.speechPitch === opt.pitch}
                  className={`py-2.5 px-3 rounded-lg border text-xs font-bold cursor-pointer min-h-[40px] ${
                    prefs.speechPitch === opt.pitch
                      ? 'bg-[#d62828ff] text-white border-[#d62828ff]'
                      : 'bg-[#eae2b7ff] dark:bg-[#162B43] border-[#CBD5E1] dark:border-[#1F354D]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-sm font-medium cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={prefs.autoSpeakOnTap}
              onChange={(e) => setAutoSpeakOnTap(e.target.checked)}
              className="w-5 h-5 accent-[#d62828ff]"
            />
            <span>{t.communication.autoSpeak}</span>
          </label>

          <div className="pt-2 border-t border-[#E3EAF0] dark:border-[#1F354D] space-y-2">
            <label className="flex items-center gap-2.5 text-sm font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={prefs.showSecondaryLanguageLabels}
                onChange={(e) => setShowSecondaryLanguageLabels(e.target.checked)}
                data-testid="aac-bilingual-toggle"
                className="w-5 h-5 accent-[#d62828ff]"
              />
              <span>Show bilingual subtitle on tiles &amp; caregiver card</span>
            </label>
            {prefs.showSecondaryLanguageLabels && (
              <select
                aria-label="Secondary tile subtitle language"
                value={prefs.secondaryLanguage}
                onChange={(e) => setSecondaryLanguage(e.target.value as LanguageCode)}
                className="w-full rounded-lg border border-[#CBD5E1] dark:border-[#1F354D] bg-white dark:bg-[#003049ff] px-3 py-2 text-xs min-h-[38px]"
              >
                <option value="en">English subtitle</option>
                <option value="si">Sinhala subtitle (සිංහල)</option>
                <option value="ta">Tamil subtitle (தமிழ்)</option>
              </select>
            )}
          </div>
        </div>
      </ModalDialog>

      {/* KEYBOARD QUICK-TYPE MODAL */}
      <ModalDialog
        open={keyboardModalOpen}
        onClose={() => setKeyboardModalOpen(false)}
        title="Type a Message or Word"
      >
        <form onSubmit={(e) => handleQuickTypeSubmit(e, true)} className="space-y-4">
          <TextInput
            id="quick-type-input"
            label="Type custom text to add to your sentence strip"
            placeholder="Type your message here..."
            value={quickTypeText}
            onChange={(e) => setQuickTypeText(e.target.value)}
            autoFocus
          />
          <p className="text-xs text-[#475569] dark:text-[#A7B8CA]">
            Tip: With Keyboard Keys enabled, press keys 1–9 on your board to select symbols, Backspace to remove the last word, and S to speak.
          </p>
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={(e) => handleQuickTypeSubmit(e, false)}
            >
              Add to Strip
            </Button>
            <Button type="submit" variant="primary">
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>Add &amp; Speak</span>
            </Button>
          </div>
        </form>
      </ModalDialog>

      {/* SYMBOL SEARCH MODAL */}
      <ModalDialog
        open={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        title="Find Symbol or Phrase"
      >
        <div className="space-y-4">
          <TextInput
            id="aac-search-input"
            label="Search English, Sinhala, or Tamil phrases"
            placeholder="e.g., water, වතුර, தண்ணீர், doctor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoFocus
          />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[320px] overflow-y-auto">
            {searchResults.map((tile) => {
              const catMeta = AAC_CATEGORIES.find((c) => c.id === tile.categoryId);
              const label = tile.labels[language] || tile.labels.en;
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => {
                    handleTileSelect(tile);
                    setSearchModalOpen(false);
                  }}
                  className={`p-3 rounded-xl border-2 flex flex-col items-center justify-center gap-1.5 min-h-[96px] cursor-pointer ${
                    catMeta?.boardTileClass ?? 'bg-white border-[#1F2937] text-[#111827]'
                  }`}
                >
                  <AacPictogram iconKey={tile.iconKey} className="w-10 h-10" />
                  <span className="text-xs font-bold text-center leading-tight">{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </ModalDialog>

      {/* FULL-SCREEN CAREGIVER DISPLAY MODAL */}
      {largeDisplayOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full screen message display"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#003049ff] text-white p-6 sm:p-12"
        >
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-semibold text-[#f77f00ff]">
              JeevaVoice Clear Display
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
            <p className="text-3xl sm:text-5xl lg:text-6xl font-bold leading-tight text-balance">
              {formattedMessage}
            </p>
            {secondaryMessage && (
              <p className="text-xl sm:text-2xl font-medium text-[#99F6E4]">
                {secondaryMessage}
              </p>
            )}
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Button variant="primary" size="lg" onClick={() => handleSpeakFullSentence()}>
              <Volume2 className="w-5 h-5" aria-hidden="true" />
              <span>{t.common.speak}</span>
            </Button>
            <Button variant="secondary" size="lg" onClick={() => handleSpeakFullSentence(0.75)}>
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
              <span>Slow Replay (0.75×)</span>
            </Button>
          </div>
        </div>
      )}

      {/* ADD / EDIT PERSONAL PHRASE & SYMBOL MODAL */}
      <ModalDialog
        open={customModalOpen}
        onClose={() => {
          setCustomModalOpen(false);
          setEditingTileId(null);
          setCustomFormError(null);
        }}
        title={editingTileId ? 'Edit Personal Phrase' : t.communication.addCustomTile}
      >
        <form onSubmit={handleAddCustomSubmit} className="space-y-4">
          <TextInput
            id="custom-phrase-input"
            label={t.communication.customLabelEn}
            placeholder="e.g., Please adjust my pillow"
            value={customPhrase}
            onChange={(e) => setCustomPhrase(e.target.value)}
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <TextInput
              id="custom-phrase-si"
              label="Sinhala Translation (Optional)"
              placeholder="e.g., කොට්ටය සකසන්න"
              value={customPhraseSi}
              onChange={(e) => setCustomPhraseSi(e.target.value)}
            />
            <TextInput
              id="custom-phrase-ta"
              label="Tamil Translation (Optional)"
              placeholder="e.g., தலையணையை சரி செய்யுங்கள்"
              value={customPhraseTa}
              onChange={(e) => setCustomPhraseTa(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="custom-board-select"
              className="text-sm font-medium text-[#003049ff] dark:text-[#eae2b7ff]"
            >
              {t.communication.customCategory}
            </label>
            <select
              id="custom-board-select"
              value={customBoardId}
              onChange={(e) => setCustomBoardId(e.target.value)}
              className="w-full rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-white dark:bg-[#003049ff] px-3 py-2.5 text-sm min-h-[42px]"
            >
              {prefs.customAacBoards.map((board) => (
                <option key={board.id} value={board.id}>
                  {board.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <span className="text-sm font-medium text-[#003049ff] dark:text-[#eae2b7ff]">
              Symbol Pictogram
            </span>
            <div className="grid grid-cols-5 gap-2">
              {CUSTOM_ICON_CHOICES.map((choice) => (
                <button
                  key={choice.key}
                  type="button"
                  onClick={() => setCustomIconKey(choice.key)}
                  aria-pressed={customIconKey === choice.key}
                  className={`flex flex-col items-center gap-1 p-2 rounded-lg border text-[11px] font-medium cursor-pointer ${
                    customIconKey === choice.key
                      ? 'bg-[#eae2b7ff] dark:bg-[#3A1515] border-[#d62828ff] text-[#d62828ff]'
                      : 'bg-[#eae2b7ff] dark:bg-[#162B43] border-[#E3EAF0] dark:border-[#1F354D]'
                  }`}
                >
                  <AacPictogram iconKey={choice.key} className="w-7 h-7" />
                  <span>{choice.label}</span>
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-[#003049ff] dark:text-[#eae2b7ff] cursor-pointer">
            <input
              type="checkbox"
              checked={customSpeakable}
              onChange={(e) => setCustomSpeakable(e.target.checked)}
              className="w-4 h-4 accent-[#d62828ff]"
            />
            <span>Enable spoken audio output for this tile</span>
          </label>

          {customFormError && (
            <p className="text-sm text-rose-700 dark:text-rose-300" role="alert">
              {customFormError}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="secondary"
              onClick={() => {
                setCustomModalOpen(false);
                setEditingTileId(null);
                setCustomFormError(null);
              }}
            >
              {t.common.cancel}
            </Button>
            <Button type="submit" variant="primary">
              {t.common.save}
            </Button>
          </div>
        </form>
      </ModalDialog>

      {/* NEW / RENAME CUSTOM BOARD MODAL */}
      <ModalDialog
        open={boardModalOpen}
        onClose={() => {
          setBoardModalOpen(false);
          setEditingBoardId(null);
          setBoardFormError(null);
        }}
        title={editingBoardId ? 'Rename Custom Board' : t.communication.addCustomBoard}
      >
        <form onSubmit={handleAddBoardSubmit} className="space-y-4">
          <TextInput
            id="new-board-name"
            label="Board Name"
            placeholder="e.g., Morning Care Routine"
            value={newBoardName}
            onChange={(e) => setNewBoardName(e.target.value)}
            required
          />
          <TextInput
            id="new-board-desc"
            label="Notes (Optional)"
            placeholder="e.g., Phrases for morning nurse visits"
            value={newBoardDesc}
            onChange={(e) => setNewBoardDesc(e.target.value)}
          />
          {boardFormError && (
            <p className="text-sm text-rose-700 dark:text-rose-300" role="alert">
              {boardFormError}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="secondary"
              onClick={() => {
                setBoardModalOpen(false);
                setEditingBoardId(null);
                setBoardFormError(null);
              }}
            >
              {t.common.cancel}
            </Button>
            <Button type="submit" variant="primary">
              {t.common.save}
            </Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};
