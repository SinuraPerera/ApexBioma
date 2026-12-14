import type { LanguageCode } from '../i18n/types';
import type {
  AacTile,
  BodyMapLogEntry,
  CustomAacBoard,
  SavedAacSentence,
} from '../utils/aacLogic';
import type { FlashcardRating } from '../utils/biologyLogic';

export type ThemeMode = 'light' | 'dark';
export type AacButtonSize = 'sm' | 'md' | 'lg';
export type FontScale = 'standard' | 'large' | 'xl';
export type SwitchScanMode = 'auto' | 'step';
export type TapDebounceMs = 0 | 400 | 800;
export type DwellDelayMs = 900 | 1200 | 1800;

export interface UserPreferences {
  language: LanguageCode;
  theme: ThemeMode;
  highContrastAac: boolean;
  aacButtonSize: AacButtonSize;
  simplifiedAacMode: boolean;
  keyboardAacMode: boolean;
  switchScanningEnabled: boolean;
  switchScanMode: SwitchScanMode;
  switchScanIntervalMs: number;
  tapDebounceMs: TapDebounceMs;
  dwellSelectEnabled: boolean;
  dwellDelayMs: DwellDelayMs;
  autoSpeakOnTap: boolean;
  speechRate: number;
  speechPitch: number;
  preferredVoices: Partial<Record<LanguageCode, string>>;
  showSecondaryLanguageLabels: boolean;
  secondaryLanguage: LanguageCode;
  fontScale: FontScale;
  reducedMotion: boolean;
  customAacBoards: CustomAacBoard[];
  customAacTiles: AacTile[];
  pinnedTileIds: string[];
  savedSentences: SavedAacSentence[];
  bodyMapLogs: BodyMapLogEntry[];
  recentAacPhrases: string[];
  completedTopicSlugs: string[];
  quizBestScores: Record<string, number>;
  flashcardMastery: Record<string, FlashcardRating>;
}

const STORAGE_KEY = 'jeevalink.preferences.v1';

export const DEFAULT_PREFERENCES: UserPreferences = {
  language: 'en',
  theme: 'light',
  highContrastAac: false,
  aacButtonSize: 'md',
  simplifiedAacMode: false,
  keyboardAacMode: true,
  switchScanningEnabled: false,
  switchScanMode: 'auto',
  switchScanIntervalMs: 1600,
  tapDebounceMs: 0,
  dwellSelectEnabled: false,
  dwellDelayMs: 1200,
  autoSpeakOnTap: false,
  speechRate: 0.95,
  speechPitch: 1.0,
  preferredVoices: {},
  showSecondaryLanguageLabels: false,
  secondaryLanguage: 'si',
  fontScale: 'standard',
  reducedMotion: false,
  customAacBoards: [
    {
      id: 'board-personal',
      name: 'Personal Everyday',
      description: 'Saved personal phrases and frequently used symbols',
      createdAt: 1733040000000,
    },
  ],
  customAacTiles: [],
  pinnedTileIds: ['soc-yes', 'soc-no', 'food-water', 'med-doctor'],
  savedSentences: [],
  bodyMapLogs: [],
  recentAacPhrases: [],
  completedTopicSlugs: [],
  quizBestScores: {},
  flashcardMastery: {},
};

export function loadPreferences(): UserPreferences {
  if (typeof window === 'undefined') {
    return DEFAULT_PREFERENCES;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      ...DEFAULT_PREFERENCES,
      ...parsed,
      switchScanMode: parsed.switchScanMode === 'step' ? 'step' : 'auto',
      switchScanIntervalMs:
        typeof parsed.switchScanIntervalMs === 'number' &&
        parsed.switchScanIntervalMs >= 800 &&
        parsed.switchScanIntervalMs <= 5000
          ? parsed.switchScanIntervalMs
          : DEFAULT_PREFERENCES.switchScanIntervalMs,
      tapDebounceMs:
        parsed.tapDebounceMs === 400 || parsed.tapDebounceMs === 800 ? parsed.tapDebounceMs : 0,
      dwellSelectEnabled: Boolean(parsed.dwellSelectEnabled),
      dwellDelayMs:
        parsed.dwellDelayMs === 900 || parsed.dwellDelayMs === 1800 ? parsed.dwellDelayMs : 1200,
      speechRate:
        typeof parsed.speechRate === 'number' &&
        parsed.speechRate >= 0.6 &&
        parsed.speechRate <= 1.5
          ? parsed.speechRate
          : DEFAULT_PREFERENCES.speechRate,
      speechPitch:
        typeof parsed.speechPitch === 'number' &&
        parsed.speechPitch >= 0.7 &&
        parsed.speechPitch <= 1.4
          ? parsed.speechPitch
          : DEFAULT_PREFERENCES.speechPitch,
      preferredVoices:
        parsed.preferredVoices && typeof parsed.preferredVoices === 'object'
          ? parsed.preferredVoices
          : {},
      showSecondaryLanguageLabels: Boolean(parsed.showSecondaryLanguageLabels),
      secondaryLanguage:
        parsed.secondaryLanguage === 'en' ||
        parsed.secondaryLanguage === 'si' ||
        parsed.secondaryLanguage === 'ta'
          ? parsed.secondaryLanguage
          : DEFAULT_PREFERENCES.secondaryLanguage,
      customAacBoards:
        Array.isArray(parsed.customAacBoards) && parsed.customAacBoards.length > 0
          ? parsed.customAacBoards
          : DEFAULT_PREFERENCES.customAacBoards,
      customAacTiles: Array.isArray(parsed.customAacTiles) ? parsed.customAacTiles : [],
      pinnedTileIds: Array.isArray(parsed.pinnedTileIds)
        ? parsed.pinnedTileIds
        : DEFAULT_PREFERENCES.pinnedTileIds,
      savedSentences: Array.isArray(parsed.savedSentences) ? parsed.savedSentences : [],
      bodyMapLogs: Array.isArray(parsed.bodyMapLogs) ? parsed.bodyMapLogs : [],
      recentAacPhrases: Array.isArray(parsed.recentAacPhrases) ? parsed.recentAacPhrases : [],
      completedTopicSlugs: Array.isArray(parsed.completedTopicSlugs)
        ? parsed.completedTopicSlugs
        : [],
      quizBestScores:
        parsed.quizBestScores && typeof parsed.quizBestScores === 'object'
          ? parsed.quizBestScores
          : {},
      flashcardMastery:
        parsed.flashcardMastery && typeof parsed.flashcardMastery === 'object'
          ? parsed.flashcardMastery
          : {},
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearPreferences(): UserPreferences {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
  return DEFAULT_PREFERENCES;
}
