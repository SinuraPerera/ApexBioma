import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Dna,
  HeartPulse,
  Microscope,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import {
  Button,
  InfoPanel,
  MetadataRow,
  SurfaceCard,
} from '../components/ui/Primitives';

const GENE_TECHNOLOGIES = [
  {
    id: 'crispr',
    name: 'CRISPR Gene Editing',
    summary: 'A programmable guide RNA directs a nuclease to a chosen DNA sequence for editing.',
    uses: 'Research, disease-model creation, and experimental therapies.',
    limits: 'Off-target edits, delivery challenges, mosaicism, and long-term unknowns.',
    safety: 'Human germline editing is not a routine clinical service and remains ethically restricted.',
  },
  {
    id: 'therapy',
    name: 'Gene Therapy',
    summary: 'A therapeutic gene is delivered to cells to compensate for a missing or faulty gene.',
    uses: 'Selected inherited disorders and carefully controlled clinical trials.',
    limits: 'Immune responses, vector delivery, durability, and cost.',
    safety: 'Only regulated clinical programs can determine candidacy and benefit.',
  },
  {
    id: 'pharmacogenomics',
    name: 'Pharmacogenomics',
    summary: 'Genetic variants can influence how a person metabolizes or responds to medicine.',
    uses: 'Personalizing drug selection or dose where validated evidence exists.',
    limits: 'Genetics is only one factor; kidney/liver function and interactions also matter.',
    safety: 'A clinician should interpret test results before changing medication.',
  },
  {
    id: 'testing',
    name: 'Genetic Testing',
    summary: 'Laboratory tests examine DNA to identify variants linked to inherited risk or diagnosis.',
    uses: 'Family-risk assessment, diagnostic work-up, and reproductive planning.',
    limits: 'A variant may be uncertain, incidental, or insufficient to predict disease.',
    safety: 'Pre-test and post-test counseling helps explain benefits, limits, and privacy.',
  },
] as const;

const DISEASE_STAGES = [
  {
    id: 'mechanism',
    label: '1. Mechanism',
    title: 'Understand what changed',
    text: 'Study the affected cell, tissue, organ, immune response, or genetic pathway.',
  },
  {
    id: 'diagnosis',
    label: '2. Diagnosis',
    title: 'Recognize evidence',
    text: 'Compare symptoms with examination, laboratory tests, imaging, and differential diagnosis.',
  },
  {
    id: 'treatment',
    label: '3. Treatment',
    title: 'Match evidence to care',
    text: 'Learn how medicines, procedures, rehabilitation, and monitoring can address a disease.',
  },
  {
    id: 'prevention',
    label: '4. Prevention',
    title: 'Reduce avoidable risk',
    text: 'Review vaccination, screening, lifestyle, infection control, and follow-up guidance.',
  },
] as const;

const CARE_CHECKLIST = [
  'Prepare a short symptom and medication summary',
  'Write allergies and adverse reactions',
  'Bring a trusted caregiver or communication support',
  'Confirm the appointment, clinic, and transport plan',
  'Ask for plain-language explanation and written instructions',
  'Record follow-up dates and red flags',
] as const;

type GeneTechnologyId = (typeof GENE_TECHNOLOGIES)[number]['id'];
type DiseaseStageId = (typeof DISEASE_STAGES)[number]['id'];

export const ScienceCareHubPage: React.FC = () => {
  const [selectedGeneTechnology, setSelectedGeneTechnology] =
    useState<GeneTechnologyId>(GENE_TECHNOLOGIES[0].id);
  const [selectedDiseaseStage, setSelectedDiseaseStage] =
    useState<DiseaseStageId>(DISEASE_STAGES[0].id);
  const [checkedCareItems, setCheckedCareItems] = useState<Record<string, boolean>>({});

  const selectedTechnology = GENE_TECHNOLOGIES.find(
    (item) => item.id === selectedGeneTechnology
  ) ?? GENE_TECHNOLOGIES[0];
  const selectedStage = DISEASE_STAGES.find(
    (item) => item.id === selectedDiseaseStage
  ) ?? DISEASE_STAGES[0];
  const completedCareItems = useMemo(
    () => CARE_CHECKLIST.filter((item) => checkedCareItems[item]).length,
    [checkedCareItems]
  );

  const toggleCareItem = (item: string) => {
    setCheckedCareItems((current) => ({ ...current, [item]: !current[item] }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="max-w-4xl space-y-4">
        <MetadataRow
          items={[
            'JeevaScience',
            'Gene Technology',
            'Disease Education',
            'Patient-Care Planning',
          ]}
        />
        <h1
          className="text-3xl sm:text-4xl font-bold text-balance"
          style={{ color: 'var(--text-primary)' }}
        >
          Science, Disease &amp; Patient-Care Hub
        </h1>
        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Explore gene technology, learn how diseases are studied and managed, and prepare
          clearer patient-care conversations. This educational hub does not diagnose or replace
          licensed clinical advice.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/biology"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg btn-primary text-sm font-semibold"
          >
            <Microscope className="w-4 h-4" aria-hidden="true" />
            <span>Browse Biology Modules</span>
          </Link>
          <Link
            to="/ai-assistant?mode=general-biology"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg btn-secondary text-sm font-semibold"
          >
            <Bot className="w-4 h-4" aria-hidden="true" />
            <span>Ask the Biology Tutor</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          {
            icon: Dna,
            title: 'Gene Technology',
            text: 'Understand editing, therapy, testing, and pharmacogenomics.',
          },
          {
            icon: Microscope,
            title: 'Disease Solutions',
            text: 'Follow mechanism, diagnosis, treatment, and prevention pathways.',
          },
          {
            icon: HeartPulse,
            title: 'Patient Care',
            text: 'Prepare questions, records, communication, and follow-up plans.',
          },
        ].map((feature) => (
          <SurfaceCard key={feature.title} className="space-y-3">
            <feature.icon className="w-7 h-7" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
            <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              {feature.title}
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {feature.text}
            </p>
          </SurfaceCard>
        ))}
      </div>

      <section className="space-y-5" aria-labelledby="gene-tech-heading">
        <div className="space-y-2">
          <h2 id="gene-tech-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Gene Technology Explorer
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Select a technology to see its purpose, current applications, limitations, and safety boundaries.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            {GENE_TECHNOLOGIES.map((technology) => (
              <button
                key={technology.id}
                type="button"
                aria-pressed={selectedGeneTechnology === technology.id}
                onClick={() => setSelectedGeneTechnology(technology.id)}
                className="rounded-xl border p-4 text-left transition-all cursor-pointer"
                style={{
                  borderColor:
                    selectedGeneTechnology === technology.id
                      ? 'var(--accent-primary)'
                      : 'var(--border-default)',
                  backgroundColor:
                    selectedGeneTechnology === technology.id
                      ? 'var(--bg-subtle)'
                      : 'var(--bg-card)',
                  color: 'var(--text-primary)',
                }}
              >
                <span className="font-semibold">{technology.name}</span>
              </button>
            ))}
          </div>

          <SurfaceCard className="lg:col-span-8 space-y-4">
            <div className="flex items-center gap-3">
              <Dna className="w-6 h-6" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
              <h3 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
                {selectedTechnology.name}
              </h3>
            </div>
            <p style={{ color: 'var(--text-secondary)' }}>{selectedTechnology.summary}</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              {[
                ['Current uses', selectedTechnology.uses],
                ['Key limits', selectedTechnology.limits],
                ['Safety boundary', selectedTechnology.safety],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg p-3" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                  <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>{label}</div>
                  <p className="mt-1 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{value}</p>
                </div>
              ))}
            </div>
          </SurfaceCard>
        </div>
      </section>

      <section className="space-y-5" aria-labelledby="disease-stage-heading">
        <div className="space-y-2">
          <h2 id="disease-stage-heading" className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Disease-Solution Learning Path
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Learn the sequence used to study a disease from biological mechanism to prevention.
          </p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {DISEASE_STAGES.map((stage) => (
            <Button
              key={stage.id}
              variant={selectedDiseaseStage === stage.id ? 'primary' : 'secondary'}
              onClick={() => setSelectedDiseaseStage(stage.id)}
              aria-pressed={selectedDiseaseStage === stage.id}
              className="h-full"
            >
              {stage.label}
            </Button>
          ))}
        </div>
        <SurfaceCard className="flex flex-col sm:flex-row sm:items-center gap-4">
          <Stethoscope className="w-8 h-8 shrink-0" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
          <div>
            <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              {selectedStage.title}
            </h3>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
              {selectedStage.text}
            </p>
          </div>
        </SurfaceCard>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6" aria-labelledby="care-plan-heading">
        <SurfaceCard className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-3">
            <HeartPulse className="w-6 h-6" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
            <h2 id="care-plan-heading" className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              Patient-Care Preparation Checklist
            </h2>
          </div>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Check each item as you prepare for an appointment or care conversation.
          </p>
          <div className="space-y-2">
            {CARE_CHECKLIST.map((item) => {
              const checked = Boolean(checkedCareItems[item]);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleCareItem(item)}
                  aria-pressed={checked}
                  className="w-full flex items-center gap-3 rounded-lg border p-3 text-left cursor-pointer"
                  style={{
                    borderColor: checked ? 'var(--accent-primary)' : 'var(--border-default)',
                    backgroundColor: checked ? 'var(--bg-subtle)' : 'var(--bg-card)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <CheckCircle2
                    className="w-5 h-5 shrink-0"
                    style={{ color: checked ? 'var(--accent-primary)' : 'var(--text-muted)' }}
                    aria-hidden="true"
                  />
                  <span className="text-sm">{item}</span>
                </button>
              );
            })}
          </div>
          <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Prepared: {completedCareItems}/{CARE_CHECKLIST.length}
          </div>
        </SurfaceCard>

        <div className="lg:col-span-5 space-y-5">
          <InfoPanel title="Educational and clinical boundary" tone="warning">
            Gene technology and disease content is for learning. A clinician should interpret
            genetic tests, diagnose conditions, prescribe treatment, and determine urgent care.
          </InfoPanel>
          <SurfaceCard className="space-y-3">
            <ShieldCheck className="w-6 h-6" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
            <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              Continue with verified care resources
            </h3>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Use official emergency contacts, communication tools, and local care guidance.
            </p>
            <Link
              to="/care"
              className="inline-flex items-center gap-2 font-semibold text-sm"
              style={{ color: 'var(--accent-primary)' }}
            >
              <span>Open Care &amp; Emergency Resources</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </SurfaceCard>
        </div>
      </section>
    </div>
  );
};
