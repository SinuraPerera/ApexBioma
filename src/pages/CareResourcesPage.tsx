import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, HeartHandshake, PhoneCall, ShieldCheck } from 'lucide-react';
import {
  SRI_LANKA_EMERGENCY_PROVENANCE,
  SRI_LANKA_EMERGENCY_RESOURCES,
} from '../data/sriLankaEmergency';
import { PRODUCT_SCOPE_BOUNDARY } from '../data/knowledgeRepository';
import { InfoPanel, MetadataRow, SurfaceCard } from '../components/ui/Primitives';

const secondaryLinkBtnClass =
  'inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d62828ff] focus-visible:ring-offset-2 whitespace-nowrap shrink-0 bg-white dark:bg-[#102135] text-[#003049ff] dark:text-[#eae2b7ff] border border-[#CBD5E1] dark:border-[#1F354D] hover:bg-[#eae2b7ff] dark:hover:bg-[#162B43] px-3.5 py-2 text-xs min-h-[36px]';

export const CareResourcesPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <header className="max-w-3xl space-y-2">
        <MetadataRow
          items={[
            'Sri Lanka Ministry of Health Reference',
            '1990 Suwa Seriya Verified',
            'Communication & Educational Support Only',
          ]}
        />
        <h1 className="text-3xl font-bold text-[#003049ff] dark:text-white">
          Care &amp; Official Sri Lankan Emergency Resources
        </h1>
        <p className="text-base text-[#475569] dark:text-[#9FB1C5]">
          Verified official Sri Lankan emergency contacts, communication preparation guides, and assistive technology support for patients, families, and clinicians.
        </p>
        <Link
          to="/science-care"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#d62828ff] dark:text-[#f77f00ff] hover:underline"
        >
          Explore Gene Technology, Disease Education &amp; Care Planning
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
        </Link>
      </header>

      <InfoPanel title="Verified Official Sri Lankan Emergency Hotlines" tone="warning">
        <div className="space-y-3 mt-1">
          <p className="text-xs sm:text-sm leading-relaxed">
            The Ministry of Health, Sri Lanka lists <strong>1990 (Suwa Seriya)</strong> as the official, free 24/7 island-wide pre-hospital emergency ambulance service.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {SRI_LANKA_EMERGENCY_RESOURCES.map((item) => (
              <div
                key={item.id}
                className={`rounded-lg border p-3 space-y-1 ${
                  item.primaryMedicalEmergency
                    ? 'bg-white dark:bg-[#003049ff] border-amber-400 dark:border-amber-600'
                    : 'bg-white/80 dark:bg-[#003049ff]/80 border-amber-200 dark:border-amber-800/60'
                }`}
              >
                <div className="flex items-center gap-2 font-mono text-base font-bold text-[#003049ff] dark:text-white">
                  <PhoneCall className="w-4 h-4 text-[#d62828ff] dark:text-[#f77f00ff]" aria-hidden="true" />
                  <span>{item.number}</span>
                </div>
                <div className="text-xs font-semibold text-[#003049ff] dark:text-white">
                  {item.serviceName}
                </div>
                <div className="text-[11px] text-[#475569] dark:text-[#9FB1C5]">
                  {item.coverage} · {item.cost}
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs">
            <span className="text-[#475569] dark:text-[#CBD5E1]">
              Verified against: <strong>{SRI_LANKA_EMERGENCY_PROVENANCE.authority}</strong> (Checked {SRI_LANKA_EMERGENCY_PROVENANCE.lastVerified})
            </span>
            <a
              href={SRI_LANKA_EMERGENCY_PROVENANCE.suwaSeriyaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 min-h-[24px] font-semibold text-[#d62828ff] dark:text-[#f77f00ff] hover:underline"
            >
              <span>1990 Suwa Seriya (1990.lk)</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <a
              href={SRI_LANKA_EMERGENCY_PROVENANCE.ministryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 min-h-[24px] font-semibold text-[#d62828ff] dark:text-[#f77f00ff] hover:underline"
            >
              <span>Ministry of Health (health.gov.lk)</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </InfoPanel>

      <InfoPanel title="Educational & Communication-Support Scope Notice" tone="info">
        <div className="flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            {PRODUCT_SCOPE_BOUNDARY} {SRI_LANKA_EMERGENCY_PROVENANCE.scopeNotice}
          </span>
        </div>
      </InfoPanel>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SurfaceCard className="space-y-3">
          <HeartHandshake className="w-6 h-6 text-[#d62828ff]" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-[#003049ff] dark:text-white">
            Hospital Visit Preparation
          </h2>
          <p className="text-sm text-[#475569] dark:text-[#9FB1C5] leading-relaxed">
            Pre-build personal AAC tiles in English, Sinhala, or Tamil for medication names, allergies, and preferred communication method before outpatient clinic visits.
          </p>
          <Link to="/communication/board" className={secondaryLinkBtnClass}>
            Open AAC Board
          </Link>
        </SurfaceCard>

        <SurfaceCard className="space-y-3">
          <h2 className="text-lg font-semibold text-[#003049ff] dark:text-white">
            Non-Verbal Pain Reporting
          </h2>
          <p className="text-sm text-[#475569] dark:text-[#9FB1C5] leading-relaxed">
            Use the JeevaVoice Body Map to point directly to anatomical regions, specify discomfort intensity (1–10), and show clinicians clear trilingual descriptions.
          </p>
          <Link to="/communication/body-map" className={secondaryLinkBtnClass}>
            Open Body Map
          </Link>
        </SurfaceCard>

        <SurfaceCard className="space-y-3">
          <h2 className="text-lg font-semibold text-[#003049ff] dark:text-white">
            Caregiver &amp; Clinician Guidance
          </h2>
          <p className="text-sm text-[#475569] dark:text-[#9FB1C5] leading-relaxed">
            Allow extra response time, confirm yes/no understanding visually, and verify whether the device’s browser includes a local Sinhala or Tamil speech synthesis voice.
          </p>
          <Link to="/settings" className={secondaryLinkBtnClass}>
            Check Voice &amp; Display Settings
          </Link>
        </SurfaceCard>
      </div>
    </div>
  );
};
