import React, { useMemo, useState } from 'react';
import {
  computeHardyWeinberg,
  computePharmacologyDecayCurve,
  computeTrophicPyramid,
} from '../../utils/biologyLogic';
import { SurfaceCard } from '../ui/Primitives';

export const ImmunologyResponseLab: React.FC = () => {
  const [pathway, setPathway] = useState<'mhc1' | 'mhc2' | 'humoral'>('mhc1');

  const details = {
    mhc1: {
      title: 'MHC Class I · Endogenous Cytosolic Pathway',
      cells: 'Expressed on all nucleated somatic cells → Recognized by CD8+ Cytotoxic T Cells',
      mechanism:
        'Proteasomal degradation of intracellular viral or abnormal proteins generates peptides loaded via TAP into the ER, binding MHC I (stabilized by β₂-microglobulin). CD8+ T cells trigger perforin/granzyme apoptosis.',
      keyMarker: 'CD8 Co-receptor + Perforin / Granzyme B',
    },
    mhc2: {
      title: 'MHC Class II · Exogenous Endosomal Pathway',
      cells: 'Restricted to Professional APCs (Dendritic, Macrophage, B Cells) → CD4+ Helper T Cells',
      mechanism:
        'Phagocytosed extracellular bacterial antigens fuse with invariant-chain (Ii/CLIP) MHC II vesicles in acidified endosomes. Activated CD4+ T cells release IL-2, IFN-γ, and drive B-cell class switching.',
      keyMarker: 'CD4 Co-receptor + CD40L Costimulation',
    },
    humoral: {
      title: 'Primary (IgM) vs. Secondary (IgG) Humoral Kinetics',
      cells: 'Naïve B Cells (Primary, 5–10 days) vs. Memory B Cells (Secondary, 1–3 days)',
      mechanism:
        'First antigen exposure yields modest IgM peak. Germinal center somatic hypermutation and class switching leave memory B cells that mount a rapid, 10–100× higher-affinity IgG surge upon re-exposure.',
      keyMarker: 'IgM Pentamer (Acute) → IgG Monomer (Memory & Opsonization)',
    },
  }[pathway];

  return (
    <SurfaceCard className="space-y-4">
      <div>
        <h3 className="text-base font-semibold text-[#003049ff] dark:text-white">
          Interactive Immunology Explorer: MHC Presentation &amp; Antibody Kinetics
        </h3>
        <p className="text-xs text-[#64748B] dark:text-[#9FB1C5] mt-0.5">
          Switch between endogenous MHC I, exogenous MHC II, and primary vs. secondary B-cell kinetics.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'mhc1', label: 'MHC Class I (CD8+)' },
            { id: 'mhc2', label: 'MHC Class II (CD4+)' },
            { id: 'humoral', label: 'IgM vs. IgG Memory' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setPathway(item.id)}
            aria-pressed={pathway === item.id}
            className={`px-3.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
              pathway === item.id
                ? 'bg-[#d62828ff] text-white border-[#d62828ff]'
                : 'bg-[#eae2b7ff] dark:bg-[#162B43] border-[#E3EAF0] dark:border-[#1F354D] text-[#003049ff] dark:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="p-4 rounded-xl bg-[#EFF4F9] dark:bg-[#162B43] space-y-2 text-xs">
        <div className="text-sm font-bold text-[#003049ff] dark:text-white">{details.title}</div>
        <div className="font-mono text-[#d62828ff] dark:text-[#f77f00ff]">{details.cells}</div>
        <p className="text-[#003049ff] dark:text-[#eae2b7ff] leading-relaxed">{details.mechanism}</p>
        <div className="text-[#64748B] dark:text-[#9FB1C5]">
          Signature effectors: <strong className="text-[#003049ff] dark:text-white">{details.keyMarker}</strong>
        </div>
      </div>
    </SurfaceCard>
  );
};

export const EmbryologyGermLayersLab: React.FC = () => {
  const [layer, setLayer] = useState<'ectoderm' | 'mesoderm' | 'endoderm'>('mesoderm');

  const data = {
    ectoderm: {
      title: 'Ectoderm (Surface & Neuroectoderm)',
      signal: 'High BMP4 → Surface Epidermis; Notochordal Noggin/Chordin → Neural Plate',
      derivatives: [
        'Central Nervous System (brain, spinal cord, retina) via neural tube',
        'Peripheral & Autonomic Ganglia, Adrenal Medulla, Craniofacial bone via neural crest',
        'Epidermis, hair, nails, tooth enamel, and anterior pituitary (Rathke pouch)',
      ],
    },
    mesoderm: {
      title: 'Mesoderm (Paraxial, Intermediate & Lateral Plate)',
      signal: 'Primitive streak ingression during Week 3 gastrulation',
      derivatives: [
        'Cardiovascular system: Heart, blood vessels, blood cells, lymphatics',
        'Musculoskeletal: Somites (vertebrae, skeletal muscle, dermis), smooth & cardiac muscle',
        'Urogenital: Kidneys, ureters, gonads, and adrenal cortex',
      ],
    },
    endoderm: {
      title: 'Endoderm (Definitive Primitive Gut Tube)',
      signal: 'Ventral folding forms foregut, midgut, and hindgut',
      derivatives: [
        'Epithelial lining of GI tract and respiratory bronchi/alveoli',
        'Parenchyma of liver, pancreas, thyroid, and parathyroid glands',
        'Epithelial lining of urinary bladder and auditory (Eustachian) tube',
      ],
    },
  }[layer];

  return (
    <SurfaceCard className="space-y-4">
      <div>
        <h3 className="text-base font-semibold text-[#003049ff] dark:text-white">
          Interactive Embryology Lab: Trilaminar Germ Layer Derivatives (Week 3+)
        </h3>
        <p className="text-xs text-[#64748B] dark:text-[#9FB1C5] mt-0.5">
          Inspect organogenesis derivatives from Ectoderm, Mesoderm, and Endoderm.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'ectoderm', label: 'Ectoderm' },
            { id: 'mesoderm', label: 'Mesoderm' },
            { id: 'endoderm', label: 'Endoderm' },
          ] as const
        ).map((l) => (
          <button
            key={l.id}
            type="button"
            onClick={() => setLayer(l.id)}
            aria-pressed={layer === l.id}
            className={`px-4 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
              layer === l.id
                ? 'bg-[#003049ff] text-white border-[#003049ff] dark:bg-[#d62828ff] dark:border-[#d62828ff]'
                : 'bg-[#eae2b7ff] dark:bg-[#162B43] border-[#E3EAF0] dark:border-[#1F354D] text-[#003049ff] dark:text-white'
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>

      <div className="p-4 rounded-xl bg-[#EFF4F9] dark:bg-[#162B43] space-y-2.5 text-xs">
        <div className="text-sm font-bold text-[#003049ff] dark:text-white">{data.title}</div>
        <div className="font-mono text-[#d62828ff] dark:text-[#f77f00ff]">{data.signal}</div>
        <ul className="space-y-1.5 text-[#003049ff] dark:text-[#eae2b7ff]">
          {data.derivatives.map((item) => (
            <li key={item}>· {item}</li>
          ))}
        </ul>
      </div>
    </SurfaceCard>
  );
};

export const PharmacologyAdmeLab: React.FC = () => {
  const [doseMg, setDoseMg] = useState(400);
  const [halfLife, setHalfLife] = useState(4);
  const [bioavail, setBioavail] = useState(80);

  const curve = useMemo(
    () => computePharmacologyDecayCurve(doseMg, halfLife, bioavail),
    [doseMg, halfLife, bioavail]
  );

  const toSvgX = (hour: number) => 44 + (hour / 24) * 332;
  const maxConc = Math.max(12, curve.peakPlasmaMgL * 1.1);
  const toSvgY = (conc: number) => 190 - (conc / maxConc) * 160;

  const path = curve.points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toSvgX(p.hour)} ${toSvgY(p.concentration)}`)
    .join(' ');

  return (
    <SurfaceCard className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-[#003049ff] dark:text-white">
            Interactive Pharmacokinetics Lab: First-Order Elimination &amp; Half-Life (t½)
          </h3>
          <p className="text-xs text-[#64748B] dark:text-[#9FB1C5] mt-0.5">
            Educational concentration-time curve illustrating bioavailability (F) and elimination half-life.
          </p>
        </div>
        <span className="font-mono text-xs tabular-nums text-[#d62828ff] dark:text-[#f77f00ff]">
          C₀: {curve.peakPlasmaMgL} mg/L · Cleared at 24h: {curve.percentClearedAt24h}%
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
        <div className="lg:col-span-2">
          <svg
            viewBox="0 0 400 228"
            className="w-full h-auto rounded-lg bg-[#eae2b7ff] dark:bg-[#003049ff] border border-[#E3EAF0] dark:border-[#1F354D]"
            role="img"
            aria-label="First-order plasma concentration decay curve over 24 hours"
          >
            <line x1="44" y1="190" x2="378" y2="190" stroke="#94A3B8" strokeWidth="1.2" />
            <line x1="44" y1="22" x2="44" y2="190" stroke="#94A3B8" strokeWidth="1.2" />
            <text x="180" y="218" fontSize="10" fontWeight="600" fill="#64748B">Time (hours)</text>
            <text x="44" y="205" fontSize="9.5" fill="#64748B">0h</text>
            <text x={toSvgX(12) - 8} y="205" fontSize="9.5" fill="#64748B">12h</text>
            <text x={toSvgX(24) - 12} y="205" fontSize="9.5" fill="#64748B">24h</text>
            <path d={path} fill="none" stroke="#d62828ff" strokeWidth="2.8" />
            <circle
              cx={toSvgX(12)}
              cy={toSvgY(curve.concentrationAt12h)}
              r="4"
              fill="#fcbf49ff"
              stroke="#003049ff"
              strokeWidth="1.2"
            />
          </svg>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs font-medium mb-1">
              <label htmlFor="pharm-dose">Administered Dose</label>
              <span className="font-mono tabular-nums">{doseMg} mg</span>
            </div>
            <input
              id="pharm-dose"
              type="range"
              min={100}
              max={800}
              step={50}
              value={doseMg}
              onChange={(e) => setDoseMg(Number(e.target.value))}
              className="w-full accent-[#d62828ff]"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs font-medium mb-1">
              <label htmlFor="pharm-hl">Elimination Half-Life (t½)</label>
              <span className="font-mono tabular-nums">{halfLife} hrs</span>
            </div>
            <input
              id="pharm-hl"
              type="range"
              min={2}
              max={12}
              step={1}
              value={halfLife}
              onChange={(e) => setHalfLife(Number(e.target.value))}
              className="w-full accent-[#d62828ff]"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs font-medium mb-1">
              <label htmlFor="pharm-bioavail">Oral Bioavailability (F)</label>
              <span className="font-mono tabular-nums">{bioavail}%</span>
            </div>
            <input
              id="pharm-bioavail"
              type="range"
              min={20}
              max={100}
              step={10}
              value={bioavail}
              onChange={(e) => setBioavail(Number(e.target.value))}
              className="w-full accent-[#d62828ff]"
            />
          </div>
          <div className="p-3 rounded-lg bg-[#EFF4F9] dark:bg-[#162B43] text-xs flex justify-between">
            <span className="text-[#64748B] dark:text-[#9FB1C5]">Concentration at 12h</span>
            <span className="font-mono font-bold tabular-nums text-[#003049ff] dark:text-white">
              {curve.concentrationAt12h} mg/L
            </span>
          </div>
        </div>
      </div>
    </SurfaceCard>
  );
};

export const AnatomyPlanesLab: React.FC = () => {
  const [plane, setPlane] = useState<'sagittal' | 'coronal' | 'transverse'>('sagittal');
  const map = {
    sagittal: {
      title: 'Sagittal (Longitudinal) Plane',
      division: 'Divides left and right portions (Midsagittal passes through exact midline)',
      clinical: 'Used in neuroimaging (corpus callosum, brainstem) and vertebral column alignment.',
    },
    coronal: {
      title: 'Coronal (Frontal) Plane',
      division: 'Divides anterior (ventral) from posterior (dorsal) halves',
      clinical: 'Evaluates symmetric structures such as lungs, kidneys, hip joints, and cardiac valves.',
    },
    transverse: {
      title: 'Transverse (Axial / Horizontal) Plane',
      division: 'Divides superior (cranial) from inferior (caudal) sections',
      clinical: 'Standard orientation of cross-sectional CT and MRI body imaging.',
    },
  }[plane];

  return (
    <SurfaceCard className="space-y-4">
      <h3 className="text-base font-semibold text-[#003049ff] dark:text-white">
        Interactive Anatomical Reference Planes Explorer
      </h3>
      <div className="flex flex-wrap gap-2">
        {(['sagittal', 'coronal', 'transverse'] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPlane(p)}
            aria-pressed={plane === p}
            className={`px-3.5 py-2 rounded-lg border text-xs font-semibold capitalize cursor-pointer ${
              plane === p
                ? 'bg-[#d62828ff] text-white border-[#d62828ff]'
                : 'bg-[#eae2b7ff] dark:bg-[#162B43] border-[#E3EAF0] dark:border-[#1F354D] text-[#003049ff] dark:text-white'
            }`}
          >
            {p} Plane
          </button>
        ))}
      </div>
      <div className="p-4 rounded-xl bg-[#EFF4F9] dark:bg-[#162B43] text-xs space-y-1.5">
        <div className="text-sm font-bold text-[#003049ff] dark:text-white">{map.title}</div>
        <div className="text-[#d62828ff] dark:text-[#f77f00ff] font-medium">{map.division}</div>
        <p className="text-[#003049ff] dark:text-[#eae2b7ff]">{map.clinical}</p>
      </div>
    </SurfaceCard>
  );
};

export const HistologyTissuesLab: React.FC = () => {
  const [tissue, setTissue] = useState<'epithelial' | 'connective' | 'muscular' | 'nervous'>('epithelial');
  const map = {
    epithelial: {
      title: 'Epithelial Tissue',
      landmarks: 'Tightly packed polarized cells on a type-IV collagen basal lamina; avascular.',
      examples: 'Simple squamous (alveoli), pseudostratified ciliated columnar (trachea), stratified squamous (skin).',
    },
    connective: {
      title: 'Connective Tissue',
      landmarks: 'Abundant extracellular matrix (collagen/elastin fibers + ground substance) with sparse resident cells.',
      examples: 'Hyaline cartilage, compact bone osteons, blood plasma, dense regular tendon.',
    },
    muscular: {
      title: 'Muscular Tissue',
      landmarks: 'Contractile actin-myosin arrays: skeletal (multinucleated), cardiac (intercalated discs), smooth (spindle, non-striated).',
      examples: 'Myocardium, biceps brachii, intestinal muscularis externa.',
    },
    nervous: {
      title: 'Nervous Tissue',
      landmarks: 'Excitable neurons (soma, Nissl bodies, axon, dendrites) supported by oligodendrocytes, Schwann cells, and astrocytes.',
      examples: 'Cerebral cortex gray matter, peripheral myelinated nerves.',
    },
  }[tissue];

  return (
    <SurfaceCard className="space-y-4">
      <h3 className="text-base font-semibold text-[#003049ff] dark:text-white">
        Interactive Histology Lab: Four Primary Tissue Classes
      </h3>
      <div className="flex flex-wrap gap-2">
        {(['epithelial', 'connective', 'muscular', 'nervous'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTissue(t)}
            aria-pressed={tissue === t}
            className={`px-3.5 py-2 rounded-lg border text-xs font-semibold capitalize cursor-pointer ${
              tissue === t
                ? 'bg-[#003049ff] text-white border-[#003049ff] dark:bg-[#d62828ff] dark:border-[#d62828ff]'
                : 'bg-[#eae2b7ff] dark:bg-[#162B43] border-[#E3EAF0] dark:border-[#1F354D] text-[#003049ff] dark:text-white'
            }`}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="p-4 rounded-xl bg-[#EFF4F9] dark:bg-[#162B43] text-xs space-y-1.5">
        <div className="text-sm font-bold text-[#003049ff] dark:text-white">{map.title}</div>
        <p className="text-[#003049ff] dark:text-[#eae2b7ff]">{map.landmarks}</p>
        <div className="text-[#d62828ff] dark:text-[#f77f00ff]">Key specimens: {map.examples}</div>
      </div>
    </SurfaceCard>
  );
};

export const BotanyVascularLab: React.FC = () => {
  const [pathway, setPathway] = useState<'xylem' | 'phloem' | 'calvin'>('xylem');
  const map = {
    xylem: {
      title: 'Xylem Cohesion-Tension Transport (Roots → Leaves)',
      summary: 'Dead lignified tracheids & vessel elements pull water & mineral ions strictly upward under negative hydrostatic pressure generated by leaf transpiration.',
      formula: 'Transpiration Pull + Hydrogen-Bond Cohesion + Capillary Adhesion',
    },
    phloem: {
      title: 'Phloem Pressure-Flow Translocation (Source ↔ Sink)',
      summary: 'Living sieve-tube elements assisted by companion cells pump sucrose into sieve tubes, drawing osmotic water from xylem to push sap toward growing sinks.',
      formula: 'Active Sucrose Loading → Osmotic Turgor Gradient → Bidirectional Bulk Flow',
    },
    calvin: {
      title: 'Chloroplast Light Reactions & Stroma Calvin Cycle',
      summary: 'Thylakoid Photosystems II & I split H₂O into O₂ while generating ATP and NADPH to fuel RuBisCO carbon fixation onto RuBP in the stroma.',
      formula: '6 CO₂ + 6 H₂O + Light → C₆H₁₂O₆ + 6 O₂',
    },
  }[pathway];

  return (
    <SurfaceCard className="space-y-4">
      <h3 className="text-base font-semibold text-[#003049ff] dark:text-white">
        Interactive Botany Lab: Plant Vascular &amp; Photosynthetic Systems
      </h3>
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'xylem', label: 'Xylem Water Transport' },
            { id: 'phloem', label: 'Phloem Sucrose Flow' },
            { id: 'calvin', label: 'Light & Calvin Cycle' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setPathway(item.id)}
            aria-pressed={pathway === item.id}
            className={`px-3.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
              pathway === item.id
                ? 'bg-[#d62828ff] text-white border-[#d62828ff]'
                : 'bg-[#eae2b7ff] dark:bg-[#162B43] border-[#E3EAF0] dark:border-[#1F354D] text-[#003049ff] dark:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="p-4 rounded-xl bg-[#EFF4F9] dark:bg-[#162B43] text-xs space-y-1.5">
        <div className="text-sm font-bold text-[#003049ff] dark:text-white">{map.title}</div>
        <p className="text-[#003049ff] dark:text-[#eae2b7ff] leading-relaxed">{map.summary}</p>
        <div className="font-mono text-[#d62828ff] dark:text-[#f77f00ff]">{map.formula}</div>
      </div>
    </SurfaceCard>
  );
};

export const ZoologyCirculationLab: React.FC = () => {
  const [group, setGroup] = useState<'fish' | 'amphibian' | 'mammal'>('fish');
  const map = {
    fish: {
      title: 'Teleost Fish · 2-Chambered Single-Loop Heart & Countercurrent Gills',
      detail: 'One atrium + one ventricle pump blood through gill lamellae opposite to water flow, extracting >80% of dissolved oxygen.',
    },
    amphibian: {
      title: 'Amphibian · 3-Chambered Pulmocutaneous Double Loop',
      detail: 'Two atria empty into a single ventricle with partial spiral-valve separation directing blood to lungs/skin and systemic tissues.',
    },
    mammal: {
      title: 'Avian & Mammalian · 4-Chambered Complete Separation',
      detail: 'Complete interventricular septum separates low-pressure pulmonary circulation from high-pressure systemic perfusion for endothermy.',
    },
  }[group];

  return (
    <SurfaceCard className="space-y-4">
      <h3 className="text-base font-semibold text-[#003049ff] dark:text-white">
        Interactive Zoology Lab: Comparative Vertebrate Hearts &amp; Gas Exchange
      </h3>
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'fish', label: '2-Chamber (Fish)' },
            { id: 'amphibian', label: '3-Chamber (Amphibian)' },
            { id: 'mammal', label: '4-Chamber (Bird & Mammal)' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setGroup(item.id)}
            aria-pressed={group === item.id}
            className={`px-3.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
              group === item.id
                ? 'bg-[#003049ff] text-white border-[#003049ff] dark:bg-[#d62828ff] dark:border-[#d62828ff]'
                : 'bg-[#eae2b7ff] dark:bg-[#162B43] border-[#E3EAF0] dark:border-[#1F354D] text-[#003049ff] dark:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="p-4 rounded-xl bg-[#EFF4F9] dark:bg-[#162B43] text-xs space-y-1.5">
        <div className="text-sm font-bold text-[#003049ff] dark:text-white">{map.title}</div>
        <p className="text-[#003049ff] dark:text-[#eae2b7ff] leading-relaxed">{map.detail}</p>
      </div>
    </SurfaceCard>
  );
};

export const EcologyPyramidLab: React.FC = () => {
  const [producerKcal, setProducerKcal] = useState(10000);
  const [efficiency, setEfficiency] = useState(10);

  const pyramid = useMemo(
    () => computeTrophicPyramid(producerKcal, efficiency),
    [producerKcal, efficiency]
  );

  return (
    <SurfaceCard className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-[#003049ff] dark:text-white">
            Interactive Ecology Calculator: Trophic Energy Transfer Pyramid
          </h3>
          <p className="text-xs text-[#64748B] dark:text-[#9FB1C5] mt-0.5">
            Adjust producer net primary productivity (kcal) and ecological transfer efficiency (~10%).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <div className="flex justify-between text-xs font-medium mb-1">
            <label htmlFor="eco-base">Primary Producer Energy (NPP)</label>
            <span className="font-mono tabular-nums">{producerKcal.toLocaleString()} kcal</span>
          </div>
          <input
            id="eco-base"
            type="range"
            min={5000}
            max={50000}
            step={5000}
            value={producerKcal}
            onChange={(e) => setProducerKcal(Number(e.target.value))}
            className="w-full accent-[#d62828ff]"
          />
        </div>
        <div>
          <div className="flex justify-between text-xs font-medium mb-1">
            <label htmlFor="eco-eff">Trophic Transfer Efficiency</label>
            <span className="font-mono tabular-nums">{efficiency}%</span>
          </div>
          <input
            id="eco-eff"
            type="range"
            min={5}
            max={20}
            step={1}
            value={efficiency}
            onChange={(e) => setEfficiency(Number(e.target.value))}
            className="w-full accent-[#d62828ff]"
          />
        </div>
      </div>

      <div className="space-y-2">
        {pyramid.map((row) => (
          <div key={row.level} className="space-y-1 text-xs">
            <div className="flex justify-between font-medium">
              <span className="text-[#003049ff] dark:text-white">
                T{row.level}. {row.name}
              </span>
              <span className="font-mono tabular-nums text-[#d62828ff] dark:text-[#f77f00ff]">
                {row.energyKcal.toLocaleString()} kcal ({row.percentOfBase}%)
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-[#E3EAF0] dark:bg-[#162B43] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#d62828ff] dark:bg-[#f77f00ff]"
                style={{ width: `${Math.max(2, Math.min(100, row.percentOfBase))}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </SurfaceCard>
  );
};

export const EvolutionHardyWeinbergLab: React.FC = () => {
  const [q, setQ] = useState(0.2);
  const hw = useMemo(() => computeHardyWeinberg(q), [q]);

  return (
    <SurfaceCard className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-[#003049ff] dark:text-white">
            Interactive Evolution Simulator: Hardy-Weinberg Equilibrium (p² + 2pq + q² = 1)
          </h3>
          <p className="text-xs text-[#64748B] dark:text-[#9FB1C5] mt-0.5">
            Vary recessive allele frequency q to calculate carrier and homozygous genotype proportions per 1,000 individuals.
          </p>
        </div>
        <span className="font-mono text-xs tabular-nums text-[#d62828ff] dark:text-[#f77f00ff]">
          p = {hw.p.toFixed(2)} · q = {hw.q.toFixed(2)}
        </span>
      </div>

      <div>
        <div className="flex justify-between text-xs font-medium mb-1">
          <label htmlFor="hw-q-slider">Recessive Allele Frequency (q)</label>
          <span className="font-mono tabular-nums">q = {hw.q.toFixed(2)}</span>
        </div>
        <input
          id="hw-q-slider"
          type="range"
          min={0.05}
          max={0.95}
          step={0.05}
          value={q}
          onChange={(e) => setQ(Number(e.target.value))}
          className="w-full accent-[#d62828ff]"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="p-3.5 rounded-xl bg-[#EFF4F9] dark:bg-[#162B43] space-y-1">
          <div className="text-[#64748B] dark:text-[#9FB1C5]">Homozygous Dominant (p²)</div>
          <div className="font-mono text-lg font-bold tabular-nums text-[#003049ff] dark:text-white">
            {(hw.pSquared * 100).toFixed(1)}%
          </div>
          <div className="font-mono text-[#d62828ff] dark:text-[#f77f00ff]">
            {hw.countsPer1000.dominantHomozygous} / 1,000
          </div>
        </div>
        <div className="p-3.5 rounded-xl bg-[#eae2b7ff] dark:bg-[#3A1515] space-y-1">
          <div className="text-[#64748B] dark:text-[#9FB1C5]">Heterozygous Carriers (2pq)</div>
          <div className="font-mono text-lg font-bold tabular-nums text-[#d62828ff] dark:text-[#f77f00ff]">
            {(hw.twoPq * 100).toFixed(1)}%
          </div>
          <div className="font-mono text-[#003049ff] dark:text-white">
            {hw.countsPer1000.heterozygousCarriers} / 1,000
          </div>
        </div>
        <div className="p-3.5 rounded-xl bg-[#EFF4F9] dark:bg-[#162B43] space-y-1">
          <div className="text-[#64748B] dark:text-[#9FB1C5]">Homozygous Recessive (q²)</div>
          <div className="font-mono text-lg font-bold tabular-nums text-[#003049ff] dark:text-white">
            {(hw.qSquared * 100).toFixed(1)}%
          </div>
          <div className="font-mono text-[#d62828ff] dark:text-[#f77f00ff]">
            {hw.countsPer1000.recessiveHomozygous} / 1,000
          </div>
        </div>
      </div>
    </SurfaceCard>
  );
};
