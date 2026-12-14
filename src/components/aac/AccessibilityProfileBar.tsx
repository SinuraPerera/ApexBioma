import React from 'react';
import {
  Contrast,
  Eye,
  Hand,
  Keyboard,
  Maximize2,
  MousePointerClick,
  Pause,
  Play,
  ScanLine,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useI18n } from '../../i18n';
import { usePreferences } from '../../context/PreferencesContext';
import type { DwellDelayMs, SwitchScanMode, TapDebounceMs } from '../../services/preferencesService';

interface AccessibilityProfileBarProps {
  isScanningPaused?: boolean;
  onToggleScanPause?: () => void;
  onTriggerSwitch?: () => void;
  onStepSwitch?: () => void;
}

export const AccessibilityProfileBar: React.FC<AccessibilityProfileBarProps> = ({
  isScanningPaused = false,
  onToggleScanPause,
  onTriggerSwitch,
  onStepSwitch,
}) => {
  const { t } = useI18n();
  const {
    prefs,
    setAacButtonSize,
    setHighContrastAac,
    setSimplifiedAacMode,
    setKeyboardAacMode,
    setSwitchScanningEnabled,
    setSwitchScanMode,
    setSwitchScanIntervalMs,
    setTapDebounceMs,
    setDwellSelectEnabled,
    setDwellDelayMs,
    setReducedMotion,
    setAutoSpeakOnTap,
  } = usePreferences();

  const isLargeButtons = prefs.aacButtonSize === 'lg';

  const profileButtons = [
    {
      id: 'large-buttons',
      label: isLargeButtons ? 'Large Buttons: On' : 'Large Buttons',
      active: isLargeButtons,
      icon: Maximize2,
      onClick: () => setAacButtonSize(isLargeButtons ? 'md' : 'lg'),
    },
    {
      id: 'high-contrast',
      label: t.communication.highContrast,
      active: prefs.highContrastAac,
      icon: Contrast,
      onClick: () => setHighContrastAac(!prefs.highContrastAac),
    },
    {
      id: 'simplified',
      label: t.communication.simplifiedMode,
      active: prefs.simplifiedAacMode,
      icon: Eye,
      onClick: () => setSimplifiedAacMode(!prefs.simplifiedAacMode),
    },
    {
      id: 'keyboard',
      label: t.communication.keyboardMode,
      active: prefs.keyboardAacMode,
      icon: Keyboard,
      onClick: () => setKeyboardAacMode(!prefs.keyboardAacMode),
    },
    {
      id: 'switch-scan',
      label: t.communication.switchScanning,
      active: prefs.switchScanningEnabled,
      icon: ScanLine,
      onClick: () => setSwitchScanningEnabled(!prefs.switchScanningEnabled),
    },
    {
      id: 'tap-debounce',
      label: prefs.tapDebounceMs > 0 ? `Tremor Guard (${prefs.tapDebounceMs}ms)` : 'Tremor Tap Guard',
      active: prefs.tapDebounceMs > 0,
      icon: Hand,
      onClick: () => setTapDebounceMs(prefs.tapDebounceMs === 0 ? 400 : 0),
    },
    {
      id: 'dwell-select',
      label: prefs.dwellSelectEnabled ? `Dwell Select (${(prefs.dwellDelayMs / 1000).toFixed(1)}s)` : 'Dwell-to-Select',
      active: prefs.dwellSelectEnabled,
      icon: MousePointerClick,
      onClick: () => setDwellSelectEnabled(!prefs.dwellSelectEnabled),
    },
    {
      id: 'reduced-motion',
      label: t.communication.reducedMotion,
      active: prefs.reducedMotion,
      icon: Sparkles,
      onClick: () => setReducedMotion(!prefs.reducedMotion),
    },
    {
      id: 'auto-speak',
      label: t.communication.autoSpeak,
      active: prefs.autoSpeakOnTap,
      icon: Volume2,
      onClick: () => setAutoSpeakOnTap(!prefs.autoSpeakOnTap),
    },
  ];

  return (
    <section
      aria-label="Accessibility communication and motor-access profiles"
      className={`rounded-xl border p-3 sm:p-4 space-y-3 ${
        prefs.highContrastAac
          ? 'bg-black border-2 border-yellow-300 text-yellow-300'
          : 'bg-white dark:bg-[#102135] border-[#CBD5E1] dark:border-[#1F354D]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`text-xs font-semibold ${
            prefs.highContrastAac ? 'text-yellow-300' : 'text-[#475569] dark:text-[#A7B8CA]'
          }`}
        >
          Communication &amp; Motor-Access Profiles (Saved Locally)
        </span>
        {!prefs.simplifiedAacMode && (
          <div
            role="group"
            aria-label={t.communication.buttonSize}
            className="inline-flex items-center p-0.5 rounded-lg bg-[#EFF4F9] dark:bg-[#162B43] border border-[#CBD5E1] dark:border-[#1F354D]"
          >
            {(
              [
                { id: 'sm', label: t.communication.sizeSmall },
                { id: 'md', label: t.communication.sizeMedium },
                { id: 'lg', label: t.communication.sizeLarge },
              ] as const
            ).map((sz) => (
              <button
                key={sz.id}
                type="button"
                onClick={() => setAacButtonSize(sz.id)}
                aria-pressed={prefs.aacButtonSize === sz.id}
                className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer min-h-[36px] whitespace-nowrap shrink-0 ${
                  prefs.aacButtonSize === sz.id
                    ? 'bg-white dark:bg-[#102135] text-[#003049ff] dark:text-white shadow-xs font-semibold'
                    : 'text-[#475569] dark:text-[#A7B8CA]'
                }`}
              >
                {sz.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {profileButtons.map((btn) => {
          const IconComp = btn.icon;
          return (
            <button
              key={btn.id}
              type="button"
              onClick={btn.onClick}
              aria-pressed={btn.active}
              className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer min-h-[44px] whitespace-nowrap shrink-0 transition-colors ${
                prefs.highContrastAac
                  ? btn.active
                    ? 'bg-yellow-300 text-black border-yellow-300'
                    : 'bg-black text-yellow-300 border-yellow-300/70'
                  : btn.active
                  ? 'bg-[#003049ff] text-white border-[#003049ff] dark:bg-[#d62828ff] dark:border-[#d62828ff]'
                  : 'bg-[#eae2b7ff] dark:bg-[#162B43] text-[#003049ff] dark:text-[#eae2b7ff] border-[#CBD5E1] dark:border-[#1F354D] hover:border-[#d62828ff]'
              }`}
            >
              <IconComp className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{btn.label}</span>
            </button>
          );
        })}
      </div>

      {/* Motor-access timing adjustments (WCAG 2.2 SC 2.2.1 Timing Adjustable) */}
      {(prefs.tapDebounceMs > 0 || prefs.dwellSelectEnabled) && (
        <div
          className={`flex flex-wrap items-center gap-4 pt-2 border-t text-xs ${
            prefs.highContrastAac ? 'border-yellow-300/40' : 'border-[#E3EAF0] dark:border-[#1F354D]'
          }`}
        >
          {prefs.tapDebounceMs > 0 && (
            <div className="flex items-center gap-2">
              <label htmlFor="profile-tap-debounce" className="font-semibold">
                Tap Hold Cooldown:
              </label>
              <select
                id="profile-tap-debounce"
                value={prefs.tapDebounceMs}
                onChange={(e) => setTapDebounceMs(Number(e.target.value) as TapDebounceMs)}
                className="rounded-lg border border-[#CBD5E1] dark:border-[#1F354D] bg-white dark:bg-[#003049ff] text-[#003049ff] dark:text-[#eae2b7ff] px-2.5 py-1.5 text-xs min-h-[36px]"
              >
                <option value={0}>Off</option>
                <option value={400}>400ms (Light)</option>
                <option value={800}>800ms (Strong)</option>
              </select>
            </div>
          )}

          {prefs.dwellSelectEnabled && (
            <div className="flex items-center gap-2">
              <label htmlFor="profile-dwell-delay" className="font-semibold">
                Dwell Hold Time:
              </label>
              <select
                id="profile-dwell-delay"
                value={prefs.dwellDelayMs}
                onChange={(e) => setDwellDelayMs(Number(e.target.value) as DwellDelayMs)}
                className="rounded-lg border border-[#CBD5E1] dark:border-[#1F354D] bg-white dark:bg-[#003049ff] text-[#003049ff] dark:text-[#eae2b7ff] px-2.5 py-1.5 text-xs min-h-[36px]"
              >
                <option value={900}>0.9s (Brisk)</option>
                <option value={1200}>1.2s (Balanced)</option>
                <option value={1800}>1.8s (Calm)</option>
              </select>
            </div>
          )}
        </div>
      )}

      {prefs.switchScanningEnabled && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 pt-2 border-t ${
            prefs.highContrastAac ? 'border-yellow-300/40' : 'border-[#E3EAF0] dark:border-[#1F354D]'
          }`}
        >
          <div className="text-xs leading-relaxed">
            <strong>Switch Scanning Active:</strong>{' '}
            {prefs.switchScanMode === 'step' ? (
              <>
                2-Switch Step Mode — Press <kbd className="px-1.5 py-0.5 rounded border font-mono">ArrowRight</kbd> to step and{' '}
                <kbd className="px-1.5 py-0.5 rounded border font-mono">Space</kbd> / <kbd className="px-1.5 py-0.5 rounded border font-mono">Enter</kbd> to select.
              </>
            ) : (
              <>
                1-Switch Auto-Scan — Press <kbd className="px-1.5 py-0.5 rounded border font-mono">Space</kbd> or tap{' '}
                <strong>Switch Select</strong> when highlighted.
              </>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="scan-mode-select" className="text-xs font-medium">
              Mode:
            </label>
            <select
              id="scan-mode-select"
              value={prefs.switchScanMode}
              onChange={(e) => setSwitchScanMode(e.target.value as SwitchScanMode)}
              className="rounded-lg border border-[#CBD5E1] dark:border-[#1F354D] bg-white dark:bg-[#003049ff] text-[#003049ff] dark:text-[#eae2b7ff] px-2.5 py-1.5 text-xs min-h-[36px]"
            >
              <option value="auto">1-Switch Auto</option>
              <option value="step">2-Switch Step</option>
            </select>

            {prefs.switchScanMode === 'auto' && (
              <>
                <label htmlFor="scan-speed-select" className="text-xs font-medium">
                  Speed:
                </label>
                <select
                  id="scan-speed-select"
                  value={prefs.switchScanIntervalMs}
                  onChange={(e) => setSwitchScanIntervalMs(Number(e.target.value))}
                  className="rounded-lg border border-[#CBD5E1] dark:border-[#1F354D] bg-white dark:bg-[#003049ff] text-[#003049ff] dark:text-[#eae2b7ff] px-2.5 py-1.5 text-xs min-h-[36px]"
                >
                  <option value={1200}>Fast (1.2s)</option>
                  <option value={1600}>Standard (1.6s)</option>
                  <option value={2400}>Calm (2.4s)</option>
                  <option value={3500}>Slow (3.5s)</option>
                </select>
              </>
            )}

            {onStepSwitch && prefs.switchScanMode === 'step' && (
              <button
                type="button"
                onClick={onStepSwitch}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#CBD5E1] dark:border-[#1F354D] bg-white dark:bg-[#162B43] text-[#003049ff] dark:text-[#eae2b7ff] text-xs font-semibold min-h-[36px] cursor-pointer"
              >
                Step Next
              </button>
            )}

            {onToggleScanPause && prefs.switchScanMode === 'auto' && (
              <button
                type="button"
                onClick={onToggleScanPause}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#CBD5E1] dark:border-[#1F354D] bg-white dark:bg-[#162B43] text-[#003049ff] dark:text-[#eae2b7ff] text-xs font-semibold min-h-[36px] cursor-pointer"
              >
                {isScanningPaused ? <Play className="w-3.5 h-3.5" aria-hidden="true" /> : <Pause className="w-3.5 h-3.5" aria-hidden="true" />}
                <span>{isScanningPaused ? 'Resume Scan' : 'Pause Scan'}</span>
              </button>
            )}
            {onTriggerSwitch && (
              <button
                type="button"
                onClick={onTriggerSwitch}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#d62828ff] text-white text-xs font-bold min-h-[36px] cursor-pointer"
              >
                Switch Select
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
