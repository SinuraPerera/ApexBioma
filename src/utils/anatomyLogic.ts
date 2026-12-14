import type { ContentProvenance } from '../data/knowledgeRepository';

export type AnatomySystemId =
  | 'external'
  | 'skeletal'
  | 'muscular'
  | 'nervous'
  | 'cardiovascular'
  | 'respiratory'
  | 'digestive'
  | 'urinary'
  | 'endocrine'
  | 'lymphatic'
  | 'reproductive'
  | 'integumentary';

export type AnatomyRegionId =
  | 'head-neck'
  | 'thorax'
  | 'abdomen'
  | 'pelvis'
  | 'upper-limbs'
  | 'lower-limbs'
  | 'back-spine';

export type SectionPlaneType = 'none' | 'sagittal' | 'coronal' | 'transverse';

export type MuscleShellMode = 'cutaway' | 'full' | 'translucent' | 'hidden';

export type SkeletalLayerMode = 'solid' | 'xray' | 'hidden';

export type DissectionLayerPresetId =
  | 'standard-dissection'
  | 'full-muscular'
  | 'skeletal-xray'
  | 'cardiorespiratory'
  | 'abdominopelvic'
  | 'neuro-axial';

export interface DissectionLayerPreset {
  id: DissectionLayerPresetId;
  label: string;
  description: string;
  muscleMode: MuscleShellMode;
  skeletalMode: SkeletalLayerMode;
  hiddenSystems: AnatomySystemId[];
  contextDim: boolean;
}

export interface AnatomicalSectionPreset {
  id: string;
  label: string;
  landmark: string;
  plane: Exclude<SectionPlaneType, 'none'>;
  offset: number;
  inverted?: boolean;
  focusStructureId?: string;
}

export type AnatomyExplanationLevel = 'beginner' | 'medical';

export type CameraPresetId =
  | 'perspective'
  | 'front'
  | 'back'
  | 'left'
  | 'right'
  | 'superior';

export interface AnatomyDepthContent {
  summary: string;
  mainFunctions: string[];
  externalFeatures: string;
  internalFeatures: string;
  anatomicalRelations: string;
  bloodSupply: string;
  venousDrainage: string;
  nerveSupply: string;
  clinicalAnatomy: string;
  histology: string;
  embryology: string;
}

export interface AnatomicalStructureRecord {
  id: string;
  commonName: string;
  latinName: string;
  sinhalaName: string;
  tamilName: string;
  fmaId: string;
  systemId: AnatomySystemId;
  regionId: AnatomyRegionId;
  location: string;
  classification: string;
  meshAliases: string[];
  provenance: ContentProvenance;
  beginner: AnatomyDepthContent;
  medical: AnatomyDepthContent;
}

export interface MeshStructureMapping {
  meshName: string;
  structureId: string;
  displayName: string;
  systemId: AnatomySystemId;
  regionId: AnatomyRegionId;
  summary: string;
  clinicalNote: string;
}

export interface AnatomicalAssetPackage {
  id: string;
  title: string;
  version: string;
  status: 'demonstration-calibration' | 'verified-external-ready' | 'user-imported-glb';
  source: string;
  license: string;
  attribution: string;
  fileFormat: 'calibration-rig' | 'glb' | 'gltf';
  assetUrl: string | null;
  notes: string;
  meshMappings: MeshStructureMapping[];
}

/** Backwards-compatible alias used across hub & tests */
export type AnatomicalAssetRecord = AnatomicalAssetPackage;

export interface CalibrationCompartmentSpec {
  structureId: string;
  meshName: string;
  label: string;
  systemId: AnatomySystemId;
  regionId: AnatomyRegionId;
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  explodeDirection: [number, number, number];
}

export const DISSECTION_LAYER_PRESETS: DissectionLayerPreset[] = [
  {
    id: 'standard-dissection',
    label: 'Standard',
    description: 'Cutaway anterior musculature exposing thoracic and abdominal viscera.',
    muscleMode: 'cutaway',
    skeletalMode: 'solid',
    hiddenSystems: [],
    contextDim: false,
  },
  {
    id: 'full-muscular',
    label: 'Muscular',
    description: 'Full superficial pectoralis and rectus abdominis muscular shell.',
    muscleMode: 'full',
    skeletalMode: 'solid',
    hiddenSystems: [],
    contextDim: false,
  },
  {
    id: 'skeletal-xray',
    label: 'X-Ray Frame',
    description: 'Translucent skeletal ribcage and cranium with ghosted muscle shell.',
    muscleMode: 'translucent',
    skeletalMode: 'xray',
    hiddenSystems: [],
    contextDim: false,
  },
  {
    id: 'cardiorespiratory',
    label: 'Cardio-Resp',
    description: 'Focuses on heart, great vessels, lungs, trachea, and diaphragm.',
    muscleMode: 'hidden',
    skeletalMode: 'xray',
    hiddenSystems: ['digestive', 'urinary', 'endocrine', 'lymphatic', 'nervous'],
    contextDim: false,
  },
  {
    id: 'abdominopelvic',
    label: 'Viscera',
    description: 'Deep abdominal, retroperitoneal, and pelvic organ dissection.',
    muscleMode: 'hidden',
    skeletalMode: 'xray',
    hiddenSystems: ['cardiovascular', 'respiratory', 'nervous'],
    contextDim: false,
  },
  {
    id: 'neuro-axial',
    label: 'Neuro-Axial',
    description: 'Encephalon, cranial vault, and axial vertebral column alignment.',
    muscleMode: 'hidden',
    skeletalMode: 'xray',
    hiddenSystems: ['cardiovascular', 'respiratory', 'digestive', 'urinary', 'endocrine', 'lymphatic'],
    contextDim: false,
  },
];

export const ANATOMICAL_SECTION_PRESETS: AnatomicalSectionPreset[] = [
  {
    id: 'mid-sagittal',
    label: 'Mid-Sagittal',
    landmark: 'Median plane splitting left & right halves (corpus callosum, sternum, spine)',
    plane: 'sagittal',
    offset: 0,
    inverted: false,
  },
  {
    id: 'cranial-axial',
    label: 'Cranial Axial',
    landmark: 'Mid-cranial transverse cut revealing cerebral ventricles & lobes',
    plane: 'transverse',
    offset: 1.6,
    inverted: false,
    focusStructureId: 'brain',
  },
  {
    id: 't4-thoracic',
    label: 'T4 Thoracic',
    landmark: 'Sternal angle (T4/T5) through cardiac chambers, aortic arch & lungs',
    plane: 'transverse',
    offset: 1.08,
    inverted: false,
    focusStructureId: 'heart',
  },
  {
    id: 'l1-transpyloric',
    label: 'L1 Transpyloric',
    landmark: 'L1 plane through pancreas, renal hilum, stomach & liver',
    plane: 'transverse',
    offset: 0.81,
    inverted: false,
    focusStructureId: 'pancreas',
  },
  {
    id: 'coronal-visceral',
    label: 'Coronal Mid',
    landmark: 'Frontal section slicing heart septa, bronchial tree & kidneys',
    plane: 'coronal',
    offset: 0.01,
    inverted: false,
  },
];

export function resolveMeshMapping(
  asset: AnatomicalAssetPackage,
  meshName: string
): MeshStructureMapping | undefined {
  const normalized = meshName.trim().toLowerCase();
  if (!normalized) return undefined;
  return asset.meshMappings.find(
    (m) =>
      m.meshName.toLowerCase() === normalized ||
      normalized.includes(m.meshName.toLowerCase()) ||
      m.structureId.toLowerCase() === normalized
  );
}

export function resolveStructureForMesh(
  meshName: string,
  asset: AnatomicalAssetPackage,
  catalog: AnatomicalStructureRecord[],
  manualBindings: Record<string, string> = {}
): AnatomicalStructureRecord | undefined {
  const trimmed = meshName.trim();
  if (!trimmed) return undefined;

  // 1. User-confirmed manual mesh binding takes highest precedence
  const manualId = manualBindings[trimmed] || manualBindings[trimmed.toLowerCase()];
  if (manualId) {
    const manualHit = catalog.find((s) => s.id === manualId);
    if (manualHit) return manualHit;
  }

  // 2. Active asset package explicit mapping
  const pkgMapping = resolveMeshMapping(asset, trimmed);
  if (pkgMapping) {
    const mappedHit = catalog.find((s) => s.id === pkgMapping.structureId);
    if (mappedHit) return mappedHit;
  }

  // 3. Canonical FMA / Terminologia Anatomica / common mesh identifier aliases
  const lower = trimmed.toLowerCase();
  const cleanTokens = lower.replace(/[^a-z0-9]+/g, ' ').trim();
  return catalog.find((record) => {
    if (record.id.toLowerCase() === lower) return true;
    const fmaNumeric = record.fmaId.toLowerCase().replace(':', '');
    if (lower.includes(fmaNumeric)) return true;
    return record.meshAliases.some((alias) => {
      const a = alias.toLowerCase();
      return lower === a || cleanTokens.split(' ').includes(a) || lower.includes(a);
    });
  });
}

export function searchAnatomyStructures(
  structures: AnatomicalStructureRecord[],
  query: string,
  systemFilter: AnatomySystemId | 'all' = 'all',
  regionFilter: AnatomyRegionId | 'all' = 'all'
): AnatomicalStructureRecord[] {
  const q = query.trim().toLowerCase();
  return structures.filter((item) => {
    if (systemFilter !== 'all' && item.systemId !== systemFilter) return false;
    if (regionFilter !== 'all' && item.regionId !== regionFilter) return false;
    if (!q) return true;
    return (
      item.commonName.toLowerCase().includes(q) ||
      item.latinName.toLowerCase().includes(q) ||
      item.sinhalaName.toLowerCase().includes(q) ||
      item.tamilName.toLowerCase().includes(q) ||
      item.fmaId.toLowerCase().includes(q) ||
      item.classification.toLowerCase().includes(q) ||
      item.location.toLowerCase().includes(q) ||
      item.meshAliases.some((alias) => alias.toLowerCase().includes(q))
    );
  });
}

export function filterMappingsBySystemOrRegion(
  mappings: MeshStructureMapping[],
  systemFilter: AnatomySystemId | 'all',
  regionFilter: AnatomyRegionId | 'all'
): MeshStructureMapping[] {
  return mappings.filter((item) => {
    const matchesSystem = systemFilter === 'all' || item.systemId === systemFilter;
    const matchesRegion = regionFilter === 'all' || item.regionId === regionFilter;
    return matchesSystem && matchesRegion;
  });
}

export function getSectionPlaneNormal(
  plane: SectionPlaneType,
  inverted = false
): [number, number, number] | null {
  const sign = inverted ? 1 : -1;
  switch (plane) {
    case 'sagittal':
      return [sign, 0, 0];
    case 'coronal':
      return [0, 0, sign];
    case 'transverse':
      return [0, sign, 0];
    case 'none':
    default:
      return null;
  }
}

export function computeSectionClipPlaneParams(
  plane: SectionPlaneType,
  offset: number,
  inverted = false
): { normal: [number, number, number]; constant: number } | null {
  const normal = getSectionPlaneNormal(plane, inverted);
  if (!normal) return null;
  return {
    normal,
    constant: inverted ? -offset : offset,
  };
}

export function getCameraPresetPose(preset: CameraPresetId): {
  position: [number, number, number];
  target: [number, number, number];
} {
  const target: [number, number, number] = [0, 0.78, 0];
  switch (preset) {
    case 'front':
      return { position: [0, 0.85, 2.85], target };
    case 'back':
      return { position: [0, 0.85, -2.85], target };
    case 'left':
      return { position: [2.85, 0.85, 0], target };
    case 'right':
      return { position: [-2.85, 0.85, 0], target };
    case 'superior':
      return { position: [0, 3.1, 0.45], target };
    case 'perspective':
    default:
      return { position: [0.34, 1.05, 2.28], target: [0, 0.92, 0] };
  }
}

export function computeExplodedOffset(
  basePosition: [number, number, number],
  center: [number, number, number],
  explodeFactor: number,
  explicitDirection?: [number, number, number]
): [number, number, number] {
  const clamped = Math.max(0, Math.min(1, explodeFactor));
  if (clamped === 0) return [0, 0, 0];

  if (explicitDirection) {
    return [
      explicitDirection[0] * clamped * 0.65,
      explicitDirection[1] * clamped * 0.45,
      explicitDirection[2] * clamped * 0.65,
    ];
  }

  const dx = basePosition[0] - center[0];
  const dy = basePosition[1] - center[1];
  const dz = basePosition[2] - center[2];
  const len = Math.hypot(dx, dy, dz);
  if (len < 1e-4) {
    return [0, clamped * 0.25, 0];
  }
  const scale = (clamped * 0.55) / len;
  return [dx * scale, dy * scale * 0.6, dz * scale];
}

export function computeVisibilityState(
  allIds: string[],
  hiddenIds: Set<string>,
  isolatedId: string | null,
  hiddenSystems: Set<AnatomySystemId> = new Set(),
  structureSystemMap: Record<string, AnatomySystemId> = {}
): Record<string, boolean> {
  const result: Record<string, boolean> = {};
  for (const id of allIds) {
    if (isolatedId) {
      result[id] = id === isolatedId;
    } else {
      const sys = structureSystemMap[id];
      const sysHidden = sys ? hiddenSystems.has(sys) : false;
      result[id] = !hiddenIds.has(id) && !sysHidden;
    }
  }
  return result;
}

export function validateGltfFilename(filename: string): boolean {
  return /\.(glb|gltf)$/i.test(filename.trim());
}
