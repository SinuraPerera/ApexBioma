import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, PhoneCall, Volume2 } from 'lucide-react';
import { useI18n } from '../i18n';
import { usePreferences } from '../context/PreferencesContext';
import { CORE_AAC_TILES } from '../data/aacData';
import { speakText } from '../services/speechService';
import { AacPictogram } from '../components/aac/AacPictogram';
import { AccessibilityProfileBar } from '../components/aac/AccessibilityProfileBar';
import { InfoPanel, MetadataRow } from '../components/ui/Primitives';

export const CommunicationHubPage: React.FC = () => {
  const { t, language } = useI18n();
  const { prefs, recordRecentAacPhrase } = usePreferences();
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const urgentTiles = CORE_AAC_TILES.filter((tile) => tile.urgent).slice(0, 4);

  const handleUrgentSpeak = (phrase: string) => {
    recordRecentAacPhrase(phrase);
    const result = speakText(phrase, language, { rate: prefs.speechRate });
    if (result.usedFallbackNotice && result.reason) {
      setStatusNotice(`${phrase} — ${result.reason}`);
    } else {
      setStatusNotice(`Active phrase: "${phrase}"`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <MetadataRow items={['JeevaVoice AAC', 'Offline-First', 'No Login Required']} />
          <h1 className="text-2xl sm:text-3xl font-bold mt-1" style={{ color: 'var(--text-primary)' }}>
            {t.communication.hubTitle}
          </h1>
        </div>
      </div>

      {/* Two Large Primary Visual Launch Controls - Modern Gradient Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link
          to="/communication/board"
          className="group relative overflow-hidden rounded-2xl p-6 sm:p-8 flex items-center justify-between gap-5 min-h-[180px] transition-all duration-300 hover:shadow-2xl hover:-translate-y-1"
          style={{
            background: 'linear-gradient(135deg, #10b981 0%, #059669 50%, #047857 100%)',
            color: 'white',
            boxShadow: 'var(--shadow-elevated)'
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="relative flex items-center gap-5 min-w-0">
            <div className="w-20 h-20 rounded-xl bg-white/20 backdrop-blur-sm border-2 border-white/30 flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110">
              <AacPictogram iconKey="home" className="w-14 h-14" />
            </div>
            <div className="min-w-0">
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                {t.communication.openBoard}
              </h2>
              <p className="text-sm sm:text-base font-semibold text-white/90 mt-1">
                Large symbol tiles · Sentence strip · Voice
              </p>
            </div>
          </div>
          <ArrowRight className="w-8 h-8 shrink-0 transition-transform duration-300 group-hover:translate-x-2 group-hover:scale-110" aria-hidden="true" />
        </Link>

        <Link
          to="/communication/body-map"
          className="group relative overflow-hidden rounded-2xl p-6 sm:p-8 flex items-center justify-between gap-5 min-h-[180px] transition-all duration-300 hover:shadow-2xl hover:-translate-y-1"
          style={{
            background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%)',
            color: 'white',
            boxShadow: 'var(--shadow-elevated)'
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="relative flex items-center gap-5 min-w-0">
            <div className="w-20 h-20 rounded-xl bg-white/20 backdrop-blur-sm border-2 border-white/30 flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110">
              <AacPictogram iconKey="body-map" className="w-14 h-14" />
            </div>
            <div className="min-w-0">
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                {t.communication.openBodyMap}
              </h2>
              <p className="text-sm sm:text-base font-semibold text-white/90 mt-1">
                Front &amp; back body regions · Pain scale
              </p>
            </div>
          </div>
          <ArrowRight className="w-8 h-8 shrink-0 transition-transform duration-300 group-hover:translate-x-2 group-hover:scale-110" aria-hidden="true" />
        </Link>
      </div>

      {/* Single-Tap Immediate Urgent Phrases - Red Alert Style */}
      <section aria-labelledby="urgent-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 p-4 rounded-xl backdrop-blur-sm" style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', border: '1px solid' }}>
          <h2
            id="urgent-heading"
            className="text-lg font-bold flex items-center gap-2"
            style={{ color: 'var(--accent-primary)' }}
          >
            <PhoneCall className="w-5 h-5" aria-hidden="true" />
            <span>{t.communication.urgentBanner}</span>
          </h2>
          <span className="text-xs font-mono font-semibold" style={{ color: 'var(--text-secondary)' }}>
            Ministry of Health Emergency Ambulance: 1990 (Suwa Seriya)
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {urgentTiles.map((tile) => {
            const label = tile.labels[language] || tile.labels.en;
            const spoken = tile.spokenPhrase[language] || tile.spokenPhrase.en;
            return (
              <button
                key={tile.id}
                type="button"
                onClick={() => handleUrgentSpeak(spoken)}
                className={`rounded-2xl p-5 transition-all duration-200 cursor-pointer flex flex-col items-center justify-between gap-3 min-h-[146px] relative overflow-hidden ${
                  prefs.highContrastAac
                    ? 'bg-black text-yellow-300 border-2 border-yellow-300'
                    : ''
                }`}
                style={
                  !prefs.highContrastAac
                    ? {
                        background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 50%, #fca5a5 100%)',
                        color: '#7f1d1d',
                        border: '2px solid #ef4444',
                        boxShadow: 'var(--shadow-soft)'
                      }
                    : {}
                }
                onMouseEnter={(e) => {
                  if (!prefs.highContrastAac) {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = 'var(--shadow-elevated)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!prefs.highContrastAac) {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'var(--shadow-soft)';
                  }
                }}
              >
                <div className="w-full flex justify-end">
                  <Volume2 className="w-5 h-5 opacity-75" aria-hidden="true" />
                </div>
                <AacPictogram
                  iconKey={tile.iconKey}
                  highContrast={prefs.highContrastAac}
                  className="w-14 h-14 transition-transform duration-200"
                />
                <span className="text-base sm:text-lg font-extrabold text-center leading-tight">
                  {label}
                </span>
              </button>
            );
          })}
        </div>

        {statusNotice && (
          <InfoPanel title="Active Communication Output" tone="info">
            {statusNotice}
          </InfoPanel>
        )}
      </section>

      {/* Accessibility Profile Quick Setup */}
      <AccessibilityProfileBar />
    </div>
  );
};
