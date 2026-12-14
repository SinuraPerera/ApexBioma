import React, { useEffect, useState } from 'react';
import { Volume2, Wifi, WifiOff } from 'lucide-react';
import { useI18n, type LanguageCode } from '../i18n';
import { usePreferences } from '../context/PreferencesContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { diagnoseSpeechForLanguage, speakText } from '../services/speechService';
import type {
  AacButtonSize,
  DwellDelayMs,
  FontScale,
  SwitchScanMode,
  TapDebounceMs,
} from '../services/preferencesService';
import { Button, MetadataRow, SegmentedTabs, SurfaceCard } from '../components/ui/Primitives';
import { AccessibilityProfileBar } from '../components/aac/AccessibilityProfileBar';
import { PWAInstallButton } from '../components/pwa/PWAInstallButton';

export const SettingsPage: React.FC = () => {
  const { t, language, setLanguage } = useI18n();
  const isOnline = useOnlineStatus();
  const {
    prefs,
    setTheme,
    setAacButtonSize,
    setFontScale,
    setSpeechRate,
    setSpeechPitch,
    setPreferredVoice,
    setShowSecondaryLanguageLabels,
    setSecondaryLanguage,
    setSwitchScanMode,
    setTapDebounceMs,
    setDwellSelectEnabled,
    setDwellDelayMs,
  } = usePreferences();

  const [enVoice, setEnVoice] = useState(() =>
    diagnoseSpeechForLanguage('en', prefs.preferredVoices.en)
  );
  const [siVoice, setSiVoice] = useState(() =>
    diagnoseSpeechForLanguage('si', prefs.preferredVoices.si)
  );
  const [taVoice, setTaVoice] = useState(() =>
    diagnoseSpeechForLanguage('ta', prefs.preferredVoices.ta)
  );
  const [voiceTestMessage, setVoiceTestMessage] = useState<string | null>(null);
  const [swActive, setSwActive] = useState<boolean>(false);

  useEffect(() => {
    const refresh = () => {
      setEnVoice(diagnoseSpeechForLanguage('en', prefs.preferredVoices.en));
      setSiVoice(diagnoseSpeechForLanguage('si', prefs.preferredVoices.si));
      setTaVoice(diagnoseSpeechForLanguage('ta', prefs.preferredVoices.ta));
    };
    refresh();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
      return () => window.speechSynthesis.removeEventListener?.('voiceschanged', refresh);
    }
  }, [prefs.preferredVoices]);

  useEffect(() => {
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistration().then((reg) => {
        setSwActive(Boolean(reg));
      }).catch(() => {});
    }
  }, []);

  const handleTestVoice = (lang: LanguageCode) => {
    const sample =
      lang === 'si'
        ? 'ආයුබෝවන්, ජීවලින්ක් කථන පරීක්ෂණය.'
        : lang === 'ta'
        ? 'வணக்கம், ஜீவலிங்க் குரல் சோதனை.'
        : 'Hello, ApexBioma speech voice test is active.';
    const res = speakText(sample, lang, {
      rate: prefs.speechRate,
      pitch: prefs.speechPitch,
      voiceURI: prefs.preferredVoices[lang],
    });
    setVoiceTestMessage(
      res.usedFallbackNotice && res.reason
        ? res.reason
        : `Spoke sample sentence in ${lang.toUpperCase()}.`
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <header className="space-y-2">
        <MetadataRow
          items={['WCAG 2.2 AA', 'Communication & Motor-Access Ready', 'Offline PWA Storage']}
        />
        <h1 className="text-3xl font-bold text-[#003049ff] dark:text-white">
          {t.nav.settings}
        </h1>
      </header>

      <SurfaceCard className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold text-[#003049ff] dark:text-white">
              Interface Language &amp; Bilingual AAC Subtitles
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#A7B8CA]">
              Switch primary language or display secondary translations on communication tiles for caregivers.
            </p>
          </div>
          <SegmentedTabs
            ariaLabel="Interface language"
            activeId={language}
            onChange={(id) => setLanguage(id as LanguageCode)}
            className="shrink-0 sm:flex-nowrap"
            tabs={[
              { id: 'en', label: 'English' },
              { id: 'si', label: 'සිංහල' },
              { id: 'ta', label: 'தமிழ்' },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E3EAF0] dark:border-[#1F354D]">
          <label className="flex items-center gap-2.5 text-sm font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={prefs.showSecondaryLanguageLabels}
              onChange={(e) => setShowSecondaryLanguageLabels(e.target.checked)}
              className="w-4 h-4 accent-[#d62828ff]"
            />
            <span>Show secondary language subtitle on AAC symbol tiles</span>
          </label>
          <div className="flex items-center gap-2">
            <label htmlFor="settings-secondary-lang" className="text-xs font-semibold">
              Subtitle Language:
            </label>
            <select
              id="settings-secondary-lang"
              value={prefs.secondaryLanguage}
              onChange={(e) => setSecondaryLanguage(e.target.value as LanguageCode)}
              className="rounded-lg border border-[#CBD5E1] dark:border-[#1F354D] bg-white dark:bg-[#003049ff] px-3 py-1.5 text-xs font-medium min-h-[38px]"
            >
              <option value="en">English</option>
              <option value="si">Sinhala (සිංහල)</option>
              <option value="ta">Tamil (தமிழ்)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-[#E3EAF0] dark:border-[#1F354D]">
          <div>
            <h2 className="text-base font-semibold text-[#003049ff] dark:text-white">
              Appearance Theme
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#A7B8CA]">
              Supports clinical daylight mode and low-glare dark mode.
            </p>
          </div>
          <SegmentedTabs
            ariaLabel="Theme mode"
            activeId={prefs.theme}
            onChange={(id) => setTheme(id as 'light' | 'dark')}
            tabs={[
              { id: 'light', label: t.common.lightTheme },
              { id: 'dark', label: t.common.darkTheme },
            ]}
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-[#E3EAF0] dark:border-[#1F354D]">
          <div>
            <h2 className="text-base font-semibold text-[#003049ff] dark:text-white">
              Typography Scale
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#A7B8CA]">
              Increase global text size for improved reading comfort.
            </p>
          </div>
          <SegmentedTabs
            ariaLabel="Font scale"
            activeId={prefs.fontScale}
            onChange={(id) => setFontScale(id as FontScale)}
            tabs={[
              { id: 'standard', label: 'Standard (16px)' },
              { id: 'large', label: 'Large (17px)' },
              { id: 'xl', label: 'Extra Large (18px)' },
            ]}
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-[#E3EAF0] dark:border-[#1F354D]">
          <div>
            <h2 className="text-base font-semibold text-[#003049ff] dark:text-white">
              AAC Tile Size, Speech Speed &amp; Pitch
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#A7B8CA]">
              Customize touch target sizing and spoken voice cadence for JeevaVoice.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <SegmentedTabs
              ariaLabel="AAC tile size"
              activeId={prefs.aacButtonSize}
              onChange={(id) => setAacButtonSize(id as AacButtonSize)}
              tabs={[
                { id: 'sm', label: t.communication.sizeSmall },
                { id: 'md', label: t.communication.sizeMedium },
                { id: 'lg', label: t.communication.sizeLarge },
              ]}
            />
            <select
              aria-label="Speech playback speed"
              value={prefs.speechRate}
              onChange={(e) => setSpeechRate(Number(e.target.value))}
              className="rounded-lg border border-[#CBD5E1] dark:border-[#1F354D] bg-white dark:bg-[#003049ff] px-3 py-2 text-xs font-medium min-h-[38px]"
            >
              <option value={0.75}>0.75× Slow</option>
              <option value={0.95}>0.95× Natural</option>
              <option value={1.15}>1.15× Brisk</option>
            </select>
            <select
              aria-label="Speech voice pitch"
              value={prefs.speechPitch}
              onChange={(e) => setSpeechPitch(Number(e.target.value))}
              className="rounded-lg border border-[#CBD5E1] dark:border-[#1F354D] bg-white dark:bg-[#003049ff] px-3 py-2 text-xs font-medium min-h-[38px]"
            >
              <option value={0.85}>Low Pitch</option>
              <option value={1.0}>Standard Pitch</option>
              <option value={1.15}>Bright Pitch</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-[#E3EAF0] dark:border-[#1F354D]">
          <div>
            <h2 className="text-base font-semibold text-[#003049ff] dark:text-white">
              Motor Access: Tremor Tap Guard &amp; Dwell Selection
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#A7B8CA]">
              Filter accidental repeated taps for hand tremor or activate tiles by hovering with a head/eye pointer.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label htmlFor="settings-tap-debounce" className="text-xs font-semibold">
                Tap Guard:
              </label>
              <select
                id="settings-tap-debounce"
                value={prefs.tapDebounceMs}
                onChange={(e) => setTapDebounceMs(Number(e.target.value) as TapDebounceMs)}
                className="rounded-lg border border-[#CBD5E1] dark:border-[#1F354D] bg-white dark:bg-[#003049ff] px-3 py-2 text-xs font-medium min-h-[38px]"
              >
                <option value={0}>Off</option>
                <option value={400}>400ms Debounce</option>
                <option value={800}>800ms Debounce</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="settings-dwell-mode" className="text-xs font-semibold">
                Dwell:
              </label>
              <select
                id="settings-dwell-mode"
                value={prefs.dwellSelectEnabled ? String(prefs.dwellDelayMs) : 'off'}
                onChange={(e) => {
                  if (e.target.value === 'off') {
                    setDwellSelectEnabled(false);
                  } else {
                    setDwellSelectEnabled(true);
                    setDwellDelayMs(Number(e.target.value) as DwellDelayMs);
                  }
                }}
                className="rounded-lg border border-[#CBD5E1] dark:border-[#1F354D] bg-white dark:bg-[#003049ff] px-3 py-2 text-xs font-medium min-h-[38px]"
              >
                <option value="off">Off (Click/Tap)</option>
                <option value="900">0.9s Hover Select</option>
                <option value="1200">1.2s Hover Select</option>
                <option value="1800">1.8s Hover Select</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="settings-scan-mode" className="text-xs font-semibold">
                Switch:
              </label>
              <select
                id="settings-scan-mode"
                value={prefs.switchScanMode}
                onChange={(e) => setSwitchScanMode(e.target.value as SwitchScanMode)}
                className="rounded-lg border border-[#CBD5E1] dark:border-[#1F354D] bg-white dark:bg-[#003049ff] px-3 py-2 text-xs font-medium min-h-[38px]"
              >
                <option value="auto">1-Switch Auto-Scan</option>
                <option value="step">2-Switch Manual Step</option>
              </select>
            </div>
          </div>
        </div>
      </SurfaceCard>

      {/* Complete JeevaVoice Accessibility & Motor-Access Bar */}
      <AccessibilityProfileBar />

      {/* Offline PWA & Local Data Resilience */}
      <SurfaceCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#003049ff] dark:text-white flex items-center gap-2">
              {isOnline ? (
                <Wifi className="w-5 h-5 text-[#d62828ff]" aria-hidden="true" />
              ) : (
                <WifiOff className="w-5 h-5 text-amber-600" aria-hidden="true" />
              )}
              <span>Offline App &amp; Local Storage Status</span>
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#A7B8CA] mt-1">
              AAC symbol boards, custom phrases, body pain logs, and saved sentences work without internet.
            </p>
          </div>
          <PWAInstallButton />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-lg bg-[#eae2b7ff] dark:bg-[#162B43] border border-[#E3EAF0] dark:border-[#1F354D]">
            <div className="font-semibold text-[#003049ff] dark:text-white">Connection &amp; Cache</div>
            <div className="mt-1 text-[#475569] dark:text-[#A7B8CA]">
              {isOnline ? 'Online' : 'Offline Mode Active'} ·{' '}
              {swActive ? 'Offline service worker registered' : 'Local browser storage ready'}
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-[#eae2b7ff] dark:bg-[#162B43] border border-[#E3EAF0] dark:border-[#1F354D]">
            <div className="font-semibold text-[#003049ff] dark:text-white">Saved AAC Content</div>
            <div className="mt-1 text-[#475569] dark:text-[#A7B8CA]">
              {prefs.customAacBoards.length} boards · {prefs.customAacTiles.length} custom tiles ·{' '}
              {prefs.savedSentences.length} saved sentences
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-[#eae2b7ff] dark:bg-[#162B43] border border-[#E3EAF0] dark:border-[#1F354D]">
            <div className="font-semibold text-[#003049ff] dark:text-white">Body Communication Log</div>
            <div className="mt-1 text-[#475569] dark:text-[#A7B8CA]">
              {prefs.bodyMapLogs.length} saved check-in entries on this device
            </div>
          </div>
        </div>
      </SurfaceCard>

      {/* Honest Browser Speech Diagnostics + Per-Language Voice Selection */}
      <SurfaceCard className="space-y-4">
        <h2 className="text-lg font-semibold text-[#003049ff] dark:text-white">
          Device Speech Voices &amp; Synthesis Diagnostics
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          {(
            [
              { code: 'en' as LanguageCode, label: 'English (en)', diag: enVoice },
              { code: 'si' as LanguageCode, label: 'Sinhala (si-LK)', diag: siVoice },
              { code: 'ta' as LanguageCode, label: 'Tamil (ta-LK / ta-IN)', diag: taVoice },
            ] as const
          ).map((row) => (
            <div
              key={row.code}
              className="p-3.5 rounded-lg bg-[#eae2b7ff] dark:bg-[#162B43] border border-[#E3EAF0] dark:border-[#1F354D] flex flex-col justify-between gap-3"
            >
              <div>
                <div className="font-semibold text-[#003049ff] dark:text-white">{row.label}</div>
                <div className="mt-1 text-xs text-[#475569] dark:text-[#A7B8CA]">
                  {row.diag.hasVoiceForLanguage
                    ? `Active: ${row.diag.matchedVoiceName} (${row.diag.matchedVoiceLang})`
                    : 'No local voice detected on this device (visual fallback active)'}
                </div>
              </div>

              {row.diag.voicesForLanguage.length > 0 && (
                <select
                  aria-label={`Select preferred voice for ${row.label}`}
                  value={prefs.preferredVoices[row.code] ?? ''}
                  onChange={(e) => setPreferredVoice(row.code, e.target.value)}
                  className="w-full rounded-lg border border-[#CBD5E1] dark:border-[#1F354D] bg-white dark:bg-[#003049ff] px-2.5 py-1.5 text-xs min-h-[36px]"
                >
                  <option value="">Auto-select best voice</option>
                  {row.diag.voicesForLanguage.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              )}

              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleTestVoice(row.code)}
              >
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Test {row.code.toUpperCase()} Voice</span>
              </Button>
            </div>
          ))}
        </div>
        {voiceTestMessage && (
          <p className="text-xs font-medium text-[#d62828ff] dark:text-[#f77f00ff]" role="status">
            {voiceTestMessage}
          </p>
        )}
      </SurfaceCard>
    </div>
  );
};
