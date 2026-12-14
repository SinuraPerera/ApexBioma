import type { LanguageCode } from '../i18n/types';

export interface VoiceChoiceInfo {
  name: string;
  lang: string;
  voiceURI: string;
  localService: boolean;
}

export interface VoiceDiagnostic {
  speechSupported: boolean;
  hasVoiceForLanguage: boolean;
  matchedVoiceName: string | null;
  matchedVoiceLang: string | null;
  matchedVoiceURI: string | null;
  availableLanguagesCount: number;
  detectedLanguages: string[];
  voicesForLanguage: VoiceChoiceInfo[];
}

const LANG_PREFIX_MAP: Record<LanguageCode, string[]> = {
  en: ['en-LK', 'en-GB', 'en-US', 'en'],
  si: ['si-LK', 'si'],
  ta: ['ta-LK', 'ta-IN', 'ta-SG', 'ta'],
};

export function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }
  return window.speechSynthesis.getVoices();
}

export function resolveVoiceForLanguage(
  voices: SpeechSynthesisVoice[],
  language: LanguageCode,
  preferredVoiceURI?: string
): SpeechSynthesisVoice | undefined {
  if (preferredVoiceURI) {
    const exactPreferred = voices.find((v) => v.voiceURI === preferredVoiceURI);
    if (exactPreferred) return exactPreferred;
  }
  const targets = LANG_PREFIX_MAP[language];
  for (const prefix of targets) {
    const matched = voices.find((v) => v.lang.toLowerCase().startsWith(prefix.toLowerCase()));
    if (matched) return matched;
  }
  return undefined;
}

export function diagnoseSpeechForLanguage(
  language: LanguageCode,
  preferredVoiceURI?: string
): VoiceDiagnostic {
  const speechSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  if (!speechSupported) {
    return {
      speechSupported: false,
      hasVoiceForLanguage: false,
      matchedVoiceName: null,
      matchedVoiceLang: null,
      matchedVoiceURI: null,
      availableLanguagesCount: 0,
      detectedLanguages: [],
      voicesForLanguage: [],
    };
  }

  const voices = window.speechSynthesis.getVoices();
  const targets = LANG_PREFIX_MAP[language];
  const voicesForLanguage = voices
    .filter((v) =>
      targets.some((prefix) => v.lang.toLowerCase().startsWith(prefix.toLowerCase()))
    )
    .map((v) => ({
      name: v.name,
      lang: v.lang,
      voiceURI: v.voiceURI,
      localService: v.localService,
    }));

  const matched = resolveVoiceForLanguage(voices, language, preferredVoiceURI);
  const uniqueLangs = Array.from(new Set(voices.map((v) => v.lang))).slice(0, 12);

  return {
    speechSupported: true,
    hasVoiceForLanguage: Boolean(matched),
    matchedVoiceName: matched?.name ?? null,
    matchedVoiceLang: matched?.lang ?? null,
    matchedVoiceURI: matched?.voiceURI ?? null,
    availableLanguagesCount: voices.length,
    detectedLanguages: uniqueLangs,
    voicesForLanguage,
  };
}

export interface SpeakOptions {
  rate?: number;
  pitch?: number;
  voiceURI?: string;
  onStart?: () => void;
  onEnd?: () => void;
  onBoundary?: (charIndex: number) => void;
  onError?: () => void;
}

export interface SpeakResult {
  started: boolean;
  usedFallbackNotice: boolean;
  reason?: string;
}

export function speakText(
  text: string,
  language: LanguageCode,
  options?: SpeakOptions
): SpeakResult {
  const trimmed = text.trim();
  if (!trimmed) {
    return { started: false, usedFallbackNotice: false, reason: 'No message to speak.' };
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return {
      started: false,
      usedFallbackNotice: true,
      reason:
        'Browser speech synthesis is unavailable on this device. Showing large visual message instead.',
    };
  }

  const diag = diagnoseSpeechForLanguage(language, options?.voiceURI);
  if (!diag.hasVoiceForLanguage) {
    return {
      started: false,
      usedFallbackNotice: true,
      reason:
        language === 'si'
          ? 'No Sinhala speech voice is installed on this browser. Displaying message visually in large type.'
          : language === 'ta'
          ? 'No Tamil speech voice is installed on this browser. Displaying message visually in large type.'
          : 'No English speech voice is installed on this browser. Displaying message visually in large type.',
    };
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(trimmed);
    const voices = window.speechSynthesis.getVoices();
    const voice = resolveVoiceForLanguage(voices, language, options?.voiceURI);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = language === 'si' ? 'si-LK' : language === 'ta' ? 'ta-LK' : 'en-US';
    }

    const safeRate =
      options?.rate && options.rate >= 0.6 && options.rate <= 1.5 ? options.rate : 0.95;
    const safePitch =
      options?.pitch && options.pitch >= 0.7 && options.pitch <= 1.4 ? options.pitch : 1.0;
    utterance.rate = safeRate;
    utterance.pitch = safePitch;

    if (options?.onStart) utterance.onstart = () => options.onStart?.();
    if (options?.onEnd) utterance.onend = () => options.onEnd?.();
    if (options?.onError) utterance.onerror = () => options.onError?.();
    if (options?.onBoundary) {
      utterance.onboundary = (event) => {
        if (typeof event.charIndex === 'number') {
          options.onBoundary?.(event.charIndex);
        }
      };
    }

    window.speechSynthesis.speak(utterance);
    return { started: true, usedFallbackNotice: false };
  } catch {
    return {
      started: false,
      usedFallbackNotice: true,
      reason: 'Speech output could not be started on this device. Visual display remains active.',
    };
  }
}

export function pauseSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.pause();
  }
}

export function resumeSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.resume();
  }
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function isSpeechPaused(): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  return Boolean(window.speechSynthesis.paused);
}

export function isSpeechActive(): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  return Boolean(window.speechSynthesis.speaking || window.speechSynthesis.pending);
}

/**
 * Plays a gentle offline Web Audio confirmation chime when needed (e.g. switch scan select)
 * without requiring network assets. Fails silently if AudioContext is blocked.
 */
export function playGentleCue(frequency = 520, durationMs = 70): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationMs / 1000);
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, durationMs + 50);
  } catch {
    // Ignore audio context restrictions gracefully
  }
}
