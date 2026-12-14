import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { LanguageCode } from '../i18n/types';
import {
  togglePinnedTile,
  type AacTile,
  type BodyMapLogEntry,
  type CustomAacBoard,
  type SavedAacSentence,
} from '../utils/aacLogic';
import type { FlashcardRating } from '../utils/biologyLogic';
import {
  clearPreferences,
  loadPreferences,
  savePreferences,
  type AacButtonSize,
  type DwellDelayMs,
  type FontScale,
  type SwitchScanMode,
  type TapDebounceMs,
  type ThemeMode,
  type UserPreferences,
} from '../services/preferencesService';

interface PreferencesContextValue {
  prefs: UserPreferences;
  replacePreferences: (prefs: UserPreferences) => void;
  setLanguage: (lang: LanguageCode) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setHighContrastAac: (enabled: boolean) => void;
  setAacButtonSize: (size: AacButtonSize) => void;
  setSimplifiedAacMode: (enabled: boolean) => void;
  setKeyboardAacMode: (enabled: boolean) => void;
  setSwitchScanningEnabled: (enabled: boolean) => void;
  setSwitchScanMode: (mode: SwitchScanMode) => void;
  setSwitchScanIntervalMs: (ms: number) => void;
  setTapDebounceMs: (ms: TapDebounceMs) => void;
  setDwellSelectEnabled: (enabled: boolean) => void;
  setDwellDelayMs: (ms: DwellDelayMs) => void;
  setAutoSpeakOnTap: (enabled: boolean) => void;
  setSpeechRate: (rate: number) => void;
  setSpeechPitch: (pitch: number) => void;
  setPreferredVoice: (lang: LanguageCode, voiceURI: string) => void;
  setShowSecondaryLanguageLabels: (enabled: boolean) => void;
  setSecondaryLanguage: (lang: LanguageCode) => void;
  setFontScale: (scale: FontScale) => void;
  setReducedMotion: (enabled: boolean) => void;
  addCustomAacBoard: (board: CustomAacBoard) => void;
  updateCustomAacBoard: (board: CustomAacBoard) => void;
  removeCustomAacBoard: (boardId: string) => void;
  addCustomAacTile: (tile: AacTile) => void;
  updateCustomAacTile: (tile: AacTile) => void;
  removeCustomAacTile: (tileId: string) => void;
  togglePinnedTileId: (tileId: string) => void;
  addSavedSentence: (sentence: SavedAacSentence) => void;
  removeSavedSentence: (sentenceId: string) => void;
  addBodyMapLog: (entry: BodyMapLogEntry) => void;
  removeBodyMapLog: (entryId: string) => void;
  clearBodyMapLogs: () => void;
  recordRecentAacPhrase: (phrase: string) => void;
  markTopicCompleted: (slug: string) => void;
  recordQuizScore: (topicSlug: string, percentage: number) => void;
  rateFlashcard: (cardId: string, rating: FlashcardRating) => void;
  resetAllPreferences: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export const PreferencesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [prefs, setPrefs] = useState<UserPreferences>(() => loadPreferences());

  useEffect(() => {
    savePreferences(prefs);
  }, [prefs]);

  useEffect(() => {
    const root = document.documentElement;
    if (prefs.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    if (prefs.reducedMotion) {
      root.classList.add('reduce-motion');
    } else {
      root.classList.remove('reduce-motion');
    }

    root.lang = prefs.language;

    if (prefs.fontScale === 'xl') {
      root.style.fontSize = '18px';
    } else if (prefs.fontScale === 'large') {
      root.style.fontSize = '17px';
    } else {
      root.style.fontSize = '16px';
    }
  }, [prefs.theme, prefs.reducedMotion, prefs.language, prefs.fontScale]);

  const setLanguage = useCallback((language: LanguageCode) => {
    setPrefs((prev) => ({ ...prev, language }));
  }, []);

  const replacePreferences = useCallback((nextPrefs: UserPreferences) => {
    setPrefs(nextPrefs);
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    setPrefs((prev) => ({ ...prev, theme }));
  }, []);

  const toggleTheme = useCallback(() => {
    setPrefs((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const setHighContrastAac = useCallback((highContrastAac: boolean) => {
    setPrefs((prev) => ({ ...prev, highContrastAac }));
  }, []);

  const setAacButtonSize = useCallback((aacButtonSize: AacButtonSize) => {
    setPrefs((prev) => ({ ...prev, aacButtonSize }));
  }, []);

  const setSimplifiedAacMode = useCallback((simplifiedAacMode: boolean) => {
    setPrefs((prev) => ({ ...prev, simplifiedAacMode }));
  }, []);

  const setKeyboardAacMode = useCallback((keyboardAacMode: boolean) => {
    setPrefs((prev) => ({ ...prev, keyboardAacMode }));
  }, []);

  const setSwitchScanningEnabled = useCallback((switchScanningEnabled: boolean) => {
    setPrefs((prev) => ({ ...prev, switchScanningEnabled }));
  }, []);

  const setSwitchScanMode = useCallback((switchScanMode: SwitchScanMode) => {
    setPrefs((prev) => ({ ...prev, switchScanMode }));
  }, []);

  const setSwitchScanIntervalMs = useCallback((switchScanIntervalMs: number) => {
    setPrefs((prev) => ({ ...prev, switchScanIntervalMs }));
  }, []);

  const setTapDebounceMs = useCallback((tapDebounceMs: TapDebounceMs) => {
    setPrefs((prev) => ({ ...prev, tapDebounceMs }));
  }, []);

  const setDwellSelectEnabled = useCallback((dwellSelectEnabled: boolean) => {
    setPrefs((prev) => ({ ...prev, dwellSelectEnabled }));
  }, []);

  const setDwellDelayMs = useCallback((dwellDelayMs: DwellDelayMs) => {
    setPrefs((prev) => ({ ...prev, dwellDelayMs }));
  }, []);

  const setAutoSpeakOnTap = useCallback((autoSpeakOnTap: boolean) => {
    setPrefs((prev) => ({ ...prev, autoSpeakOnTap }));
  }, []);

  const setSpeechRate = useCallback((speechRate: number) => {
    setPrefs((prev) => ({ ...prev, speechRate }));
  }, []);

  const setSpeechPitch = useCallback((speechPitch: number) => {
    setPrefs((prev) => ({ ...prev, speechPitch }));
  }, []);

  const setPreferredVoice = useCallback((lang: LanguageCode, voiceURI: string) => {
    setPrefs((prev) => ({
      ...prev,
      preferredVoices: {
        ...prev.preferredVoices,
        [lang]: voiceURI || undefined,
      },
    }));
  }, []);

  const setShowSecondaryLanguageLabels = useCallback((showSecondaryLanguageLabels: boolean) => {
    setPrefs((prev) => ({ ...prev, showSecondaryLanguageLabels }));
  }, []);

  const setSecondaryLanguage = useCallback((secondaryLanguage: LanguageCode) => {
    setPrefs((prev) => ({ ...prev, secondaryLanguage }));
  }, []);

  const setFontScale = useCallback((fontScale: FontScale) => {
    setPrefs((prev) => ({ ...prev, fontScale }));
  }, []);

  const setReducedMotion = useCallback((reducedMotion: boolean) => {
    setPrefs((prev) => ({ ...prev, reducedMotion }));
  }, []);

  const addCustomAacBoard = useCallback((board: CustomAacBoard) => {
    setPrefs((prev) => ({
      ...prev,
      customAacBoards: [...prev.customAacBoards, board],
    }));
  }, []);

  const updateCustomAacBoard = useCallback((board: CustomAacBoard) => {
    setPrefs((prev) => ({
      ...prev,
      customAacBoards: prev.customAacBoards.map((b) => (b.id === board.id ? board : b)),
      customAacTiles: prev.customAacTiles.map((t) =>
        t.customBoardId === board.id ? { ...t, customCategoryName: board.name } : t
      ),
    }));
  }, []);

  const removeCustomAacBoard = useCallback((boardId: string) => {
    setPrefs((prev) => ({
      ...prev,
      customAacBoards: prev.customAacBoards.filter((b) => b.id !== boardId),
      customAacTiles: prev.customAacTiles.filter((t) => t.customBoardId !== boardId),
    }));
  }, []);

  const addCustomAacTile = useCallback((tile: AacTile) => {
    setPrefs((prev) => ({
      ...prev,
      customAacTiles: [tile, ...prev.customAacTiles],
    }));
  }, []);

  const updateCustomAacTile = useCallback((updated: AacTile) => {
    setPrefs((prev) => ({
      ...prev,
      customAacTiles: prev.customAacTiles.map((t) => (t.id === updated.id ? updated : t)),
    }));
  }, []);

  const removeCustomAacTile = useCallback((tileId: string) => {
    setPrefs((prev) => ({
      ...prev,
      customAacTiles: prev.customAacTiles.filter((t) => t.id !== tileId),
      pinnedTileIds: prev.pinnedTileIds.filter((id) => id !== tileId),
    }));
  }, []);

  const togglePinnedTileId = useCallback((tileId: string) => {
    setPrefs((prev) => ({
      ...prev,
      pinnedTileIds: togglePinnedTile(prev.pinnedTileIds, tileId),
    }));
  }, []);

  const addSavedSentence = useCallback((sentence: SavedAacSentence) => {
    setPrefs((prev) => ({
      ...prev,
      savedSentences: [sentence, ...prev.savedSentences].slice(0, 24),
    }));
  }, []);

  const removeSavedSentence = useCallback((sentenceId: string) => {
    setPrefs((prev) => ({
      ...prev,
      savedSentences: prev.savedSentences.filter((s) => s.id !== sentenceId),
    }));
  }, []);

  const addBodyMapLog = useCallback((entry: BodyMapLogEntry) => {
    setPrefs((prev) => ({
      ...prev,
      bodyMapLogs: [entry, ...prev.bodyMapLogs].slice(0, 30),
    }));
  }, []);

  const removeBodyMapLog = useCallback((entryId: string) => {
    setPrefs((prev) => ({
      ...prev,
      bodyMapLogs: prev.bodyMapLogs.filter((item) => item.id !== entryId),
    }));
  }, []);

  const clearBodyMapLogs = useCallback(() => {
    setPrefs((prev) => ({
      ...prev,
      bodyMapLogs: [],
    }));
  }, []);

  const recordRecentAacPhrase = useCallback((phrase: string) => {
    const clean = phrase.trim();
    if (!clean) return;
    setPrefs((prev) => ({
      ...prev,
      recentAacPhrases: [clean, ...prev.recentAacPhrases.filter((p) => p !== clean)].slice(0, 6),
    }));
  }, []);

  const markTopicCompleted = useCallback((slug: string) => {
    setPrefs((prev) => {
      if (prev.completedTopicSlugs.includes(slug)) return prev;
      return {
        ...prev,
        completedTopicSlugs: [...prev.completedTopicSlugs, slug],
      };
    });
  }, []);

  const recordQuizScore = useCallback((topicSlug: string, percentage: number) => {
    setPrefs((prev) => {
      const existing = prev.quizBestScores[topicSlug] ?? 0;
      return {
        ...prev,
        quizBestScores: {
          ...prev.quizBestScores,
          [topicSlug]: Math.max(existing, percentage),
        },
      };
    });
  }, []);

  const rateFlashcard = useCallback((cardId: string, rating: FlashcardRating) => {
    setPrefs((prev) => ({
      ...prev,
      flashcardMastery: {
        ...prev.flashcardMastery,
        [cardId]: rating,
      },
    }));
  }, []);

  const resetAllPreferences = useCallback(() => {
    const fresh = clearPreferences();
    setPrefs(fresh);
  }, []);

  return (
    <PreferencesContext.Provider
      value={{
        prefs,
        replacePreferences,
        setLanguage,
        setTheme,
        toggleTheme,
        setHighContrastAac,
        setAacButtonSize,
        setSimplifiedAacMode,
        setKeyboardAacMode,
        setSwitchScanningEnabled,
        setSwitchScanMode,
        setSwitchScanIntervalMs,
        setTapDebounceMs,
        setDwellSelectEnabled,
        setDwellDelayMs,
        setAutoSpeakOnTap,
        setSpeechRate,
        setSpeechPitch,
        setPreferredVoice,
        setShowSecondaryLanguageLabels,
        setSecondaryLanguage,
        setFontScale,
        setReducedMotion,
        addCustomAacBoard,
        updateCustomAacBoard,
        removeCustomAacBoard,
        addCustomAacTile,
        updateCustomAacTile,
        removeCustomAacTile,
        togglePinnedTileId,
        addSavedSentence,
        removeSavedSentence,
        addBodyMapLog,
        removeBodyMapLog,
        clearBodyMapLogs,
        recordRecentAacPhrase,
        markTopicCompleted,
        recordQuizScore,
        rateFlashcard,
        resetAllPreferences,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
};

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used within PreferencesProvider');
  }
  return ctx;
}
