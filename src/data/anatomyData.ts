import type {
  AnatomicalAssetPackage,
  AnatomyRegionId,
  AnatomySystemId,
  CalibrationCompartmentSpec,
} from '../utils/anatomyLogic';
import { ANATOMICAL_STRUCTURES } from './anatomyStructures';

export interface AnatomySystemInfo {
  id: AnatomySystemId;
  name: string;
  keyOrgans: string[];
  primaryFunction: string;
  educationalSummary: string;
}

export const ANATOMY_SYSTEMS: AnatomySystemInfo[] = [
  {
    id: 'external',
    name: 'External & Surface Anatomy',
    keyOrgans: ['Anatomical Planes', 'Surface Landmarks', 'Palpable Bony Prominences'],
    primaryFunction: 'Topographic orientation, clinical examination landmarks, and regional boundaries.',
    educationalSummary: 'Establishes standard anatomical position and surface projection of deeper viscera.',
  },
  {
    id: 'skeletal',
    name: 'Skeletal System',
    keyOrgans: ['Cranium', 'Vertebral Column', 'Thoracic Cage', 'Pelvic Girdle', 'Appendicular Bones'],
    primaryFunction: 'Structural support, organ protection, mineral homeostasis, and hematopoiesis.',
    educationalSummary: 'Comprises 206 adult bones organized into axial and appendicular divisions.',
  },
  {
    id: 'muscular',
    name: 'Muscular System',
    keyOrgans: ['Skeletal Muscles', 'Diaphragm', 'Tendons & Aponeuroses'],
    primaryFunction: 'Locomotion, posture maintenance, venous return assistance, and thermogenesis.',
    educationalSummary: 'Contractile myofibrillar tissues acting across synovial and fibrous joints.',
  },
  {
    id: 'nervous',
    name: 'Nervous System',
    keyOrgans: ['Cerebrum', 'Brainstem', 'Spinal Cord', 'Peripheral Nerves'],
    primaryFunction: 'Sensory integration, motor coordination, cognition, and autonomic regulation.',
    educationalSummary: 'Central and peripheral neural networks transmitting electrochemical action potentials.',
  },
  {
    id: 'cardiovascular',
    name: 'Cardiovascular System',
    keyOrgans: ['Heart', 'Aorta & Arteries', 'Venae Cavae & Veins', 'Capillary Beds'],
    primaryFunction: 'Continuous perfusion of oxygen, nutrients, hormones, and metabolic waste clearance.',
    educationalSummary: 'Dual pulmonary and systemic circulation driven by a four-chambered muscular pump.',
  },
  {
    id: 'respiratory',
    name: 'Respiratory System',
    keyOrgans: ['Trachea & Main Bronchi', 'Lungs & Alveoli', 'Pleural Cavities'],
    primaryFunction: 'Alveolar gas exchange (O₂ uptake / CO₂ elimination) and acid-base balance.',
    educationalSummary: 'Conducting and respiratory zones optimizing diffusion across the alveolar-capillary membrane.',
  },
  {
    id: 'digestive',
    name: 'Digestive System',
    keyOrgans: ['Esophagus', 'Stomach', 'Liver & Biliary Tree', 'Small & Large Intestines'],
    primaryFunction: 'Mechanical/enzymatic breakdown, nutrient absorption, and bile/waste excretion.',
    educationalSummary: 'Gastrointestinal tract and accessory glands regulated by enteric and autonomic circuits.',
  },
  {
    id: 'urinary',
    name: 'Urinary System',
    keyOrgans: ['Kidneys', 'Ureters', 'Urinary Bladder', 'Urethra'],
    primaryFunction: 'Plasma filtration, electrolyte/fluid balance, blood pressure regulation, and waste excretion.',
    educationalSummary: 'Nephron functional units filtering approximately 180 L of plasma filtrate daily.',
  },
  {
    id: 'endocrine',
    name: 'Endocrine System',
    keyOrgans: ['Pituitary', 'Thyroid', 'Adrenal Glands', 'Pancreas (Islets)'],
    primaryFunction: 'Long-range humoral signaling controlling metabolism, growth, stress response, and reproduction.',
    educationalSummary: 'Ductless glands secreting peptide, steroid, and amine hormones into systemic circulation.',
  },
  {
    id: 'lymphatic',
    name: 'Lymphatic & Immune System',
    keyOrgans: ['Spleen', 'Lymph Nodes', 'Thymus', 'Thoracic Duct'],
    primaryFunction: 'Interstitial fluid return, lipid transport, and adaptive immune surveillance.',
    educationalSummary: 'Vessels and lymphoid organs housing B and T lymphocytes against pathogens.',
  },
  {
    id: 'reproductive',
    name: 'Reproductive System',
    keyOrgans: ['Gonads (Ovaries / Testes)', 'Uterus', 'Gamete Transport Ducts'],
    primaryFunction: 'Gametogenesis, sex hormone synthesis, fertilization, and gestation support.',
    educationalSummary: 'Hypothalamic-pituitary-gonadal axis coordinating reproductive physiology.',
  },
  {
    id: 'integumentary',
    name: 'Integumentary System',
    keyOrgans: ['Epidermis', 'Dermis', 'Subcutaneous Tissue', 'Sweat Glands'],
    primaryFunction: 'Barrier protection, thermoregulation, tactile sensation, and vitamin D synthesis.',
    educationalSummary: 'The body’s largest organ system forming the primary interface with the external environment.',
  },
];

export interface AnatomyRegionInfo {
  id: AnatomyRegionId;
  name: string;
  landmarks: string[];
  majorStructures: string[];
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
}

export const ANATOMY_REGIONS: AnatomyRegionInfo[] = [
  {
    id: 'head-neck',
    name: 'Head & Neck',
    landmarks: ['Zygomatic arch', 'Mastoid process', 'Cricoid cartilage', 'Sternocleidomastoid'],
    majorStructures: ['Cranium', 'Encephalon (Brain)', 'Cervical spine', 'Carotid sheath'],
    cameraPosition: [0.85, 1.62, 1.25],
    cameraTarget: [0, 1.56, 0],
  },
  {
    id: 'thorax',
    name: 'Thorax',
    landmarks: ['Sternal angle (Angle of Louis)', 'Clavicles', 'Costal margin', 'Midclavicular line'],
    majorStructures: ['Thoracic cage', 'Heart', 'Lungs & Pleura', 'Trachea & Main Bronchi'],
    cameraPosition: [0.95, 1.15, 1.45],
    cameraTarget: [0, 1.12, 0],
  },
  {
    id: 'abdomen',
    name: 'Abdomen',
    landmarks: ['Xiphoid process', 'Umbilicus', 'Linea alba', 'Iliac crest'],
    majorStructures: ['Liver', 'Stomach', 'Pancreas', 'Spleen', 'Kidneys'],
    cameraPosition: [0.95, 0.8, 1.4],
    cameraTarget: [0, 0.78, 0],
  },
  {
    id: 'pelvis',
    name: 'Pelvis',
    landmarks: ['Pubic symphysis', 'Anterior superior iliac spine', 'Inguinal ligament'],
    majorStructures: ['Pelvic girdle', 'Urinary bladder', 'Rectum', 'Reproductive organs'],
    cameraPosition: [0.95, 0.48, 1.35],
    cameraTarget: [0, 0.46, 0],
  },
  {
    id: 'upper-limbs',
    name: 'Upper Limbs',
    landmarks: ['Acromion', 'Cubital fossa', 'Radial styloid process'],
    majorStructures: ['Humerus', 'Radius & Ulna', 'Brachial plexus', 'Brachial/Radial arteries'],
    cameraPosition: [1.55, 0.96, 1.55],
    cameraTarget: [0.22, 0.9, 0],
  },
  {
    id: 'lower-limbs',
    name: 'Lower Limbs',
    landmarks: ['Greater trochanter', 'Patella', 'Medial & Lateral malleoli'],
    majorStructures: ['Femur', 'Tibia & Fibula', 'Sciatic nerve', 'Femoral vessels'],
    cameraPosition: [1.2, -0.05, 1.85],
    cameraTarget: [0, -0.05, 0],
  },
  {
    id: 'back-spine',
    name: 'Back & Spine',
    landmarks: ['C7 spinous process', 'Scapular spine', 'Posterior superior iliac spine'],
    majorStructures: ['Vertebral column (33 vertebrae)', 'Spinal cord', 'Erector spinae'],
    cameraPosition: [-0.95, 1.0, -1.55],
    cameraTarget: [0, 0.92, 0],
  },
];

/**
 * Stereotactic spatial calibration compartments for the non-clinical demonstration state.
 * Uses clean architectural CAD bounding frames rather than geometric primitives masquerading as organs.
 */
export const CALIBRATION_COMPARTMENTS: CalibrationCompartmentSpec[] = [
  {
    structureId: 'cranium',
    meshName: 'calibration_cranium',
    label: 'Cranium Compartment (Calibration)',
    systemId: 'skeletal',
    regionId: 'head-neck',
    position: [0, 1.58, 0],
    size: [0.23, 0.25, 0.25],
    color: '#CBD5E1',
    explodeDirection: [0, 1.1, 0],
  },
  {
    structureId: 'brain',
    meshName: 'calibration_brain',
    label: 'Encephalon Vault (Calibration)',
    systemId: 'nervous',
    regionId: 'head-neck',
    position: [0, 1.6, -0.01],
    size: [0.16, 0.14, 0.18],
    color: '#F59E0B',
    explodeDirection: [0.55, 1.35, 0],
  },
  {
    structureId: 'vertebral-column',
    meshName: 'calibration_spine',
    label: 'Vertebral Axis (Calibration)',
    systemId: 'skeletal',
    regionId: 'back-spine',
    position: [0, 0.98, -0.13],
    size: [0.09, 0.88, 0.08],
    color: '#E2E8F0',
    explodeDirection: [0, 0, -1.2],
  },
  {
    structureId: 'trachea-bronchi',
    meshName: 'calibration_trachea',
    label: 'Tracheobronchial Axis (Calibration)',
    systemId: 'respiratory',
    regionId: 'thorax',
    position: [0, 1.28, 0.02],
    size: [0.08, 0.22, 0.07],
    color: '#38BDF8',
    explodeDirection: [0, 0.45, 0.75],
  },
  {
    structureId: 'thoracic-cage',
    meshName: 'calibration_ribcage',
    label: 'Thoracic Cage Envelope (Calibration)',
    systemId: 'skeletal',
    regionId: 'thorax',
    position: [0, 1.12, 0.01],
    size: [0.38, 0.34, 0.27],
    color: '#94A3B8',
    explodeDirection: [0, 0.2, 1.1],
  },
  {
    structureId: 'heart',
    meshName: 'calibration_heart',
    label: 'Middle Mediastinal Zone — Heart (Calibration)',
    systemId: 'cardiovascular',
    regionId: 'thorax',
    position: [0.04, 1.07, 0.04],
    size: [0.12, 0.13, 0.11],
    color: '#F43F5E',
    explodeDirection: [0.35, 0.15, 0.95],
  },
  {
    structureId: 'lungs',
    meshName: 'calibration_lungs',
    label: 'Pleural Compartments — Lungs (Calibration)',
    systemId: 'respiratory',
    regionId: 'thorax',
    position: [0, 1.12, 0.0],
    size: [0.31, 0.26, 0.19],
    color: '#2DD4BF',
    explodeDirection: [0.9, 0.25, 0.25],
  },
  {
    structureId: 'liver',
    meshName: 'calibration_liver',
    label: 'RUQ Hepatic Zone (Calibration)',
    systemId: 'digestive',
    regionId: 'abdomen',
    position: [-0.08, 0.87, 0.04],
    size: [0.18, 0.11, 0.14],
    color: '#EA580C',
    explodeDirection: [-1.05, 0.05, 0.55],
  },
  {
    structureId: 'stomach',
    meshName: 'calibration_stomach',
    label: 'LUQ Gastric Zone (Calibration)',
    systemId: 'digestive',
    regionId: 'abdomen',
    position: [0.08, 0.84, 0.04],
    size: [0.13, 0.12, 0.11],
    color: '#F59E0B',
    explodeDirection: [0.95, 0.0, 0.6],
  },
  {
    structureId: 'pancreas',
    meshName: 'calibration_pancreas',
    label: 'Retroperitoneal Pancreatic Zone (Calibration)',
    systemId: 'endocrine',
    regionId: 'abdomen',
    position: [0.01, 0.8, -0.02],
    size: [0.16, 0.06, 0.06],
    color: '#A855F7',
    explodeDirection: [0.25, -0.1, -0.75],
  },
  {
    structureId: 'spleen',
    meshName: 'calibration_spleen',
    label: 'Left Hypochondriac Splenic Zone (Calibration)',
    systemId: 'lymphatic',
    regionId: 'abdomen',
    position: [0.14, 0.86, -0.04],
    size: [0.07, 0.09, 0.08],
    color: '#C084FC',
    explodeDirection: [1.15, 0.1, -0.45],
  },
  {
    structureId: 'kidneys',
    meshName: 'calibration_kidneys',
    label: 'Retroperitoneal Renal Pair (Calibration)',
    systemId: 'urinary',
    regionId: 'abdomen',
    position: [0, 0.78, -0.08],
    size: [0.24, 0.1, 0.07],
    color: '#0EA5E9',
    explodeDirection: [0, -0.15, -1.05],
  },
  {
    structureId: 'pelvic-girdle',
    meshName: 'calibration_pelvis',
    label: 'Pelvic Girdle Frame (Calibration)',
    systemId: 'skeletal',
    regionId: 'pelvis',
    position: [0, 0.48, 0.0],
    size: [0.34, 0.18, 0.22],
    color: '#CBD5E1',
    explodeDirection: [0, -0.6, 0],
  },
  {
    structureId: 'urinary-bladder',
    meshName: 'calibration_bladder',
    label: 'Anterior Pelvic Vesical Zone (Calibration)',
    systemId: 'urinary',
    regionId: 'pelvis',
    position: [0, 0.45, 0.07],
    size: [0.09, 0.08, 0.08],
    color: '#38BDF8',
    explodeDirection: [0, -0.45, 0.9],
  },
  {
    structureId: 'upper-limb-skeleton',
    meshName: 'calibration_upper_limbs',
    label: 'Upper Extremity Axes (Calibration)',
    systemId: 'skeletal',
    regionId: 'upper-limbs',
    position: [0.3, 0.92, 0],
    size: [0.1, 0.62, 0.1],
    color: '#f77f00ff',
    explodeDirection: [1.25, 0.1, 0],
  },
  {
    structureId: 'lower-limb-skeleton',
    meshName: 'calibration_lower_limbs',
    label: 'Lower Extremity Axes (Calibration)',
    systemId: 'skeletal',
    regionId: 'lower-limbs',
    position: [0, -0.05, 0],
    size: [0.32, 0.78, 0.14],
    color: '#f77f00ff',
    explodeDirection: [0, -1.05, 0],
  },
  {
    structureId: 'diaphragm',
    meshName: 'calibration_diaphragm',
    label: 'Thoracic Diaphragm Dome (Calibration)',
    systemId: 'muscular',
    regionId: 'thorax',
    position: [0, 0.945, -0.005],
    size: [0.27, 0.06, 0.18],
    color: '#963D3B',
    explodeDirection: [0, -0.1, 0.95],
  },
  {
    structureId: 'intestines',
    meshName: 'calibration_intestines',
    label: 'Small & Large Intestines (Calibration)',
    systemId: 'digestive',
    regionId: 'abdomen',
    position: [0, 0.635, 0.015],
    size: [0.22, 0.24, 0.14],
    color: '#C98374',
    explodeDirection: [0, -0.25, 1.05],
  },
];

export const ANATOMICAL_ASSET_PACKAGES: AnatomicalAssetPackage[] = [
  {
    id: 'jeevalink-calibration-rig-v2',
    title: 'JeevaAtlas Stereotactic Spatial Calibration Rig',
    version: '2.0.0',
    status: 'demonstration-calibration',
    source: 'ApexBioma Biomedical Engineering Architecture',
    license: 'Apache-2.0 (Spatial Calibration Demo — Non-Clinical Mesh Placeholder)',
    attribution: 'ApexBioma Engineering & Medical Curriculum Architecture',
    fileFormat: 'calibration-rig',
    assetUrl: null,
    notes:
      'Displayed only when no external clinical GLB/glTF asset is loaded. Uses stereotactic compartment volumes rather than simulated organs, mapped directly to reviewed anatomical records.',
    meshMappings: [
      ...CALIBRATION_COMPARTMENTS.map((comp) => {
        const record = ANATOMICAL_STRUCTURES.find((s) => s.id === comp.structureId);
        return {
          meshName: comp.meshName,
          structureId: comp.structureId,
          displayName: record?.commonName ?? comp.label,
          systemId: comp.systemId,
          regionId: comp.regionId,
          summary: record?.beginner.summary ?? '',
          clinicalNote: record?.beginner.clinicalAnatomy ?? '',
        };
      }),
      ...(() => {
        const musc = ANATOMICAL_STRUCTURES.find((s) => s.id === 'skeletal-musculature');
        return musc
          ? [
              {
                meshName: 'calibration_musculature',
                structureId: musc.id,
                displayName: musc.commonName,
                systemId: musc.systemId,
                regionId: musc.regionId,
                summary: musc.beginner.summary,
                clinicalNote: musc.beginner.clinicalAnatomy,
              },
            ]
          : [];
      })(),
    ],
  },
  {
    id: 'dbcls-bodyparts3d-fma-package',
    title: 'DBCLS BodyParts3D / Anatomography FMA Package Slot',
    version: '4.3-compatible',
    status: 'verified-external-ready',
    source: 'Database Center for Life Science (DBCLS) — Foundational Model of Anatomy (FMA)',
    license: 'CC BY-SA 2.1 JP (Import local .glb/.gltf exported from BodyParts3D)',
    attribution: 'Mitsuhashi N. et al., Nucleic Acids Res. 2009;37:D782–D785 (DBCLS)',
    fileFormat: 'glb',
    assetUrl: null,
    notes:
      'Maps standard FMA node identifiers (e.g., FMA7088 Heart, FMA50801 Brain, FMA7197 Liver, FMA7203 Kidneys) directly to JeevaAtlas clinical & multilingual records.',
    meshMappings: ANATOMICAL_STRUCTURES.map((s) => ({
      meshName: s.fmaId.replace(':', ''),
      structureId: s.id,
      displayName: `${s.commonName} (${s.fmaId})`,
      systemId: s.systemId,
      regionId: s.regionId,
      summary: s.medical.summary,
      clinicalNote: s.medical.clinicalAnatomy,
    })),
  },
  {
    id: 'nih-3d-biomedical-package',
    title: 'NIH 3D Biomedical Repository Open Package Slot',
    version: 'glTF 2.0 Standard',
    status: 'verified-external-ready',
    source: 'NIH 3D (National Institutes of Health, NIAID)',
    license: 'CC0 / Public Domain (Verify individual specimen download terms)',
    attribution: 'NIH 3D Biomedical Print & Model Exchange Contributors',
    fileFormat: 'gltf',
    assetUrl: null,
    notes:
      'Supports organ-specific or regional glTF/GLB specimens exported from NIH 3D with automatic English/Latin alias resolution and manual mesh binding.',
    meshMappings: ANATOMICAL_STRUCTURES.map((s) => ({
      meshName: s.meshAliases[0] ?? s.id,
      structureId: s.id,
      displayName: s.commonName,
      systemId: s.systemId,
      regionId: s.regionId,
      summary: s.medical.summary,
      clinicalNote: s.medical.clinicalAnatomy,
    })),
  },
];

/** Exported alias for backward compatibility with AnatomyHubPage */
export const ANATOMICAL_ASSET_REGISTRY = ANATOMICAL_ASSET_PACKAGES;
