import React, { useMemo, useState } from 'react';
import {
  computeBohrDissociationCurve,
  computeCardiacHemodynamics,
  computeMichaelisMentenCurve,
  computePunnettSquare,
  transcribeTranslateDna,
  type EnzymeInhibitorMode,
  type ParentGenotype,
} from '../../utils/biologyLogic';
import { SurfaceCard } from '../ui/Primitives';

const GENOTYPE_CHOICES: ParentGenotype[] = ['AA', 'Aa', 'aa'];

const DNA_PRESETS = [
  { label: 'Beta-Globin Normal (Glu)', template: 'TACCTCACTTGA' },
  { label: 'Sickle Variant (Val)', template: 'TACCACACTTGA' },
  { label: 'Start + Hydrophobic Motif', template: 'TACAAAAAATTTATT' },
];

export const GeneticsPunnettAndDnaLab: React.FC = () => {
  const [tab, setTab] = useState<'punnett' | 'dna'>('punnett');
  const [parent1, setParent1] = useState<ParentGenotype>('Aa');
  const [parent2, setParent2] = useState<ParentGenotype>('Aa');
  const [dnaInput, setDnaInput] = useState('TACCTCACTTGA');

  const punnett = useMemo(
    () => computePunnettSquare(parent1, parent2),
    [parent1, parent2]
  );

  const transcription = useMemo(
    () => transcribeTranslateDna(dnaInput),
    [dnaInput]
  );

  return (
    <SurfaceCard className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-[#003049ff] dark:text-white">
            Interactive Genetics Lab: Mendelian Punnett Solver &amp; DNA Translator
          </h3>
          <p className="text-xs text-[#64748B] dark:text-[#9FB1C5] mt-0.5">
            Model monohybrid allelic crosses or transcribe 3′→5′ DNA templates into mRNA codons and amino acids.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] p-0.5 bg-[#eae2b7ff] dark:bg-[#003049ff]">
          <button
            type="button"
            onClick={() => setTab('punnett')}
            aria-pressed={tab === 'punnett'}
            className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
              tab === 'punnett'
                ? 'bg-white dark:bg-[#102135] text-[#003049ff] dark:text-white shadow-2xs'
                : 'text-[#64748B] dark:text-[#9FB1C5]'
            }`}
          >
            Punnett Square
          </button>
          <button
            type="button"
            onClick={() => setTab('dna')}
            aria-pressed={tab === 'dna'}
            className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
              tab === 'dna'
                ? 'bg-white dark:bg-[#102135] text-[#003049ff] dark:text-white shadow-2xs'
                : 'text-[#64748B] dark:text-[#9FB1C5]'
            }`}
          >
            DNA &amp; Codon Lab
          </button>
        </div>
      </div>

      {tab === 'punnett' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[#64748B] dark:text-[#9FB1C5]">
                Parent 1 Genotype
              </div>
              <div className="grid grid-cols-3 gap-2">
                {GENOTYPE_CHOICES.map((g) => (
                  <button
                    key={`p1-${g}`}
                    type="button"
                    onClick={() => setParent1(g)}
                    aria-pressed={parent1 === g}
                    className={`py-2 rounded-lg border font-mono text-sm font-bold cursor-pointer ${
                      parent1 === g
                        ? 'bg-[#d62828ff] text-white border-[#d62828ff]'
                        : 'bg-[#eae2b7ff] dark:bg-[#162B43] border-[#E3EAF0] dark:border-[#1F354D] text-[#003049ff] dark:text-white'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[#64748B] dark:text-[#9FB1C5]">
                Parent 2 Genotype
              </div>
              <div className="grid grid-cols-3 gap-2">
                {GENOTYPE_CHOICES.map((g) => (
                  <button
                    key={`p2-${g}`}
                    type="button"
                    onClick={() => setParent2(g)}
                    aria-pressed={parent2 === g}
                    className={`py-2 rounded-lg border font-mono text-sm font-bold cursor-pointer ${
                      parent2 === g
                        ? 'bg-[#003049ff] text-white border-[#003049ff] dark:bg-[#f77f00ff] dark:text-[#003049ff] dark:border-[#f77f00ff]'
                        : 'bg-[#eae2b7ff] dark:bg-[#162B43] border-[#E3EAF0] dark:border-[#1F354D] text-[#003049ff] dark:text-white'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-[#EFF4F9] dark:bg-[#162B43] space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#64748B] dark:text-[#9FB1C5]">Genotype Count (AA : Aa : aa)</span>
                <span className="font-mono font-bold tabular-nums text-[#003049ff] dark:text-white">
                  {punnett.genotypeCounts.AA} : {punnett.genotypeCounts.Aa} : {punnett.genotypeCounts.aa}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B] dark:text-[#9FB1C5]">Dominant Phenotype (AA + Aa)</span>
                <span className="font-mono font-bold tabular-nums text-[#d62828ff] dark:text-[#f77f00ff]">
                  {punnett.dominantPhenotypePercent}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B] dark:text-[#9FB1C5]">Recessive Phenotype (aa)</span>
                <span className="font-mono font-bold tabular-nums text-[#003049ff] dark:text-white">
                  {punnett.recessivePhenotypePercent}%
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="max-w-sm mx-auto">
              <div className="grid grid-cols-3 gap-2 text-center font-mono">
                <div className="p-2 text-xs text-[#64748B] dark:text-[#9FB1C5] flex items-center justify-center">
                  {parent1} × {parent2}
                </div>
                <div className="p-2.5 rounded-lg bg-[#eae2b7ff] dark:bg-[#3A1515] text-sm font-bold text-[#d62828ff] dark:text-[#f77f00ff]">
                  {punnett.p2Gametes[0]}
                </div>
                <div className="p-2.5 rounded-lg bg-[#eae2b7ff] dark:bg-[#3A1515] text-sm font-bold text-[#d62828ff] dark:text-[#f77f00ff]">
                  {punnett.p2Gametes[1]}
                </div>

                <div className="p-2.5 rounded-lg bg-[#eae2b7ff] dark:bg-[#3A1515] text-sm font-bold text-[#003049ff] dark:text-white flex items-center justify-center">
                  {punnett.p1Gametes[0]}
                </div>
                {[0, 1].map((idx) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-xl border text-base font-bold ${
                      punnett.cells[idx] === 'aa'
                        ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200'
                        : 'bg-[#eae2b7ff] dark:bg-[#162B43] border-[#E3EAF0] dark:border-[#1F354D] text-[#003049ff] dark:text-white'
                    }`}
                  >
                    {punnett.cells[idx]}
                  </div>
                ))}

                <div className="p-2.5 rounded-lg bg-[#eae2b7ff] dark:bg-[#3A1515] text-sm font-bold text-[#003049ff] dark:text-white flex items-center justify-center">
                  {punnett.p1Gametes[1]}
                </div>
                {[2, 3].map((idx) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-xl border text-base font-bold ${
                      punnett.cells[idx] === 'aa'
                        ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200'
                        : 'bg-[#eae2b7ff] dark:bg-[#162B43] border-[#E3EAF0] dark:border-[#1F354D] text-[#003049ff] dark:text-white'
                    }`}
                  >
                    {punnett.cells[idx]}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {DNA_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setDnaInput(preset.template)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                    dnaInput === preset.template
                      ? 'bg-[#003049ff] text-white border-[#003049ff] dark:bg-[#d62828ff] dark:border-[#d62828ff]'
                      : 'bg-[#eae2b7ff] dark:bg-[#162B43] border-[#E3EAF0] dark:border-[#1F354D] text-[#003049ff] dark:text-[#eae2b7ff]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <span className="font-mono text-xs tabular-nums text-[#d62828ff] dark:text-[#f77f00ff]">
              GC Content: {transcription.gcPercent}%
            </span>
          </div>

          <div>
            <label
              htmlFor="dna-template-input"
              className="block text-xs font-semibold text-[#64748B] dark:text-[#9FB1C5] mb-1"
            >
              3′→5′ DNA Template Strand (A, T, G, C — up to 18 bases)
            </label>
            <input
              id="dna-template-input"
              type="text"
              value={dnaInput}
              onChange={(e) => setDnaInput(e.target.value)}
              className="w-full rounded-lg border border-[#CBD5E1] dark:border-[#1F354D] bg-white dark:bg-[#003049ff] px-3.5 py-2 font-mono text-sm uppercase tracking-wider text-[#003049ff] dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-lg bg-[#EFF4F9] dark:bg-[#162B43] p-4 text-xs">
            <div>
              <div className="text-[#64748B] dark:text-[#9FB1C5]">3′→5′ Template DNA</div>
              <div className="mt-1 font-mono font-bold text-[#003049ff] dark:text-white tracking-wider">
                {transcription.sanitizedTemplate}
              </div>
            </div>
            <div>
              <div className="text-[#64748B] dark:text-[#9FB1C5]">5′→3′ Coding DNA</div>
              <div className="mt-1 font-mono font-bold text-[#003049ff] dark:text-white tracking-wider">
                {transcription.complementaryDna}
              </div>
            </div>
            <div>
              <div className="text-[#64748B] dark:text-[#9FB1C5]">5′→3′ mRNA Transcript</div>
              <div className="mt-1 font-mono font-bold text-[#d62828ff] dark:text-[#f77f00ff] tracking-wider">
                {transcription.mrnaStrand}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {transcription.codons.map((c, idx) => (
              <div
                key={`${c.codon}-${idx}`}
                className="px-3 py-2 rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#003049ff] text-xs"
              >
                <div className="font-mono font-bold text-[#d62828ff] dark:text-[#f77f00ff]">
                  {c.codon}
                </div>
                <div className="text-[#003049ff] dark:text-white font-medium mt-0.5">
                  {c.aminoAcid}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </SurfaceCard>
  );
};

interface MicroSpecimen {
  id: string;
  name: string;
  classification: string;
  gramAppearance: string;
  envelopeLayers: string[];
  susceptibilityNote: string;
  virulenceFactor: string;
}

const MICROBIAL_SPECIMENS: MicroSpecimen[] = [
  {
    id: 'gram-pos',
    name: 'Staphylococcus aureus',
    classification: 'Gram-Positive Cocci (Clusters)',
    gramAppearance: 'Deep Crystal-Violet Purple (retains CV-iodine complex)',
    envelopeLayers: [
      'Thick cross-linked Peptidoglycan mesh (20–80 nm)',
      'Teichoic & Lipoteichoic acid anchors',
      'Inner Phospholipid Cytoplasmic Membrane',
    ],
    susceptibilityNote: 'Beta-lactam penicillins & vancomycin target D-Ala-D-Ala peptidoglycan cross-linking.',
    virulenceFactor: 'Protein A binds Fc region of IgG to evade opsonization.',
  },
  {
    id: 'gram-neg',
    name: 'Escherichia coli',
    classification: 'Gram-Negative Bacilli (Rods)',
    gramAppearance: 'Safranin Pink / Red (outer lipid dissolves in alcohol wash)',
    envelopeLayers: [
      'Outer Asymmetric Membrane with Lipopolysaccharide (LPS / Lipid A)',
      'Periplasmic Space with beta-lactamase enzymes',
      'Thin Peptidoglycan Layer (2–7 nm)',
      'Inner Cytoplasmic Membrane',
    ],
    susceptibilityNote: 'Outer porin channels restrict bulky antibiotics; Lipid A acts as pyrogenic endotoxin.',
    virulenceFactor: 'Fimbriae mediate uroepithelial adherence; LPS activates TLR4.',
  },
  {
    id: 'acid-fast',
    name: 'Mycobacterium tuberculosis',
    classification: 'Acid-Fast Bacilli (Ziehl-Neelsen)',
    gramAppearance: 'Bright Carbolfuchsin Red against Methylene Blue',
    envelopeLayers: [
      'Dense Mycolic Acid waxy outer lipid coat',
      'Arabinogalactan polysaccharide scaffold',
      'Peptidoglycan basal wall',
    ],
    susceptibilityNote: 'Waxy mycolic acid blocks standard Gram stain; requires isoniazid-class mycolic synthesis inhibition.',
    virulenceFactor: 'Cord factor & inhibition of phagolysosome fusion inside macrophages.',
  },
];

const VIRAL_STEPS = [
  { step: '1. Attachment', detail: 'Viral surface glycoprotein (e.g., Hemagglutinin or gp120) binds specific host receptor.' },
  { step: '2. Penetration & Uncoating', detail: 'Receptor-mediated endocytosis or membrane fusion releases viral nucleic acid into cytoplasm/nucleus.' },
  { step: '3. Replication (Lytic vs. Lysogenic)', detail: 'Host polymerases or viral reverse transcriptase synthesize viral mRNA and genome copies; temperate phages may integrate as prophage.' },
  { step: '4. Assembly', detail: 'Capsid proteins self-assemble around newly replicated viral genomes.' },
  { step: '5. Release', detail: 'Enveloped viruses bud through host membranes; non-enveloped viruses lyse the host cell.' },
];

export const MicrobiologyEnvelopeLab: React.FC = () => {
  const [selectedId, setSelectedId] = useState(MICROBIAL_SPECIMENS[0].id);
  const [viralStep, setViralStep] = useState(0);
  const specimen =
    MICROBIAL_SPECIMENS.find((s) => s.id === selectedId) ?? MICROBIAL_SPECIMENS[0];

  return (
    <SurfaceCard className="space-y-5">
      <div>
        <h3 className="text-base font-semibold text-[#003049ff] dark:text-white">
          Interactive Microbiology Lab: Cell Envelope &amp; Viral Replication Inspector
        </h3>
        <p className="text-xs text-[#64748B] dark:text-[#9FB1C5] mt-0.5">
          Compare Gram-positive, Gram-negative, and acid-fast walls alongside the 5-stage viral cycle.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {MICROBIAL_SPECIMENS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelectedId(item.id)}
            aria-pressed={selectedId === item.id}
            className={`px-3.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
              selectedId === item.id
                ? 'bg-[#d62828ff] text-white border-[#d62828ff]'
                : 'bg-[#eae2b7ff] dark:bg-[#162B43] border-[#E3EAF0] dark:border-[#1F354D] text-[#003049ff] dark:text-white'
            }`}
          >
            {item.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 p-4 rounded-xl bg-[#EFF4F9] dark:bg-[#162B43] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-bold text-[#003049ff] dark:text-white">
              {specimen.classification}
            </div>
            <span className="text-xs font-mono text-[#d62828ff] dark:text-[#f77f00ff]">
              {specimen.gramAppearance}
            </span>
          </div>

          <div className="space-y-2">
            {specimen.envelopeLayers.map((layer, idx) => (
              <div
                key={layer}
                className="px-3 py-2 rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] bg-white dark:bg-[#003049ff] text-xs flex items-center gap-2.5"
              >
                <span className="font-mono font-bold text-[#d62828ff] dark:text-[#f77f00ff]">
                  L{idx + 1}
                </span>
                <span className="text-[#003049ff] dark:text-[#eae2b7ff]">{layer}</span>
              </div>
            ))}
          </div>

          <div className="text-xs space-y-1 text-[#475569] dark:text-[#CBD5E1]">
            <div>
              <strong className="text-[#003049ff] dark:text-white">Target Mechanism:</strong>{' '}
              {specimen.susceptibilityNote}
            </div>
            <div>
              <strong className="text-[#003049ff] dark:text-white">Host Interaction:</strong>{' '}
              {specimen.virulenceFactor}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 p-4 rounded-xl border border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#003049ff] space-y-3">
          <div className="text-xs font-semibold text-[#003049ff] dark:text-white">
            Viral Replication Cycle Stepper
          </div>
          <div className="flex flex-wrap gap-1.5">
            {VIRAL_STEPS.map((st, idx) => (
              <button
                key={st.step}
                type="button"
                onClick={() => setViralStep(idx)}
                className={`px-2.5 py-1 rounded-md border text-xs font-mono cursor-pointer ${
                  viralStep === idx
                    ? 'bg-[#003049ff] text-white border-[#003049ff] dark:bg-[#d62828ff] dark:border-[#d62828ff]'
                    : 'bg-white dark:bg-[#162B43] border-[#E3EAF0] dark:border-[#1F354D] text-[#64748B] dark:text-[#9FB1C5]'
                }`}
              >
                0{idx + 1}
              </button>
            ))}
          </div>
          <div className="space-y-1">
            <div className="text-sm font-semibold text-[#d62828ff] dark:text-[#f77f00ff]">
              {VIRAL_STEPS[viralStep].step}
            </div>
            <p className="text-xs text-[#003049ff] dark:text-[#eae2b7ff] leading-relaxed">
              {VIRAL_STEPS[viralStep].detail}
            </p>
          </div>
        </div>
      </div>
    </SurfaceCard>
  );
};

export const BiochemistryKineticsLab: React.FC = () => {
  const [vmax, setVmax] = useState(100);
  const [km, setKm] = useState(15);
  const [inhibitor, setInhibitor] = useState<EnzymeInhibitorMode>('none');
  const [factor, setFactor] = useState(2.2);

  const kinetics = useMemo(
    () => computeMichaelisMentenCurve(vmax, km, inhibitor, factor),
    [vmax, km, inhibitor, factor]
  );

  const toSvgX = (s: number) => 46 + (s / 100) * 330;
  const toSvgY = (v: number) => 196 - (v / 200) * 168;

  const basePath = kinetics.points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toSvgX(p.substrate)} ${toSvgY(p.baselineRate)}`)
    .join(' ');
  const activePath = kinetics.points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${toSvgX(p.substrate)} ${toSvgY(p.activeRate)}`)
    .join(' ');

  return (
    <SurfaceCard className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-[#003049ff] dark:text-white">
            Interactive Biochemistry Lab: Michaelis-Menten Enzyme Kinetics
          </h3>
          <p className="text-xs text-[#64748B] dark:text-[#9FB1C5] mt-0.5">
            Compare uninhibited catalysis (dashed) against competitive vs. noncompetitive inhibition (solid).
          </p>
        </div>
        <div className="font-mono text-xs tabular-nums text-[#d62828ff] dark:text-[#f77f00ff]">
          Effective Vmax: {kinetics.effectiveVmax} · Effective Km: {kinetics.effectiveKm} mM
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'none', label: 'Uninhibited Baseline' },
            { id: 'competitive', label: 'Competitive Inhibitor (+Km)' },
            { id: 'noncompetitive', label: 'Noncompetitive Inhibitor (−Vmax)' },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setInhibitor(m.id)}
            aria-pressed={inhibitor === m.id}
            className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
              inhibitor === m.id
                ? 'bg-[#003049ff] text-white border-[#003049ff] dark:bg-[#d62828ff] dark:border-[#d62828ff]'
                : 'bg-[#eae2b7ff] dark:bg-[#162B43] border-[#E3EAF0] dark:border-[#1F354D] text-[#003049ff] dark:text-[#eae2b7ff]'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
        <div className="lg:col-span-2">
          <svg
            viewBox="0 0 400 240"
            className="w-full h-auto max-h-[260px] rounded-lg bg-[#eae2b7ff] dark:bg-[#003049ff] border border-[#E3EAF0] dark:border-[#1F354D]"
            role="img"
            aria-label="Michaelis-Menten enzyme reaction velocity versus substrate concentration"
          >
            <line x1="46" y1="196" x2="380" y2="196" stroke="#94A3B8" strokeWidth="1.2" />
            <line x1="46" y1="22" x2="46" y2="196" stroke="#94A3B8" strokeWidth="1.2" />
            <line
              x1="46"
              y1={toSvgY(kinetics.effectiveVmax)}
              x2="380"
              y2={toSvgY(kinetics.effectiveVmax)}
              stroke="#CBD5E1"
              strokeDasharray="4 4"
              strokeWidth="1"
            />
            <text x="10" y={toSvgY(kinetics.effectiveVmax) + 4} fontSize="9.5" fill="#64748B">
              Vmax
            </text>
            <text x="14" y="198" fontSize="9.5" fill="#64748B">0</text>
            <text x="175" y="226" fontSize="10" fontWeight="600" fill="#64748B">
              Substrate [S] (mM)
            </text>
            <path d={basePath} fill="none" stroke="#94A3B8" strokeWidth="1.6" strokeDasharray="5 4" />
            <path d={activePath} fill="none" stroke="#d62828ff" strokeWidth="2.8" />
            <circle
              cx={toSvgX(20)}
              cy={toSvgY(kinetics.rateAt20mM)}
              r="4.5"
              fill="#fcbf49ff"
              stroke="#003049ff"
              strokeWidth="1.2"
            />
          </svg>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs font-medium mb-1">
              <label htmlFor="km-vmax-slider">Baseline Vmax</label>
              <span className="font-mono tabular-nums">{vmax} µM/min</span>
            </div>
            <input
              id="km-vmax-slider"
              type="range"
              min={40}
              max={160}
              step={10}
              value={vmax}
              onChange={(e) => setVmax(Number(e.target.value))}
              className="w-full accent-[#d62828ff]"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium mb-1">
              <label htmlFor="km-km-slider">Intrinsic Km</label>
              <span className="font-mono tabular-nums">{km} mM</span>
            </div>
            <input
              id="km-km-slider"
              type="range"
              min={5}
              max={45}
              step={5}
              value={km}
              onChange={(e) => setKm(Number(e.target.value))}
              className="w-full accent-[#d62828ff]"
            />
          </div>

          {inhibitor !== 'none' && (
            <div>
              <div className="flex justify-between text-xs font-medium mb-1">
                <label htmlFor="inhib-factor-slider">Inhibitor Factor (α)</label>
                <span className="font-mono tabular-nums">{factor.toFixed(1)}×</span>
              </div>
              <input
                id="inhib-factor-slider"
                type="range"
                min={1.4}
                max={3.6}
                step={0.2}
                value={factor}
                onChange={(e) => setFactor(Number(e.target.value))}
                className="w-full accent-[#d62828ff]"
              />
            </div>
          )}

          <div className="p-3 rounded-lg bg-[#EFF4F9] dark:bg-[#162B43] text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-[#64748B] dark:text-[#9FB1C5]">Velocity at [S] = 20 mM</span>
              <span className="font-mono font-bold tabular-nums text-[#d62828ff] dark:text-[#f77f00ff]">
                {kinetics.rateAt20mM} µM/min
              </span>
            </div>
            <p className="text-[#64748B] dark:text-[#9FB1C5]">
              {inhibitor === 'none'
                ? 'Reaction follows hyperbolic saturation approaching Vmax.'
                : inhibitor === 'competitive'
                ? 'Active-site competition raises apparent Km; high substrate restores Vmax.'
                : 'Allosteric/irreversible inhibition reduces active enzyme molecules, lowering Vmax.'}
            </p>
          </div>
        </div>
      </div>
    </SurfaceCard>
  );
};

export const PhysiologyBohrAndHemodynamicsLab: React.FC = () => {
  const [view, setView] = useState<'bohr' | 'cardiac'>('bohr');
  const [pH, setPH] = useState(7.4);
  const [pCO2, setPCO2] = useState(40);
  const [hr, setHr] = useState(72);
  const [sv, setSv] = useState(70);
  const [hb, setHb] = useState(14.5);

  const bohrPoints = useMemo(() => computeBohrDissociationCurve(pH, pCO2), [pH, pCO2]);
  const normalPoints = useMemo(() => computeBohrDissociationCurve(7.4, 40), []);
  const hemo = useMemo(() => computeCardiacHemodynamics(hr, sv, hb, 98), [hr, sv, hb]);

  const toSvgX = (pO2: number) => 46 + (pO2 / 100) * 330;
  const toSvgY = (sat: number) => 196 - (sat / 100) * 170;
  const activePath = bohrPoints
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toSvgX(p.pO2)} ${toSvgY(p.saturation)}`)
    .join(' ');
  const normalPath = normalPoints
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toSvgX(p.pO2)} ${toSvgY(p.saturation)}`)
    .join(' ');
  const satAt40 = bohrPoints.find((p) => p.pO2 === 40)?.saturation ?? 75;
  const stateLabel =
    pH < 7.35 || pCO2 > 45
      ? 'Right Shift (Enhanced O₂ Unloading to Tissues)'
      : pH > 7.45 || pCO2 < 35
      ? 'Left Shift (Higher Hemoglobin O₂ Affinity)'
      : 'Nominal Physiological Baseline';

  return (
    <SurfaceCard className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-[#003049ff] dark:text-white">
            Interactive Physiology Lab: Bohr O₂-Hb Curve &amp; Cardiac Hemodynamics
          </h3>
          <p className="text-xs text-[#64748B] dark:text-[#9FB1C5] mt-0.5">
            {view === 'bohr' ? stateLabel : hemo.regimeLabel}
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] p-0.5 bg-[#eae2b7ff] dark:bg-[#003049ff]">
          <button
            type="button"
            onClick={() => setView('bohr')}
            aria-pressed={view === 'bohr'}
            className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
              view === 'bohr'
                ? 'bg-white dark:bg-[#102135] text-[#003049ff] dark:text-white shadow-2xs'
                : 'text-[#64748B] dark:text-[#9FB1C5]'
            }`}
          >
            Bohr Dissociation Curve
          </button>
          <button
            type="button"
            onClick={() => setView('cardiac')}
            aria-pressed={view === 'cardiac'}
            className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
              view === 'cardiac'
                ? 'bg-white dark:bg-[#102135] text-[#003049ff] dark:text-white shadow-2xs'
                : 'text-[#64748B] dark:text-[#9FB1C5]'
            }`}
          >
            Cardiac Output &amp; DO₂
          </button>
        </div>
      </div>

      {view === 'bohr' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
          <div className="lg:col-span-2">
            <svg
              viewBox="0 0 400 242"
              className="w-full h-auto max-h-[260px] rounded-lg bg-[#eae2b7ff] dark:bg-[#003049ff] border border-[#E3EAF0] dark:border-[#1F354D]"
              role="img"
              aria-label="Oxygen hemoglobin dissociation curve interactive graph"
            >
              <line x1="46" y1="196" x2="380" y2="196" stroke="#94A3B8" strokeWidth="1.2" />
              <line x1="46" y1="22" x2="46" y2="196" stroke="#94A3B8" strokeWidth="1.2" />
              <line x1="46" y1={toSvgY(50)} x2="380" y2={toSvgY(50)} stroke="#CBD5E1" strokeDasharray="4 4" strokeWidth="1" />
              <text x="12" y={toSvgY(50) + 4} fontSize="10" fill="#64748B">50%</text>
              <text x="12" y="30" fontSize="10" fill="#64748B">100%</text>
              <text x="46" y="212" fontSize="9.5" fill="#64748B">0</text>
              <text x={toSvgX(40) - 6} y="212" fontSize="9.5" fill="#64748B">40</text>
              <text x={toSvgX(100) - 10} y="212" fontSize="9.5" fill="#64748B">100</text>
              <text x="182" y="232" fontSize="10" fontWeight="600" fill="#64748B">pO₂ (mmHg)</text>
              <path d={normalPath} fill="none" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="5 4" />
              <path d={activePath} fill="none" stroke="#d62828ff" strokeWidth="2.8" />
              <circle cx={toSvgX(40)} cy={toSvgY(satAt40)} r="4.5" fill="#fcbf49ff" stroke="#003049ff" strokeWidth="1.2" />
            </svg>
          </div>

          <div className="space-y-4">
            <div className="font-mono text-xs tabular-nums text-[#d62828ff] dark:text-[#f77f00ff]">
              At capillary pO₂ 40 mmHg: {satAt40}% HbO₂
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium mb-1">
                <label htmlFor="bohr-ph-slider">Blood pH Level</label>
                <span className="font-mono tabular-nums">{pH.toFixed(2)}</span>
              </div>
              <input
                id="bohr-ph-slider"
                type="range"
                min={7.0}
                max={7.7}
                step={0.05}
                value={pH}
                onChange={(e) => setPH(Number(e.target.value))}
                className="w-full accent-[#d62828ff]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium mb-1">
                <label htmlFor="bohr-co2-slider">Arterial/Tissue pCO₂</label>
                <span className="font-mono tabular-nums">{pCO2} mmHg</span>
              </div>
              <input
                id="bohr-co2-slider"
                type="range"
                min={20}
                max={70}
                step={2}
                value={pCO2}
                onChange={(e) => setPCO2(Number(e.target.value))}
                className="w-full accent-[#d62828ff]"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setPH(7.4);
                  setPCO2(40);
                }}
                className="px-2.5 py-1.5 rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] text-xs font-medium hover:bg-[#EFF4F9] dark:hover:bg-[#162B43] cursor-pointer"
              >
                Resting State
              </button>
              <button
                type="button"
                onClick={() => {
                  setPH(7.15);
                  setPCO2(60);
                }}
                className="px-2.5 py-1.5 rounded-lg border border-[#E3EAF0] dark:border-[#1F354D] text-xs font-medium hover:bg-[#EFF4F9] dark:hover:bg-[#162B43] cursor-pointer"
              >
                Active Muscle Sprint
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div>
              <div className="flex justify-between text-xs font-medium mb-1">
                <label htmlFor="hr-slider">Heart Rate (HR)</label>
                <span className="font-mono tabular-nums">{hr} bpm</span>
              </div>
              <input
                id="hr-slider"
                type="range"
                min={45}
                max={180}
                step={5}
                value={hr}
                onChange={(e) => setHr(Number(e.target.value))}
                className="w-full accent-[#d62828ff]"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium mb-1">
                <label htmlFor="sv-slider">Stroke Volume (SV)</label>
                <span className="font-mono tabular-nums">{sv} mL</span>
              </div>
              <input
                id="sv-slider"
                type="range"
                min={40}
                max={130}
                step={5}
                value={sv}
                onChange={(e) => setSv(Number(e.target.value))}
                className="w-full accent-[#d62828ff]"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-medium mb-1">
                <label htmlFor="hb-slider">Hemoglobin Concentration</label>
                <span className="font-mono tabular-nums">{hb.toFixed(1)} g/dL</span>
              </div>
              <input
                id="hb-slider"
                type="range"
                min={7.0}
                max={18.0}
                step={0.5}
                value={hb}
                onChange={(e) => setHb(Number(e.target.value))}
                className="w-full accent-[#d62828ff]"
              />
            </div>
          </div>

          <div className="lg:col-span-5 p-4 rounded-xl bg-[#EFF4F9] dark:bg-[#162B43] space-y-3 text-xs">
            <div className="flex justify-between">
              <span className="text-[#64748B] dark:text-[#9FB1C5]">Cardiac Output (HR × SV)</span>
              <span className="font-mono text-base font-bold tabular-nums text-[#d62828ff] dark:text-[#f77f00ff]">
                {hemo.cardiacOutputLMin} L/min
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B] dark:text-[#9FB1C5]">Arterial O₂ Content (CaO₂)</span>
              <span className="font-mono font-semibold tabular-nums text-[#003049ff] dark:text-white">
                {hemo.oxygenContentMlPerL} mL O₂/L
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#64748B] dark:text-[#9FB1C5]">Systemic O₂ Delivery (DO₂)</span>
              <span className="font-mono font-bold tabular-nums text-[#003049ff] dark:text-white">
                {hemo.oxygenDeliveryMlMin} mL/min
              </span>
            </div>
          </div>
        </div>
      )}
    </SurfaceCard>
  );
};

const ADAPTATIONS = [
  {
    id: 'hypertrophy',
    name: 'Hypertrophy',
    reversibility: 'Reversible Adaptation',
    mechanism: 'Increase in individual cell size driven by upregulated protein synthesis and organelle expansion.',
    example: 'Cardiomyocyte thickening in chronic systemic resistance training or hypertension.',
  },
  {
    id: 'hyperplasia',
    name: 'Hyperplasia',
    reversibility: 'Reversible Adaptation',
    mechanism: 'Increase in absolute cell number via growth-factor-driven mitosis in labile or stable tissues.',
    example: 'Compensatory hepatocyte proliferation following partial liver resection.',
  },
  {
    id: 'atrophy',
    name: 'Atrophy',
    reversibility: 'Reversible (early)',
    mechanism: 'Shrinkage in cell size and organelle number via ubiquitin-proteasome and autophagy pathways.',
    example: 'Skeletal muscle mass reduction during limb immobilization.',
  },
  {
    id: 'metaplasia',
    name: 'Metaplasia',
    reversibility: 'Reversible Stem Reprogramming',
    mechanism: 'Replacement of one mature differentiated cell type by another resilient to chronic irritation.',
    example: 'Pseudostratified ciliated airway epithelium shifting to stratified squamous epithelium.',
  },
  {
    id: 'apoptosis',
    name: 'Apoptosis vs. Necrosis',
    reversibility: 'Irreversible Cell Fate',
    mechanism: 'Apoptosis executes ATP-dependent caspase cleavage with intact membrane blebs (no inflammation); necrosis triggers cell swelling, membrane rupture, and acute inflammation.',
    example: 'Developmental interdigital webbing clearance (apoptosis) vs. ischemic infarction (coagulative necrosis).',
  },
];

const INFLAMMATION_CASCADE = [
  { stage: '01. Transient Vasoconstriction', detail: 'Brief neurogenic reflex lasts seconds following tissue trauma.' },
  { stage: '02. Vasodilation & Vascular Leak', detail: 'Histamine & nitric oxide dilate arterioles (redness/warmth) and retract endothelial junctions (protein-rich exudate edema).' },
  { stage: '03. Margination & Selectin Rolling', detail: 'Slowed capillary flow shifts neutrophils peripherally where E/P-selectins mediate transient rolling.' },
  { stage: '04. Integrin Firm Adhesion', detail: 'Chemokines activate neutrophil β₂-integrins (LFA-1) binding endothelial ICAM-1.' },
  { stage: '05. Diapedesis & Phagocytosis', detail: 'PECAM-1 guides transmigration toward C5a/IL-8 chemotactic gradients for oxidative-burst clearance.' },
];

export const PathologyAdaptationLab: React.FC = () => {
  const [adaptId, setAdaptId] = useState(ADAPTATIONS[0].id);
  const [cascadeIdx, setCascadeIdx] = useState(0);
  const currentAdapt = ADAPTATIONS.find((a) => a.id === adaptId) ?? ADAPTATIONS[0];

  return (
    <SurfaceCard className="space-y-5">
      <div>
        <h3 className="text-base font-semibold text-[#003049ff] dark:text-white">
          Interactive Pathology Lab: Cellular Adaptation &amp; Acute Inflammation Cascade
        </h3>
        <p className="text-xs text-[#64748B] dark:text-[#9FB1C5] mt-0.5">
          Inspect how cells adapt to stress and trace the 5-step leukocyte extravasation cascade.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-6 space-y-3">
          <div className="flex flex-wrap gap-2">
            {ADAPTATIONS.map((ad) => (
              <button
                key={ad.id}
                type="button"
                onClick={() => setAdaptId(ad.id)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                  adaptId === ad.id
                    ? 'bg-[#d62828ff] text-white border-[#d62828ff]'
                    : 'bg-[#eae2b7ff] dark:bg-[#162B43] border-[#E3EAF0] dark:border-[#1F354D] text-[#003049ff] dark:text-white'
                }`}
              >
                {ad.name}
              </button>
            ))}
          </div>
          <div className="p-4 rounded-xl bg-[#EFF4F9] dark:bg-[#162B43] space-y-2 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-sm font-bold text-[#003049ff] dark:text-white">
                {currentAdapt.name}
              </span>
              <span className="font-mono text-[#d62828ff] dark:text-[#f77f00ff]">
                {currentAdapt.reversibility}
              </span>
            </div>
            <p className="text-[#003049ff] dark:text-[#eae2b7ff] leading-relaxed">
              {currentAdapt.mechanism}
            </p>
            <p className="text-[#64748B] dark:text-[#9FB1C5]">
              Classic model: {currentAdapt.example}
            </p>
          </div>
        </div>

        <div className="lg:col-span-6 p-4 rounded-xl border border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#003049ff] space-y-3">
          <div className="text-xs font-semibold text-[#003049ff] dark:text-white">
            Acute Inflammation &amp; Extravasation Stepper
          </div>
          <div className="flex flex-wrap gap-1.5">
            {INFLAMMATION_CASCADE.map((step, idx) => (
              <button
                key={step.stage}
                type="button"
                onClick={() => setCascadeIdx(idx)}
                className={`px-2.5 py-1 rounded-md border text-xs font-mono cursor-pointer ${
                  cascadeIdx === idx
                    ? 'bg-[#003049ff] text-white border-[#003049ff] dark:bg-[#d62828ff] dark:border-[#d62828ff]'
                    : 'bg-white dark:bg-[#162B43] border-[#E3EAF0] dark:border-[#1F354D] text-[#64748B] dark:text-[#9FB1C5]'
                }`}
              >
                Step {idx + 1}
              </button>
            ))}
          </div>
          <div className="space-y-1">
            <div className="text-sm font-semibold text-[#d62828ff] dark:text-[#f77f00ff]">
              {INFLAMMATION_CASCADE[cascadeIdx].stage}
            </div>
            <p className="text-xs text-[#003049ff] dark:text-[#eae2b7ff] leading-relaxed">
              {INFLAMMATION_CASCADE[cascadeIdx].detail}
            </p>
          </div>
        </div>
      </div>
    </SurfaceCard>
  );
};
