import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { getDictionary } from '../i18n';
import { ANATOMICAL_ASSET_REGISTRY } from '../data/anatomyData';
import {
  AI_NON_AUTHORITY_POLICY,
  CURATED_SOURCES,
  EDITORIAL_REVIEW_WORKFLOW,
  PRODUCT_SCOPE_BOUNDARY,
  WHO_AI_GOVERNANCE_PRINCIPLES,
} from '../data/knowledgeRepository';
import { auditKnowledgeProvenance } from '../utils/knowledgeRetrieval';
import { InfoPanel, MetadataRow, SurfaceCard } from '../components/ui/Primitives';

export const AdminPage: React.FC = () => {
  const langs = ['en', 'si', 'ta'] as const;

  const provenanceAudit = useMemo(() => auditKnowledgeProvenance(), []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <header className="space-y-2">
        <MetadataRow
          items={[
            'Platform Governance',
            'WHO AI Ethics & 2026 Research Oversight',
            'Educational & Communication Scope',
          ]}
        />
        <h1 className="text-3xl font-bold text-[#003049ff] dark:text-white">
          Clinical Content, WHO AI Ethics &amp; Governance Console
        </h1>
        <p className="text-base text-[#475569] dark:text-[#9FB1C5]">
          Audit source traceability, structured review processes, WHO AI governance &amp; 2026 health-research oversight alignment, and strict educational boundaries.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <InfoPanel title="AI Non-Authority & Human Oversight Policy" tone="warning">
          <div className="flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1.5">
              <p className="font-semibold">{PRODUCT_SCOPE_BOUNDARY}</p>
              <p>{AI_NON_AUTHORITY_POLICY}</p>
            </div>
          </div>
        </InfoPanel>

        <InfoPanel title="Critical Medical Translation & Emergency Accuracy Policy" tone="info">
          <div className="flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              ApexBioma prohibits unreviewed runtime machine translation for critical clinical and emergency phrases. All Sinhala and Tamil medical UI strings are maintained in audited translation resources, and Sri Lankan emergency hotlines reference verified Ministry of Health &amp; 1990 Suwa Seriya information.
            </span>
          </div>
        </InfoPanel>
      </div>

      {/* WHO AI Governance & 2026 Research Oversight */}
      <SurfaceCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-[#003049ff] dark:text-white">
              WHO AI Guidance &amp; 2026 Ethical Oversight Alignment
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#9FB1C5]">
              Grounded in WHO Ethics &amp; Governance of AI for Health (human rights, safety, accountability, human oversight) and 2026 WHO ethical oversight of AI-related health research.
            </p>
          </div>
          <Link to="/library" className="inline-flex items-center min-h-[24px] text-xs font-semibold text-[#d62828ff] dark:text-[#f77f00ff] hover:underline">
            View WHO Citations in Library →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {WHO_AI_GOVERNANCE_PRINCIPLES.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#003049ff] p-4 space-y-2"
            >
              <div className="text-[11px] font-semibold text-[#d62828ff] dark:text-[#f77f00ff]">
                {item.whoReference}
              </div>
              <h3 className="text-sm font-semibold text-[#003049ff] dark:text-white">
                {item.pillar}
              </h3>
              <p className="text-xs text-[#475569] dark:text-[#B5C5D6] leading-relaxed">
                {item.summary}
              </p>
              <p className="text-xs text-[#003049ff] dark:text-[#eae2b7ff] leading-relaxed pt-1 border-t border-[#E3EAF0] dark:border-[#1F354D]">
                <span className="font-semibold">Platform Practice: </span>
                {item.platformImplementation}
              </p>
            </div>
          ))}
        </div>
      </SurfaceCard>

      {/* Live Source Provenance & Review Coverage Audit */}
      <SurfaceCard className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-[#003049ff] dark:text-white">
              Live Source Traceability &amp; Review Coverage Audit
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#9FB1C5]">
              {provenanceAudit.healthy
                ? `Integrity passed: all records resolve to ${provenanceAudit.totalVerifiedSources} curated sources with 0 broken source IDs and verified anti-hallucination citation filtering active.`
                : `Integrity warning: ${provenanceAudit.brokenSourceRefs.length} broken source references detected.`}
            </p>
          </div>
          <Link to="/library" className="inline-flex items-center min-h-[24px] text-xs font-semibold text-[#d62828ff] dark:text-[#f77f00ff] hover:underline">
            Inspect All {CURATED_SOURCES.length} Verified Sources →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E3EAF0] dark:border-[#1F354D] text-xs text-[#64748B] dark:text-[#9FB1C5]">
                <th className="py-2.5 px-3 font-semibold">Content Domain</th>
                <th className="py-2.5 px-3 font-semibold">Traceable Coverage</th>
                <th className="py-2.5 px-3 font-semibold">Primary Verification Anchors</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3EAF0] dark:divide-[#1F354D]">
              {provenanceAudit.domains.map((row) => (
                <tr key={row.id}>
                  <td className="py-3 px-3 font-medium text-[#003049ff] dark:text-white">
                    {row.label}
                  </td>
                  <td className="py-3 px-3 font-mono text-xs tabular-nums text-[#d62828ff] dark:text-[#f77f00ff] font-semibold">
                    {row.verified} / {row.total} verified
                  </td>
                  <td className="py-3 px-3 text-xs text-[#64748B] dark:text-[#9FB1C5]">
                    {row.anchor}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SurfaceCard>

      {/* 4-Stage Editorial Review Process */}
      <SurfaceCard className="space-y-4">
        <h2 className="text-lg font-semibold text-[#003049ff] dark:text-white">
          4-Stage Editorial Review Workflow
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {EDITORIAL_REVIEW_WORKFLOW.map((stage) => (
            <div
              key={stage.step}
              className="rounded-xl border border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#003049ff] p-4 space-y-1.5"
            >
              <div className="font-mono text-xs font-bold text-[#d62828ff] dark:text-[#f77f00ff]">
                STAGE {stage.step}
              </div>
              <h3 className="text-sm font-semibold text-[#003049ff] dark:text-white">
                {stage.title}
              </h3>
              <p className="text-xs text-[#64748B] dark:text-[#9FB1C5] leading-relaxed">
                {stage.detail}
              </p>
            </div>
          ))}
        </div>
      </SurfaceCard>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {langs.map((code) => {
          const dict = getDictionary(code);
          return (
            <SurfaceCard key={code} className="space-y-2">
              <MetadataRow items={[`Locale: ${code}`, `Status: ${dict.reviewStatus}`]} />
              <h2 className="text-lg font-semibold text-[#003049ff] dark:text-white">
                {dict.languageName} ({dict.nativeLabel})
              </h2>
              <p className="text-sm text-[#64748B] dark:text-[#9FB1C5]">
                Core navigation, AAC phrases, body map labels, and disclaimers verified in structured dictionary.
              </p>
            </SurfaceCard>
          );
        })}
      </div>

      <SurfaceCard className="space-y-4">
        <h2 className="text-lg font-semibold text-[#003049ff] dark:text-white">
          Anatomical Asset Verification Status ({ANATOMICAL_ASSET_REGISTRY.length} Registered)
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E3EAF0] dark:border-[#1F354D] text-xs text-[#64748B] dark:text-[#9FB1C5]">
                <th className="py-2.5 px-3 font-semibold">Asset ID</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
                <th className="py-2.5 px-3 font-semibold">License</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3EAF0] dark:divide-[#1F354D]">
              {ANATOMICAL_ASSET_REGISTRY.map((a) => (
                <tr key={a.id}>
                  <td className="py-3 px-3 font-mono text-xs">{a.id}</td>
                  <td className="py-3 px-3 text-xs">{a.status}</td>
                  <td className="py-3 px-3 text-xs text-[#64748B] dark:text-[#9FB1C5]">{a.license}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SurfaceCard>
    </div>
  );
};
