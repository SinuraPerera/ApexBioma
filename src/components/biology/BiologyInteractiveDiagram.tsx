import React, { useState } from 'react';
import type { BiologyInteractiveType } from '../../utils/biologyLogic';
import { SurfaceCard } from '../ui/Primitives';
import {
  BiochemistryKineticsLab,
  GeneticsPunnettAndDnaLab,
  MicrobiologyEnvelopeLab,
  PathologyAdaptationLab,
  PhysiologyBohrAndHemodynamicsLab,
} from './BiologyScienceSimulators';
import {
  AnatomyPlanesLab,
  BotanyVascularLab,
  EcologyPyramidLab,
  EmbryologyGermLayersLab,
  EvolutionHardyWeinbergLab,
  HistologyTissuesLab,
  ImmunologyResponseLab,
  PharmacologyAdmeLab,
  ZoologyCirculationLab,
} from './BiologyDisciplineExplorers';

const ORGANELLE_DETAILS = [
  {
    id: 'nucleus',
    name: 'Nucleus & Nucleolus',
    role: 'Houses chromosomal DNA and coordinates mRNA transcription and ribosomal RNA assembly.',
    clinicalNote: 'Nuclear envelope pores regulate transcription factor import and mRNA export.',
  },
  {
    id: 'mitochondria',
    name: 'Mitochondria',
    role: 'Generates ATP via oxidative phosphorylation across cristae folds.',
    clinicalNote: 'Contains maternal circular mtDNA and participates in intrinsic apoptosis signaling.',
  },
  {
    id: 'er',
    name: 'Endoplasmic Reticulum (Rough & Smooth)',
    role: 'Rough ER folds secreted/membrane proteins; Smooth ER synthesizes lipids and detoxifies xenobiotics.',
    clinicalNote: 'ER stress activates the Unfolded Protein Response (UPR).',
  },
  {
    id: 'golgi',
    name: 'Golgi Apparatus',
    role: 'Modifies oligosaccharides, sorts proteins, and packages cargo into secretory or lysosomal vesicles.',
    clinicalNote: 'Mannose-6-phosphate tagging directs hydrolytic enzymes to lysosomes.',
  },
];

const OrganelleExplorerLab: React.FC = () => {
  const [selectedOrganelle, setSelectedOrganelle] = useState(ORGANELLE_DETAILS[0]);

  return (
    <SurfaceCard>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-4">
        <h3 className="text-base font-semibold text-[#003049ff] dark:text-white">
          Interactive Organelle Inspector
        </h3>
        <span className="text-xs text-[#64748B] dark:text-[#9FB1C5]">
          Select an organelle to inspect structure and function
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
        {ORGANELLE_DETAILS.map((org) => {
          const active = selectedOrganelle.id === org.id;
          return (
            <button
              key={org.id}
              type="button"
              onClick={() => setSelectedOrganelle(org)}
              className={`px-3 py-2.5 rounded-lg text-sm font-medium border text-left transition-colors cursor-pointer ${
                active
                  ? 'bg-[#d62828ff] text-white border-[#d62828ff]'
                  : 'bg-[#eae2b7ff] dark:bg-[#162B43] text-[#003049ff] dark:text-[#eae2b7ff] border-[#E3EAF0] dark:border-[#1F354D] hover:border-[#d62828ff]'
              }`}
            >
              {org.name}
            </button>
          );
        })}
      </div>
      <div className="rounded-lg bg-[#EFF4F9] dark:bg-[#162B43] p-4 space-y-2">
        <div className="text-sm font-semibold text-[#003049ff] dark:text-white">
          {selectedOrganelle.name}
        </div>
        <p className="text-sm text-[#003049ff] dark:text-[#eae2b7ff]">{selectedOrganelle.role}</p>
        <p className="text-xs text-[#64748B] dark:text-[#9FB1C5]">
          Biomedical context: {selectedOrganelle.clinicalNote}
        </p>
      </div>
    </SurfaceCard>
  );
};

const DnaBasePairLab: React.FC = () => {
  const [dnaTemplate, setDnaTemplate] = useState<'A' | 'T' | 'G' | 'C'>('A');
  const pairMap = {
    A: { partner: 'T (Thymine)', rna: 'U (Uracil)', bonds: 2, classType: 'Purine → Pyrimidine' },
    T: { partner: 'A (Adenine)', rna: 'A (Adenine)', bonds: 2, classType: 'Pyrimidine → Purine' },
    G: { partner: 'C (Cytosine)', rna: 'C (Cytosine)', bonds: 3, classType: 'Purine → Pyrimidine' },
    C: { partner: 'G (Guanine)', rna: 'G (Guanine)', bonds: 3, classType: 'Pyrimidine → Purine' },
  }[dnaTemplate];

  return (
    <SurfaceCard>
      <h3 className="text-base font-semibold text-[#003049ff] dark:text-white mb-3">
        Interactive Complementary Base-Pairing &amp; Central Dogma Explorer
      </h3>
      <div className="flex flex-wrap gap-2 mb-4">
        {(['A', 'T', 'G', 'C'] as const).map((base) => (
          <button
            key={base}
            type="button"
            onClick={() => setDnaTemplate(base)}
            className={`px-4 py-2 rounded-lg font-mono text-sm font-semibold border cursor-pointer ${
              dnaTemplate === base
                ? 'bg-[#003049ff] text-white border-[#003049ff] dark:bg-[#d62828ff] dark:border-[#d62828ff]'
                : 'bg-white dark:bg-[#162B43] text-[#003049ff] dark:text-[#eae2b7ff] border-[#E3EAF0] dark:border-[#1F354D]'
            }`}
          >
            Template Base: {base}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-lg bg-[#EFF4F9] dark:bg-[#162B43] p-4 text-sm">
        <div>
          <div className="text-xs text-[#64748B] dark:text-[#9FB1C5]">DNA Complement</div>
          <div className="mt-1 font-mono font-semibold text-[#d62828ff] dark:text-[#f77f00ff]">
            {pairMap.partner}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#64748B] dark:text-[#9FB1C5]">mRNA Transcript</div>
          <div className="mt-1 font-mono font-semibold text-[#003049ff] dark:text-white">
            {pairMap.rna}
          </div>
        </div>
        <div>
          <div className="text-xs text-[#64748B] dark:text-[#9FB1C5]">Hydrogen Bonds</div>
          <div className="mt-1 font-mono font-semibold tabular-nums">
            {pairMap.bonds} H-bonds · {pairMap.classType}
          </div>
        </div>
      </div>
    </SurfaceCard>
  );
};

export const BiologyInteractiveDiagram: React.FC<{
  type: BiologyInteractiveType;
}> = ({ type }) => {
  switch (type) {
    case 'organelle-explorer':
      return <OrganelleExplorerLab />;
    case 'genetics-lab':
      return <GeneticsPunnettAndDnaLab />;
    case 'dna-base-pairs':
      return <DnaBasePairLab />;
    case 'microbiology-lab':
      return <MicrobiologyEnvelopeLab />;
    case 'enzyme-kinetics':
      return <BiochemistryKineticsLab />;
    case 'bohr-curve':
      return <PhysiologyBohrAndHemodynamicsLab />;
    case 'pathology-lab':
      return <PathologyAdaptationLab />;
    case 'anatomy-planes':
      return <AnatomyPlanesLab />;
    case 'histology-lab':
      return <HistologyTissuesLab />;
    case 'immunology-lab':
      return <ImmunologyResponseLab />;
    case 'embryology-lab':
      return <EmbryologyGermLayersLab />;
    case 'pharmacology-curve':
      return <PharmacologyAdmeLab />;
    case 'botany-vascular':
      return <BotanyVascularLab />;
    case 'zoology-circulation':
      return <ZoologyCirculationLab />;
    case 'ecology-pyramid':
      return <EcologyPyramidLab />;
    case 'hardy-weinberg':
      return <EvolutionHardyWeinbergLab />;
    default:
      return null;
  }
};
