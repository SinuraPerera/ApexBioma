import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  FlipHorizontal2,
  Focus,
  Ghost,
  Layers,
  Minus,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Plus,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Scissors,
  Search,
  SlidersHorizontal,
  Tag,
  Upload,
} from 'lucide-react';
import {
  ANATOMICAL_ASSET_PACKAGES,
  ANATOMY_REGIONS,
  ANATOMY_SYSTEMS,
  CALIBRATION_COMPARTMENTS,
} from '../data/anatomyData';
import { ANATOMICAL_STRUCTURES } from '../data/anatomyStructures';
import { ANATOMY_EXPLORER_SUPPLEMENTS } from '../data/anatomyExplorerEnhancements';
import {
  ANATOMICAL_SECTION_PRESETS,
  DISSECTION_LAYER_PRESETS,
  getCameraPresetPose,
  resolveStructureForMesh,
  searchAnatomyStructures,
  type AnatomicalAssetPackage,
  type AnatomicalSectionPreset,
  type AnatomyExplanationLevel,
  type AnatomyRegionId,
  type AnatomySystemId,
  type CameraPresetId,
  type DissectionLayerPreset,
  type MuscleShellMode,
  type SectionPlaneType,
  type SkeletalLayerMode,
} from '../utils/anatomyLogic';
import {
  AnatomySceneR3F,
  type CameraCommand,
  type ImportedGlbMeshInfo,
  type ImportedGlbPayload,
  type OrbitStepCommand,
  type ProjectedPin,
  type ZoomStepCommand,
} from '../components/anatomy/AnatomySceneR3F';
import type { SubPartHitInfo } from '../components/anatomy/anatomicalMeshes';
import { AnatomyInfoPanel } from '../components/anatomy/AnatomyInfoPanel';
import { AssetPackageModal } from '../components/anatomy/AssetPackageModal';
import {
  OrganThumbnailPreview,
  type SpecimenThumbnailVariant,
} from '../components/anatomy/OrganThumbnailPreview';
import { StructureTutorDrawer } from '../components/ai/StructureTutorDrawer';
import { useI18n } from '../i18n';

const MUSCLE_MODE_LABELS: Record<MuscleShellMode, string> = {
  cutaway: 'Cutaway',
  full: 'Full Shell',
  translucent: 'X-Ray',
  hidden: 'Hidden',
};

const SKELETAL_MODE_LABELS: Record<SkeletalLayerMode, string> = {
  solid: 'Solid',
  xray: 'X-Ray',
  hidden: 'Hidden',
};

export const AnatomyExplorerPage: React.FC = () => {
  const { language } = useI18n();
  const [searchParams] = useSearchParams();
  const cmdCounter = useRef(1);
  const zoomCounter = useRef(1);
  const orbitCounter = useRef(1);

  // Registered asset packages & active package
  const [packages, setPackages] = useState<AnatomicalAssetPackage[]>(ANATOMICAL_ASSET_PACKAGES);
  const [activePackageId, setActivePackageId] = useState<string>(ANATOMICAL_ASSET_PACKAGES[0].id);
  const [importedGlb, setImportedGlb] = useState<ImportedGlbPayload | null>(null);
  const [importedMeshes, setImportedMeshes] = useState<ImportedGlbMeshInfo[]>([]);
  const [glbError, setGlbError] = useState<string | null>(null);
  const [manualBindings, setManualBindings] = useState<Record<string, string>>({});

  // Selection, sub-part focus, explored tracking & academic depth
  const [selectedStructureId, setSelectedStructureId] = useState<string | null>('heart');
  const [selectedSubPart, setSelectedSubPart] = useState<SubPartHitInfo | null>(null);
  const [selectedRawMeshName, setSelectedRawMeshName] = useState<string | null>('calibration_heart');
  const [exploredIds, setExploredIds] = useState<Set<string>>(() => new Set(['heart']));
  const [explanationLevel, setExplanationLevel] = useState<AnatomyExplanationLevel>('beginner');

  // Search, Region & System Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<AnatomyRegionId | 'all'>('all');
  const [systemFilter, setSystemFilter] = useState<AnatomySystemId | 'all'>('all');
  const [regionsOpen, setRegionsOpen] = useState<boolean>(true);

  // Layer Visibility, Muscle/Skeletal Depth, Context Dimming & Isolation
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(() => new Set());
  const [hiddenSystems, setHiddenSystems] = useState<Set<AnatomySystemId>>(() => new Set());
  const [isolatedId, setIsolatedId] = useState<string | null>(null);
  const [muscleMode, setMuscleMode] = useState<MuscleShellMode>('cutaway');
  const [skeletalMode, setSkeletalMode] = useState<SkeletalLayerMode>('solid');
  const [contextDimMode, setContextDimMode] = useState<boolean>(false);

  // 3D Viewport Controls
  const [sectionPlane, setSectionPlane] = useState<SectionPlaneType>('none');
  const [planeOffset, setPlaneOffset] = useState<number>(0);
  const [invertSection, setInvertSection] = useState<boolean>(false);
  const [explodeFactor, setExplodeFactor] = useState<number>(0);
  const [showPins, setShowPins] = useState<boolean>(true);
  const [projectedPins, setProjectedPins] = useState<ProjectedPin[]>([]);
  const [labControlsOpen, setLabControlsOpen] = useState<boolean>(false);
  const [cameraCommand, setCameraCommand] = useState<CameraCommand | null>(null);
  const [zoomStepCommand, setZoomStepCommand] = useState<ZoomStepCommand | null>(null);
  const [orbitStepCommand, setOrbitStepCommand] = useState<OrbitStepCommand | null>(null);
  const [zoomPercent, setZoomPercent] = useState<number>(100);
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [hoveredInfo, setHoveredInfo] = useState<{
    structureId: string | null;
    rawMeshName?: string | null;
    subPartLabel?: string | null;
  }>({ structureId: null, rawMeshName: null, subPartLabel: null });

  // Workspace panels & modals
  const [showLeftRail, setShowLeftRail] = useState<boolean>(true);
  const [showRightPanel, setShowRightPanel] = useState<boolean>(true);
  const [assetModalOpen, setAssetModalOpen] = useState<boolean>(false);
  const [structureTutorOpen, setStructureTutorOpen] = useState<boolean>(false);
  const [tutorInitialPrompt, setTutorInitialPrompt] = useState<string | null>(null);
  const rightPanelRef = useRef<HTMLElement | null>(null);

  const activePackage = useMemo(
    () => packages.find((p) => p.id === activePackageId) ?? packages[0],
    [packages, activePackageId]
  );

  const issueCameraCommand = (
    position: [number, number, number],
    target: [number, number, number]
  ) => {
    cmdCounter.current += 1;
    setCameraCommand({ id: cmdCounter.current, position, target });
  };

  const issueZoomStep = (factor: number) => {
    zoomCounter.current += 1;
    setZoomStepCommand({ id: zoomCounter.current, factor });
  };

  const issueOrbitStep = (deltaAzimuth: number) => {
    orbitCounter.current += 1;
    setOrbitStepCommand({ id: orbitCounter.current, deltaAzimuth });
  };

  const markExplored = (id: string | null) => {
    if (!id) return;
    setExploredIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  // Support deep links from Systems / Regions pages
  useEffect(() => {
    const qRegion = searchParams.get('region') as AnatomyRegionId | null;
    const qSystem = searchParams.get('system') as AnatomySystemId | null;
    const qStructure = searchParams.get('structure');

    if (qRegion && ANATOMY_REGIONS.some((r) => r.id === qRegion)) {
      setRegionFilter(qRegion);
      const region = ANATOMY_REGIONS.find((r) => r.id === qRegion);
      if (region) {
        issueCameraCommand(region.cameraPosition, region.cameraTarget);
      }
      const firstInRegion = ANATOMICAL_STRUCTURES.find((s) => s.regionId === qRegion);
      if (firstInRegion) {
        setSelectedStructureId(firstInRegion.id);
        setSelectedRawMeshName(`calibration_${firstInRegion.id}`);
        markExplored(firstInRegion.id);
      }
    } else if (qSystem && ANATOMY_SYSTEMS.some((s) => s.id === qSystem)) {
      setSystemFilter(qSystem);
      const firstInSystem = ANATOMICAL_STRUCTURES.find((s) => s.systemId === qSystem);
      if (firstInSystem) {
        setSelectedStructureId(firstInSystem.id);
        markExplored(firstInSystem.id);
      }
    } else if (qStructure) {
      const hit = ANATOMICAL_STRUCTURES.find((s) => s.id === qStructure);
      if (hit) {
        setSelectedStructureId(hit.id);
        markExplored(hit.id);
      }
    }
  }, [searchParams]);

  const filteredStructures = useMemo(
    () => searchAnatomyStructures(ANATOMICAL_STRUCTURES, searchQuery, systemFilter, regionFilter),
    [searchQuery, systemFilter, regionFilter]
  );

  const filteredGlbMeshes = useMemo(() => {
    if (!importedGlb) return [];
    const q = searchQuery.trim().toLowerCase();
    return importedMeshes.filter((m) => {
      const rec = resolveStructureForMesh(m.meshName, activePackage, ANATOMICAL_STRUCTURES, manualBindings);
      if (systemFilter !== 'all' && rec?.systemId !== systemFilter) return false;
      if (regionFilter !== 'all' && rec?.regionId !== regionFilter) return false;
      if (!q) return true;
      return (
        m.meshName.toLowerCase().includes(q) ||
        (rec?.commonName.toLowerCase().includes(q) ?? false) ||
        (rec?.latinName.toLowerCase().includes(q) ?? false) ||
        (rec?.fmaId.toLowerCase().includes(q) ?? false)
      );
    });
  }, [importedGlb, importedMeshes, searchQuery, systemFilter, regionFilter, activePackage, manualBindings]);

  const activeRecord = useMemo(() => {
    if (selectedStructureId) {
      return ANATOMICAL_STRUCTURES.find((s) => s.id === selectedStructureId) ?? null;
    }
    if (selectedRawMeshName) {
      return (
        resolveStructureForMesh(
          selectedRawMeshName,
          activePackage,
          ANATOMICAL_STRUCTURES,
          manualBindings
        ) ?? null
      );
    }
    return null;
  }, [selectedStructureId, selectedRawMeshName, activePackage, manualBindings]);

  const nextStructure = useMemo(() => {
    if (!activeRecord) return ANATOMICAL_STRUCTURES[0];
    const idx = ANATOMICAL_STRUCTURES.findIndex((s) => s.id === activeRecord.id);
    if (idx < 0) return ANATOMICAL_STRUCTURES[0];
    return ANATOMICAL_STRUCTURES[(idx + 1) % ANATOMICAL_STRUCTURES.length];
  }, [activeRecord]);

  const layerSystems = useMemo(() => {
    const ids = new Set(ANATOMICAL_STRUCTURES.map((s) => s.systemId));
    return ANATOMY_SYSTEMS.filter((sys) => ids.has(sys.id));
  }, []);

  const handleSelectMeshFrom3D = (
    meshName: string | null,
    structureId: string | null,
    subPart?: SubPartHitInfo | null
  ) => {
    setSelectedRawMeshName(meshName);
    setSelectedStructureId(structureId);
    setSelectedSubPart(subPart ?? null);
    markExplored(structureId);
  };

  const handleSelectStructureFromList = (structureId: string, meshNameOverride?: string) => {
    setSelectedStructureId(structureId);
    setSelectedSubPart(null);
    setSelectedRawMeshName(meshNameOverride ?? `calibration_${structureId}`);
    markExplored(structureId);
  };

  const handleToggleHide = (id: string) => {
    setIsolatedId(null);
    setHiddenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleSystemLayer = (sysId: AnatomySystemId) => {
    setIsolatedId(null);
    setHiddenSystems((prev) => {
      const next = new Set(prev);
      if (next.has(sysId)) next.delete(sysId);
      else next.add(sysId);
      return next;
    });
  };

  const handleToggleIsolate = (id: string) => {
    setIsolatedId((prev) => (prev === id ? null : id));
  };

  const handleResetVisibility = () => {
    setHiddenIds(new Set());
    setHiddenSystems(new Set());
    setIsolatedId(null);
    setContextDimMode(false);
    setSkeletalMode('solid');
  };

  const handleCycleMuscleMode = () => {
    setMuscleMode((prev) =>
      prev === 'cutaway'
        ? 'full'
        : prev === 'full'
        ? 'translucent'
        : prev === 'translucent'
        ? 'hidden'
        : 'cutaway'
    );
  };

  const handleApplyLayerPreset = (preset: DissectionLayerPreset) => {
    setIsolatedId(null);
    setHiddenIds(new Set());
    setMuscleMode(preset.muscleMode);
    setSkeletalMode(preset.skeletalMode);
    setHiddenSystems(new Set(preset.hiddenSystems));
    setContextDimMode(preset.contextDim);
  };

  const handleApplySectionPreset = (preset: AnatomicalSectionPreset) => {
    setIsolatedId(null);
    setExplodeFactor(0);
    setSectionPlane(preset.plane);
    setPlaneOffset(preset.offset);
    setInvertSection(Boolean(preset.inverted));
    setLabControlsOpen(true);
    if (muscleMode === 'full') {
      setMuscleMode('cutaway');
    }
    if (preset.focusStructureId) {
      setSelectedStructureId(preset.focusStructureId);
      setSelectedSubPart(null);
      markExplored(preset.focusStructureId);
      const comp = CALIBRATION_COMPARTMENTS.find((c) => c.structureId === preset.focusStructureId);
      if (comp) {
        const yBoost = preset.plane === 'transverse' ? 0.28 : 0.1;
        const zDist = preset.focusStructureId === 'heart' || preset.focusStructureId === 'brain' ? 0.88 : 1.04;
        issueCameraCommand(
          [comp.position[0] + 0.24, comp.position[1] + yBoost, comp.position[2] + zDist],
          [comp.position[0], comp.position[1], comp.position[2]]
        );
      }
    }
  };

  const handleCameraPreset = (preset: CameraPresetId) => {
    const pose = getCameraPresetPose(preset);
    issueCameraCommand(pose.position, pose.target);
  };

  const handleSelectRegion = (regId: AnatomyRegionId | 'all') => {
    setRegionFilter(regId);
    if (regId === 'all') {
      const pose = getCameraPresetPose('perspective');
      issueCameraCommand(pose.position, pose.target);
      return;
    }
    const region = ANATOMY_REGIONS.find((r) => r.id === regId);
    if (region) {
      issueCameraCommand(region.cameraPosition, region.cameraTarget);
    }
  };

  const handleFocusStructure = (structureId: string) => {
    if (structureId === 'skeletal-musculature') {
      issueCameraCommand([0.28, 1.18, 1.15], [0, 1.05, 0]);
      return;
    }
    const comp = CALIBRATION_COMPARTMENTS.find((c) => c.structureId === structureId);
    if (!comp) return;
    const isPosterior = structureId === 'vertebral-column' || structureId === 'kidneys';
    const distZ =
      structureId === 'heart' || structureId === 'brain' || structureId === 'cranium'
        ? 0.84
        : 0.98;
    issueCameraCommand(
      [
        comp.position[0] + 0.18,
        comp.position[1] + 0.12,
        comp.position[2] + (isPosterior ? -distZ : distZ),
      ],
      [comp.position[0], comp.position[1], comp.position[2]]
    );
  };

  const handleResetLaboratory = () => {
    const pose = getCameraPresetPose('perspective');
    issueCameraCommand(pose.position, pose.target);
    setRegionFilter('all');
    setSystemFilter('all');
    setSectionPlane('none');
    setPlaneOffset(0);
    setInvertSection(false);
    setExplodeFactor(0);
    setMuscleMode('cutaway');
    setSkeletalMode('solid');
    setContextDimMode(false);
    setSelectedSubPart(null);
    setAutoRotate(false);
    handleResetVisibility();
  };

  const handleSelectViewPreset = (preset: Exclude<SpecimenThumbnailVariant, 'callout'>) => {
    const targetKey = selectedStructureId ?? selectedRawMeshName;
    if (preset === 'in-situ') {
      setIsolatedId(null);
      setContextDimMode(false);
      setSectionPlane('none');
      setPlaneOffset(0);
      setInvertSection(false);
      setExplodeFactor(0);
      setMuscleMode('cutaway');
      setSkeletalMode('solid');
    } else if (preset === 'isolated' && targetKey) {
      setSectionPlane('none');
      setExplodeFactor(0);
      setIsolatedId(targetKey);
    } else if (preset === 'section') {
      setIsolatedId(null);
      setExplodeFactor(0);
      setSectionPlane('coronal');
      setPlaneOffset(0.02);
      setInvertSection(false);
      setLabControlsOpen(true);
    } else if (preset === 'exploded') {
      setIsolatedId(null);
      setSectionPlane('none');
      setExplodeFactor(0.65);
      setLabControlsOpen(true);
    }
  };

  const handleImportGlb = ({
    filename,
    buffer,
    title,
    license,
    attribution,
  }: {
    filename: string;
    buffer: ArrayBuffer;
    title: string;
    license: string;
    attribution: string;
  }) => {
    const newPkgId = `local-glb-${Date.now()}`;
    const newPkg: AnatomicalAssetPackage = {
      id: newPkgId,
      title,
      version: 'Local Import',
      status: 'user-imported-glb',
      source: filename,
      license,
      attribution,
      fileFormat: filename.toLowerCase().endsWith('.gltf') ? 'gltf' : 'glb',
      assetUrl: null,
      notes: `User-imported 3D anatomical asset (${filename}). Nodes resolved via FMA IDs and anatomical nomenclature.`,
      meshMappings: [],
    };
    setPackages((prev) => [newPkg, ...prev]);
    setActivePackageId(newPkgId);
    setImportedGlb({ filename, buffer });
    setGlbError(null);
    setSearchQuery('');
    setRegionFilter('all');
    setSystemFilter('all');
    setSectionPlane('none');
    setPlaneOffset(0);
    setExplodeFactor(0);
    setHiddenIds(new Set());
    setHiddenSystems(new Set());
    setIsolatedId(null);
    setSelectedStructureId(null);
    setSelectedRawMeshName(null);
    const pose = getCameraPresetPose('perspective');
    issueCameraCommand(pose.position, pose.target);
  };

  const handleRestoreCalibration = () => {
    setImportedGlb(null);
    setImportedMeshes([]);
    setGlbError(null);
    setActivePackageId(ANATOMICAL_ASSET_PACKAGES[0].id);
    setSelectedStructureId('heart');
    setSelectedRawMeshName('calibration_heart');
    handleResetLaboratory();
  };

  const handleBindRawMesh = (meshName: string, structureId: string) => {
    setManualBindings((prev) => ({ ...prev, [meshName]: structureId }));
    setSelectedStructureId(structureId);
    markExplored(structureId);
    setImportedMeshes((prev) =>
      prev.map((m) => (m.meshName === meshName ? { ...m, mappedStructureId: structureId } : m))
    );
  };

  const activeStructureKey = selectedStructureId ?? selectedRawMeshName ?? '';
  const isSelectedHidden = activeStructureKey ? hiddenIds.has(activeStructureKey) : false;
  const isSelectedIsolated = activeStructureKey ? isolatedId === activeStructureKey : false;
  const exploredPct = Math.round((exploredIds.size / ANATOMICAL_STRUCTURES.length) * 100);

  // Locate active pin for the teal-bordered leader-line callout thumbnail card
  const activePin = useMemo(
    () =>
      selectedStructureId
        ? projectedPins.find((p) => p.structureId === selectedStructureId) ?? null
        : null,
    [projectedPins, selectedStructureId]
  );

  return (
    <div
      className="flex flex-col w-full lg:h-[calc(100vh-4rem)] bg-[#080B0E] text-[#E6EDF5] overflow-x-hidden"
      data-lab-state={importedGlb ? 'glb-loaded' : 'calibration-demo'}
    >
      {/* Top Studio Breadcrumb & Utility Bar */}
      <div className="shrink-0 bg-[#111519] border-b border-white/[0.08] px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setShowLeftRail((v) => !v)}
            aria-label={showLeftRail ? 'Collapse layers and region panel' : 'Expand layers and region panel'}
            className="hidden lg:inline-flex items-center justify-center p-1.5 rounded-lg border border-white/[0.1] bg-[#161B21] text-[#CBD5E1] hover:text-white hover:border-[#d62828ff]/60 cursor-pointer"
          >
            {showLeftRail ? (
              <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
            ) : (
              <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-[#8D9AA8]">
              <Link to="/anatomy" className="inline-flex items-center min-h-[24px] hover:text-[#d62828ff] transition-colors">
                JeevaAtlas
              </Link>
              <span>›</span>
              <h1 className="text-white font-semibold truncate">
                Human Anatomy 3D Laboratory
              </h1>
              {activeRecord && (
                <>
                  <span className="hidden sm:inline">›</span>
                  <span className="hidden sm:inline text-[#5EEAD4] truncate">
                    {activeRecord.commonName}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 flex-1 sm:flex-initial justify-end">
          <div className="relative w-full sm:w-64">
            <Search
              className="w-3.5 h-3.5 text-[#7E8C9B] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search anatomical structures"
              placeholder="Search organ, Latin, Sinhala, Tamil..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-white/[0.1] bg-[#0B0E12] text-xs text-white placeholder:text-[#6E7C8B] focus:outline-none focus:border-[#d62828ff]"
            />
          </div>

          <button
            type="button"
            onClick={() => setAssetModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#d62828ff] hover:bg-[#d62828ff] text-[#041312] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Import GLB</span>
          </button>

          <button
            type="button"
            onClick={() => setShowRightPanel((v) => !v)}
            aria-label={showRightPanel ? 'Collapse anatomical dossier panel' : 'Expand anatomical dossier panel'}
            className="hidden lg:inline-flex items-center justify-center p-1.5 rounded-lg border border-white/[0.1] bg-[#161B21] text-[#CBD5E1] hover:text-white hover:border-[#d62828ff]/60 cursor-pointer"
          >
            {showRightPanel ? (
              <PanelRightClose className="w-4 h-4" aria-hidden="true" />
            ) : (
              <PanelRightOpen className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Main 3-Pane Obsidian Studio Workspace */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
        {/* LEFT SIDEBAR: Lab Progress Card, Collapsible Regions/Layers & 16-Structure Directory */}
        {showLeftRail && (
          <aside
            aria-label="Anatomical regions and layers"
            className="order-2 lg:order-1 w-full lg:w-[295px] xl:w-[310px] shrink-0 bg-[#111519] border-b lg:border-b-0 lg:border-r border-white/[0.08] flex flex-col lg:h-full overflow-y-auto"
          >
            {/* Reference-style Specimen Summary & Progress Card */}
            <div className="p-3.5 border-b border-white/[0.08] space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#d62828ff]">
                    <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Anatomical Specimen</span>
                  </div>
                  <h2 className="text-base font-bold text-white mt-0.5">Human Anatomy</h2>
                  <p className="text-[11px] text-[#8D9AA8]">
                    {importedGlb ? activePackage.title : 'Dissected Musculoskeletal & Visceral Rig'}
                  </p>
                </div>
              </div>

              {/* Dynamic Exploration Progress */}
              <div className="rounded-lg bg-[#0B0E12] border border-white/[0.07] p-2.5 space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-semibold tracking-wider uppercase">
                  <span className="text-[#7E8C9B]">Progress</span>
                  <span className="text-[#5EEAD4] tabular-nums">
                    {exploredIds.size}/{ANATOMICAL_STRUCTURES.length} Structures ({exploredPct}%)
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#d62828ff] transition-all duration-300"
                    style={{ width: `${exploredPct}%` }}
                  />
                </div>
              </div>

              {/* Compact 2-Column Metadata Specs */}
              <dl className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <dt className="text-[#7E8C9B]">Study Depth</dt>
                  <dd className="text-[#E6EDF5] font-medium capitalize">
                    {explanationLevel === 'beginner' ? 'Beginner' : 'Medical Student'}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#7E8C9B]">Muscle Shell</dt>
                  <dd>
                    <button
                      type="button"
                      onClick={handleCycleMuscleMode}
                      className="inline-flex items-center min-h-[28px] px-2 py-0.5 rounded bg-white/[0.04] hover:bg-white/[0.08] text-[#5EEAD4] hover:underline font-medium cursor-pointer"
                    >
                      {MUSCLE_MODE_LABELS[muscleMode]}
                    </button>
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-[#7E8C9B]">Nomenclature</dt>
                  <dd className="text-[#E6EDF5] font-medium">FMA · EN / SI / TA</dd>
                </div>
              </dl>
            </div>

            {/* Collapsible Dissection Layers, Depth Controls & Regions */}
            <div className="border-b border-white/[0.08]">
              <button
                type="button"
                onClick={() => setRegionsOpen((v) => !v)}
                aria-expanded={regionsOpen}
                className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold text-white hover:bg-white/[0.03] cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[#d62828ff]" aria-hidden="true" />
                  <span>Dissection Layers &amp; Regions</span>
                </span>
                {regionsOpen ? (
                  <ChevronUp className="w-4 h-4 text-[#8D9AA8]" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#8D9AA8]" aria-hidden="true" />
                )}
              </button>

              {regionsOpen && (
                <div className="px-3.5 pb-3.5 space-y-3 border-t border-white/[0.06] pt-2.5">
                  {/* Dissection Layer Presets */}
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[#7E8C9B]">
                      Layer Presets
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      {DISSECTION_LAYER_PRESETS.map((preset) => {
                        const isMatch =
                          muscleMode === preset.muscleMode &&
                          skeletalMode === preset.skeletalMode &&
                          preset.hiddenSystems.length === hiddenSystems.size &&
                          preset.hiddenSystems.every((s) => hiddenSystems.has(s));
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => handleApplyLayerPreset(preset)}
                            title={preset.description}
                            aria-pressed={isMatch}
                            className={`px-1.5 py-1.5 rounded-md text-[10px] font-semibold truncate cursor-pointer border transition-colors ${
                              isMatch
                                ? 'bg-[#102629] border-[#d62828ff] text-[#5EEAD4]'
                                : 'bg-[#0B0E12] border-white/[0.06] text-[#CBD5E1] hover:text-white'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Superficial -> Deep Anatomical Layer Stack */}
                  <div className="space-y-2 rounded-lg bg-[#0B0E12] border border-white/[0.06] p-2">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] text-[#8D9AA8]">
                        <span>Muscular Shell</span>
                        <span className="text-[#5EEAD4] font-medium">
                          {MUSCLE_MODE_LABELS[muscleMode]}
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-1">
                        {(['cutaway', 'full', 'translucent', 'hidden'] as MuscleShellMode[]).map(
                          (m) => (
                            <button
                              key={m}
                              type="button"
                              onClick={() => setMuscleMode(m)}
                              aria-pressed={muscleMode === m}
                              className={`py-1 rounded text-[10px] font-medium cursor-pointer ${
                                muscleMode === m
                                  ? 'bg-[#d62828ff] text-[#041312] font-semibold'
                                  : 'bg-[#151B22] text-[#9BA8B6] hover:text-white'
                              }`}
                            >
                              {MUSCLE_MODE_LABELS[m]}
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] text-[#8D9AA8]">
                        <span>Skeletal Cage &amp; Frame</span>
                        <span className="text-[#5EEAD4] font-medium">
                          {SKELETAL_MODE_LABELS[skeletalMode]}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-1">
                        {(['solid', 'xray', 'hidden'] as SkeletalLayerMode[]).map((sm) => (
                          <button
                            key={sm}
                            type="button"
                            onClick={() => setSkeletalMode(sm)}
                            aria-pressed={skeletalMode === sm}
                            className={`py-1 rounded text-[10px] font-medium cursor-pointer ${
                              skeletalMode === sm
                                ? 'bg-[#d62828ff] text-[#041312] font-semibold'
                                : 'bg-[#151B22] text-[#9BA8B6] hover:text-white'
                            }`}
                          >
                            {SKELETAL_MODE_LABELS[sm]}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setContextDimMode((v) => !v)}
                      aria-pressed={contextDimMode}
                      className={`w-full flex items-center justify-between px-2 py-1.5 rounded text-[11px] font-medium border cursor-pointer transition-colors ${
                        contextDimMode
                          ? 'bg-[#102629] border-[#d62828ff]/70 text-[#5EEAD4]'
                          : 'bg-[#151B22] border-white/[0.06] text-[#CBD5E1] hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <Ghost className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Ghost Surrounding Organs</span>
                      </span>
                      <span className="text-[10px] uppercase">{contextDimMode ? 'On' : 'Off'}</span>
                    </button>
                  </div>

                  {/* Regions Camera Focus */}
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSelectRegion('all')}
                      aria-pressed={regionFilter === 'all'}
                      className={`px-2 py-1.5 rounded-lg text-left text-[11px] font-medium cursor-pointer transition-colors ${
                        regionFilter === 'all'
                          ? 'bg-[#d62828ff] text-[#041312] font-semibold'
                          : 'bg-[#0B0E12] text-[#CBD5E1] hover:text-white border border-white/[0.06]'
                      }`}
                    >
                      All Regions
                    </button>
                    {ANATOMY_REGIONS.map((region) => (
                      <button
                        key={region.id}
                        type="button"
                        onClick={() => handleSelectRegion(region.id)}
                        aria-pressed={regionFilter === region.id}
                        className={`px-2 py-1.5 rounded-lg text-left text-[11px] font-medium truncate cursor-pointer transition-colors ${
                          regionFilter === region.id
                            ? 'bg-[#d62828ff] text-[#041312] font-semibold'
                            : 'bg-[#0B0E12] text-[#CBD5E1] hover:text-white border border-white/[0.06]'
                        }`}
                      >
                        {region.name}
                      </button>
                    ))}
                  </div>

                  {/* Individual System Visibility Matrix */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-[#7E8C9B]">
                      <span>System Layers</span>
                      {(hiddenSystems.size > 0 ||
                        hiddenIds.size > 0 ||
                        isolatedId ||
                        skeletalMode !== 'solid' ||
                        contextDimMode) && (
                        <button
                          type="button"
                          onClick={handleResetVisibility}
                          className="text-[#5EEAD4] hover:underline cursor-pointer"
                        >
                          Show All
                        </button>
                      )}
                    </div>
                    {layerSystems.map((sys) => {
                      const isHidden = hiddenSystems.has(sys.id);
                      const isFiltered = systemFilter === sys.id;
                      return (
                        <div
                          key={sys.id}
                          className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-[11px] ${
                            isFiltered
                              ? 'border-[#d62828ff] bg-[#102629]'
                              : 'border-white/[0.06] bg-[#0B0E12]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setSystemFilter((prev) => (prev === sys.id ? 'all' : sys.id))
                            }
                            className="flex-1 text-left font-medium text-[#CBD5E1] hover:text-white truncate cursor-pointer"
                          >
                            {sys.name}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleSystemLayer(sys.id)}
                            aria-label={`${isHidden ? 'Show' : 'Hide'} ${sys.name} layer`}
                            aria-pressed={!isHidden}
                            className="min-w-[28px] min-h-[28px] inline-flex items-center justify-center rounded text-[#8D9AA8] hover:text-white cursor-pointer"
                          >
                            {isHidden ? (
                              <EyeOff className="w-3.5 h-3.5 text-rose-400" />
                            ) : (
                              <Eye className="w-3.5 h-3.5 text-[#d62828ff]" />
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Individual Structures / GLB Mesh Tree */}
            <div className="p-3.5 space-y-2 flex-1">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold text-white">
                  {importedGlb
                    ? `GLB Mesh Nodes (${filteredGlbMeshes.length})`
                    : `Anatomical Structures (${filteredStructures.length})`}
                </h2>
                {systemFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setSystemFilter('all')}
                    className="text-[11px] font-medium text-[#5EEAD4] hover:underline cursor-pointer"
                  >
                    Clear System
                  </button>
                )}
              </div>

              <div className="space-y-1.5 max-h-[340px] lg:max-h-none overflow-y-auto">
                {importedGlb ? (
                  filteredGlbMeshes.length === 0 ? (
                    <p className="text-xs text-[#7E8C9B] py-4 text-center">
                      No GLB meshes match your current search or filters.
                    </p>
                  ) : (
                    filteredGlbMeshes.map((mesh) => {
                      const resolved = resolveStructureForMesh(
                        mesh.meshName,
                        activePackage,
                        ANATOMICAL_STRUCTURES,
                        manualBindings
                      );
                      const key = resolved?.id ?? mesh.meshName;
                      const isSelected =
                        selectedRawMeshName === mesh.meshName ||
                        (resolved && selectedStructureId === resolved.id);
                      const isHidden = hiddenIds.has(key) || hiddenIds.has(mesh.meshName);
                      const isIso = isolatedId === key || isolatedId === mesh.meshName;

                      return (
                        <div
                          key={mesh.meshName}
                          className={`flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-lg border text-xs ${
                            isSelected
                              ? 'bg-[#0F2427] border-[#d62828ff]'
                              : 'bg-[#0B0E12] border-white/[0.07] hover:border-white/20'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedRawMeshName(mesh.meshName);
                              setSelectedStructureId(resolved?.id ?? null);
                              markExplored(resolved?.id ?? null);
                            }}
                            className="flex-1 text-left min-w-0 cursor-pointer"
                          >
                            <div className="font-medium text-white truncate">
                              {resolved ? resolved.commonName : mesh.meshName}
                            </div>
                            <div className="text-[10px] text-[#8D9AA8] truncate font-mono">
                              {mesh.meshName} · {mesh.triangleCount} tris
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleIsolate(key)}
                            aria-label={`Isolate ${resolved?.commonName ?? mesh.meshName}`}
                            className={`min-w-[28px] min-h-[28px] inline-flex items-center justify-center rounded cursor-pointer ${
                              isIso ? 'text-[#d62828ff]' : 'text-[#7E8C9B] hover:text-white'
                            }`}
                          >
                            <Focus className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleHide(key)}
                            aria-label={`${isHidden ? 'Show' : 'Hide'} ${
                              resolved?.commonName ?? mesh.meshName
                            }`}
                            className="min-w-[28px] min-h-[28px] inline-flex items-center justify-center rounded text-[#7E8C9B] hover:text-white cursor-pointer"
                          >
                            {isHidden ? (
                              <EyeOff className="w-3.5 h-3.5 text-rose-400" />
                            ) : (
                              <Eye className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      );
                    })
                  )
                ) : filteredStructures.length === 0 ? (
                  <p className="text-xs text-[#7E8C9B] py-4 text-center">
                    No structures match "{searchQuery}".
                  </p>
                ) : (
                  filteredStructures.map((item) => {
                    const isSelected = selectedStructureId === item.id;
                    const isExplored = exploredIds.has(item.id);
                    const isHidden = hiddenIds.has(item.id) || hiddenSystems.has(item.systemId);
                    const isIso = isolatedId === item.id;

                    return (
                      <div
                        key={item.id}
                        className={`flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-lg border text-xs transition-colors ${
                          isSelected
                            ? 'bg-[#0E2225] border-[#d62828ff]'
                            : 'bg-[#0B0E12] border-white/[0.07] hover:border-white/20'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleSelectStructureFromList(item.id)}
                          className="flex-1 flex items-center gap-2 text-left min-w-0 cursor-pointer"
                        >
                          <CheckCircle2
                            className={`w-3.5 h-3.5 shrink-0 ${
                              isSelected
                                ? 'text-[#d62828ff]'
                                : isExplored
                                ? 'text-[#5EEAD4]/75'
                                : 'text-white/20'
                            }`}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <div className="font-medium text-white truncate">{item.commonName}</div>
                            <div className="text-[10px] text-[#7E8C9B] truncate italic">
                              {item.latinName} · {item.fmaId}
                            </div>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleIsolate(item.id)}
                          aria-label={`Isolate ${item.commonName}`}
                          className={`min-w-[28px] min-h-[28px] inline-flex items-center justify-center rounded cursor-pointer ${
                            isIso ? 'text-[#d62828ff]' : 'text-[#7E8C9B] hover:text-white'
                          }`}
                        >
                          <Focus className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleHide(item.id)}
                          aria-label={`${isHidden ? 'Show' : 'Hide'} ${item.commonName}`}
                          className="min-w-[28px] min-h-[28px] inline-flex items-center justify-center rounded text-[#7E8C9B] hover:text-white cursor-pointer"
                        >
                          {isHidden ? (
                            <EyeOff className="w-3.5 h-3.5 text-rose-400" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </aside>
        )}

        {/* CENTER 3D VIEWPORT STAGE */}
        <section
          aria-label="Interactive 3D anatomical viewport. Use Rotate Left/Right and Plus/Minus buttons, or arrow keys when focused, to orbit and zoom without dragging."
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.target !== e.currentTarget) return;
            if (e.key === 'ArrowLeft') {
              e.preventDefault();
              issueOrbitStep(-0.35);
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              issueOrbitStep(0.35);
            } else if (e.key === '+' || e.key === '=') {
              e.preventDefault();
              issueZoomStep(0.8);
            } else if (e.key === '-') {
              e.preventDefault();
              issueZoomStep(1.22);
            }
          }}
          className="order-1 lg:order-2 relative shrink-0 h-[430px] sm:h-[480px] lg:shrink lg:flex-1 lg:min-h-0 lg:h-full bg-[#080B0E] overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#d62828ff]"
        >
          <AnatomySceneR3F
            activePackage={activePackage}
            structureCatalog={ANATOMICAL_STRUCTURES}
            manualBindings={manualBindings}
            importedGlb={importedGlb}
            selectedStructureId={selectedStructureId}
            selectedSubPartId={selectedSubPart?.id ?? null}
            selectedRawMeshName={selectedRawMeshName}
            onSelectMesh={handleSelectMeshFrom3D}
            onFocusStructure={handleFocusStructure}
            onHoverChange={setHoveredInfo}
            onGlbParsed={(meshes) => {
              setImportedMeshes(meshes);
              const firstMapped = meshes.find((m) => m.mappedStructureId);
              if (firstMapped) {
                setSelectedRawMeshName(firstMapped.meshName);
                setSelectedStructureId(firstMapped.mappedStructureId);
              } else if (meshes[0]) {
                setSelectedRawMeshName(meshes[0].meshName);
                setSelectedStructureId(null);
              }
            }}
            onGlbError={(msg) => setGlbError(msg)}
            hiddenIds={hiddenIds}
            hiddenSystems={hiddenSystems}
            isolatedId={isolatedId}
            sectionPlane={sectionPlane}
            planeOffset={planeOffset}
            invertSection={invertSection}
            explodeFactor={explodeFactor}
            muscleMode={muscleMode}
            skeletalMode={skeletalMode}
            contextDimMode={contextDimMode}
            autoRotate={autoRotate}
            showPins={showPins}
            cameraCommand={cameraCommand}
            zoomStepCommand={zoomStepCommand}
            orbitStepCommand={orbitStepCommand}
            onZoomPercentChange={setZoomPercent}
            onProjectedPinsChange={setProjectedPins}
          />

          {/* Glowing Anatomical Pin Dots + Anchored Teal-Bordered Callout Thumbnail Card */}
          {showPins && !importedGlb && projectedPins.length > 0 && (
            <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
              {/* Bent SVG leader line connecting active organ pin dot to floating thumbnail card */}
              {activePin &&
                activeRecord &&
                activePin.viewportWidth >= 520 &&
                (() => {
                  const placeCardLeft = activePin.anchorX > 220;
                  const cardWidth = 148;
                  const cardLeft = placeCardLeft
                    ? Math.max(16, activePin.anchorX - 108 - cardWidth)
                    : Math.min(activePin.viewportWidth - cardWidth - 16, activePin.anchorX + 108);
                  const cardTop = Math.min(
                    Math.max(58, activePin.anchorY - 68),
                    Math.max(60, activePin.viewportHeight - 190)
                  );
                  const anchorEdgeX = placeCardLeft ? cardLeft + cardWidth : cardLeft;
                  const anchorEdgeY = cardTop + 48;
                  const elbowX = placeCardLeft
                    ? activePin.anchorX - 36
                    : activePin.anchorX + 36;

                  return (
                    <>
                      <svg className="w-full h-full" aria-hidden="true">
                        <polyline
                          points={`${activePin.anchorX},${activePin.anchorY} ${elbowX},${anchorEdgeY} ${anchorEdgeX},${anchorEdgeY}`}
                          fill="none"
                          stroke="#5EEAD4"
                          strokeWidth="1.6"
                          strokeLinejoin="round"
                        />
                        <circle
                          cx={anchorEdgeX}
                          cy={anchorEdgeY}
                          r="4"
                          fill="#d62828ff"
                          stroke="#FFFFFF"
                          strokeWidth="1.5"
                        />
                      </svg>

                      {/* Floating Teal-Bordered Callout Preview Card (matching reference Heart card) */}
                      <button
                        type="button"
                        onClick={() => handleSelectStructureFromList(activeRecord.id)}
                        style={{
                          left: `${cardLeft}px`,
                          top: `${cardTop}px`,
                          width: `${cardWidth}px`,
                        }}
                        className="pointer-events-auto absolute rounded-xl border-2 border-[#d62828ff] bg-[#0B0F14] overflow-hidden shadow-[0_0_24px_rgba(20,184,166,0.28)] cursor-pointer transition-transform hover:scale-[1.02]"
                      >
                        <div className="aspect-[112/72] w-full">
                          <OrganThumbnailPreview
                            structureId={activeRecord.id}
                            variant="callout"
                          />
                        </div>
                        <div className="px-2 py-1.5 text-center text-xs font-semibold text-white bg-[#0B0F14] border-t border-white/[0.08]">
                          {activeRecord.commonName}
                        </div>
                      </button>
                    </>
                  );
                })()}

              {/* Clean Circular Anatomical Landmark Pins (24x24px minimum target wrapper for SC 2.5.8) */}
              {projectedPins.map((pin) => {
                const isSel = selectedStructureId === pin.structureId;
                return (
                  <button
                    key={pin.structureId}
                    type="button"
                    onClick={() => handleSelectStructureFromList(pin.structureId)}
                    title={pin.label}
                    aria-label={`Inspect ${pin.label}`}
                    style={{
                      left: `${pin.anchorX}px`,
                      top: `${pin.anchorY}px`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    className="pointer-events-auto absolute w-6 h-6 rounded-full flex items-center justify-center cursor-pointer transition-transform hover:scale-110"
                  >
                    <span
                      aria-hidden="true"
                      className={`block rounded-full ${
                        isSel
                          ? 'w-4 h-4 bg-white border-2 border-[#d62828ff] shadow-[0_0_12px_rgba(94,234,212,0.85)]'
                          : 'w-2.5 h-2.5 bg-white/90 border border-black/50 shadow-[0_0_8px_rgba(255,255,255,0.45)]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          )}

          {/* Top Viewport Bar: Live Touch/Hover Readout + Optional GLB Pill + Camera Orientation Presets */}
          <div className="absolute top-3 inset-x-3 z-20 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
            <div className="pointer-events-auto flex flex-wrap items-center gap-2">
              {(() => {
                const hoveredRecord = hoveredInfo.structureId
                  ? ANATOMICAL_STRUCTURES.find((s) => s.id === hoveredInfo.structureId)
                  : null;
                if (hoveredRecord) {
                  return (
                    <div
                      data-testid="hover-readout"
                      className="px-2.5 py-1.5 rounded-lg bg-[#0F2427]/95 border border-[#d62828ff]/60 text-[11px] font-medium text-[#E6EDF5] shadow-md"
                    >
                      <span className="text-[#5EEAD4] font-semibold">{hoveredRecord.commonName}</span>
                      {hoveredInfo.subPartLabel && (
                        <span className="text-white"> · {hoveredInfo.subPartLabel}</span>
                      )}
                      <span className="text-[#9BA8B6] hidden sm:inline"> · Click to inspect</span>
                    </div>
                  );
                }
                if (selectedSubPart && activeRecord) {
                  return (
                    <div className="px-2.5 py-1.5 rounded-lg bg-[#0F2427]/95 border border-[#d62828ff]/50 text-[11px] font-medium text-[#E6EDF5]">
                      <span className="text-[#5EEAD4] font-semibold">{activeRecord.commonName}</span>
                      <span className="text-white"> · {selectedSubPart.label}</span>
                    </div>
                  );
                }
                if (importedGlb) return null;
                return (
                  <div className="px-2.5 py-1 rounded-lg bg-[#111519]/88 border border-white/[0.08] text-[11px] text-[#9BA8B6]">
                    <span className="hidden sm:inline">
                      Drag 360° · Double-click to focus · Click any organ sub-part for details
                    </span>
                    <span className="sm:hidden">Drag 360° · Tap organ or sub-part</span>
                  </div>
                );
              })()}

              {importedGlb && (
                <>
                  <div className="px-2.5 py-1.5 rounded-lg bg-[#111519]/95 border border-white/[0.12] text-[11px] text-[#E6EDF5]">
                    <strong className="text-[#d62828ff]">GLB:</strong> {importedGlb.filename} (
                    {importedMeshes.length} meshes)
                  </div>
                  <button
                    type="button"
                    onClick={handleRestoreCalibration}
                    className="px-2.5 py-1.5 rounded-lg bg-[#171D24] border border-white/[0.12] text-[11px] font-medium text-white hover:border-[#d62828ff] cursor-pointer"
                  >
                    Restore Specimen
                  </button>
                </>
              )}
            </div>

            <div
              role="group"
              aria-label="Camera orientation presets"
              className="pointer-events-auto flex flex-wrap items-center justify-end gap-1"
            >
              {(
                [
                  { id: 'front', label: 'Front' },
                  { id: 'back', label: 'Back' },
                  { id: 'left', label: 'Left' },
                  { id: 'right', label: 'Right' },
                  { id: 'superior', label: 'Top' },
                ] as Array<{ id: CameraPresetId; label: string }>
              ).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleCameraPreset(preset.id)}
                  className="px-2.5 py-1 rounded-lg bg-[#111519]/92 border border-white/[0.1] text-[11px] font-medium text-[#CBD5E1] hover:text-white hover:border-[#d62828ff]/60 cursor-pointer whitespace-nowrap"
                >
                  {preset.label}
                </button>
              ))}
              {selectedStructureId && !importedGlb && (
                <button
                  type="button"
                  onClick={() => handleFocusStructure(selectedStructureId)}
                  title="Zoom and focus camera on selected structure"
                  className="px-2.5 py-1 rounded-lg bg-[#102629]/95 border border-[#d62828ff]/50 text-[11px] font-medium text-[#5EEAD4] hover:border-[#d62828ff] cursor-pointer whitespace-nowrap inline-flex items-center gap-1"
                >
                  <Focus className="w-3 h-3" aria-hidden="true" />
                  <span>Focus</span>
                </button>
              )}
            </div>
          </div>

          {glbError && (
            <div
              role="alert"
              className="absolute top-14 left-3 z-20 max-w-md rounded-lg bg-rose-950/95 border border-rose-500/40 px-3 py-2 text-xs text-white flex items-start justify-between gap-3"
            >
              <span>{glbError}</span>
              <button
                type="button"
                onClick={() => setGlbError(null)}
                className="text-rose-200 hover:text-white font-semibold cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Bottom Dock: Lab Controls Drawer + Single-Row Viewport Control Strip */}
          <div className="absolute bottom-3.5 left-3.5 right-3.5 z-20 flex flex-col gap-2 pointer-events-none">
            {labControlsOpen && (
              <div className="pointer-events-auto max-w-[740px] rounded-xl bg-[#111519]/96 border border-white/[0.12] px-3.5 py-2.5 text-white space-y-2 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-[#8D9AA8] mr-0.5 flex items-center gap-1">
                      <Scissors className="w-3 h-3 text-[#d62828ff]" aria-hidden="true" />
                      <span>Section Plane:</span>
                    </span>
                    {(
                      [
                        { id: 'none', label: 'Full' },
                        { id: 'sagittal', label: 'Sagittal' },
                        { id: 'coronal', label: 'Coronal' },
                        { id: 'transverse', label: 'Transverse' },
                      ] as Array<{ id: SectionPlaneType; label: string }>
                    ).map((plane) => (
                      <button
                        key={plane.id}
                        type="button"
                        onClick={() => {
                          setSectionPlane(plane.id);
                          setPlaneOffset(plane.id === 'transverse' ? 0.95 : 0);
                          if (plane.id === 'none') setInvertSection(false);
                        }}
                        aria-pressed={sectionPlane === plane.id}
                        className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${
                          sectionPlane === plane.id
                            ? 'bg-[#d62828ff] text-[#041312] font-semibold'
                            : 'bg-[#192028] text-[#CBD5E1] hover:text-white'
                        }`}
                      >
                        {plane.label}
                      </button>
                    ))}

                    {sectionPlane !== 'none' && (
                      <>
                        <button
                          type="button"
                          onClick={() => setInvertSection((v) => !v)}
                          aria-pressed={invertSection}
                          title="Flip clipped half of specimen"
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium cursor-pointer border ${
                            invertSection
                              ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                              : 'bg-[#192028] border-white/[0.08] text-[#CBD5E1] hover:text-white'
                          }`}
                        >
                          <FlipHorizontal2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Flip</span>
                        </button>

                        <div className="flex items-center gap-1.5 ml-1">
                          <input
                            type="range"
                            aria-label="Section plane slice offset"
                            min={sectionPlane === 'transverse' ? 0.1 : -0.45}
                            max={sectionPlane === 'transverse' ? 1.75 : 0.45}
                            step={0.05}
                            value={planeOffset}
                            onChange={(e) => setPlaneOffset(Number(e.target.value))}
                            className="w-20 accent-[#d62828ff]"
                          />
                          <span className="text-[11px] font-mono tabular-nums text-[#5EEAD4]">
                            {planeOffset.toFixed(2)}m
                          </span>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="exploded-view-slider"
                      className="text-[11px] text-[#8D9AA8] whitespace-nowrap"
                    >
                      Exploded View
                    </label>
                    <input
                      id="exploded-view-slider"
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={explodeFactor}
                      onChange={(e) => setExplodeFactor(Number(e.target.value))}
                      className="w-20 accent-[#d62828ff]"
                    />
                    <span className="text-[11px] font-mono tabular-nums w-9 text-right text-[#5EEAD4]">
                      {Math.round(explodeFactor * 100)}%
                    </span>
                  </div>
                </div>

                {/* Anatomical Landmark Slice Presets */}
                <div className="pt-2 border-t border-white/[0.08] flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#7E8C9B] mr-1">
                    Landmark Slices:
                  </span>
                  {ANATOMICAL_SECTION_PRESETS.map((preset) => {
                    const isActive =
                      sectionPlane === preset.plane &&
                      Math.abs(planeOffset - preset.offset) < 0.03;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleApplySectionPreset(preset)}
                        title={preset.landmark}
                        aria-pressed={isActive}
                        className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer border transition-colors ${
                          isActive
                            ? 'bg-[#102629] border-[#d62828ff] text-[#5EEAD4]'
                            : 'bg-[#181E25] border-white/[0.07] text-[#CBD5E1] hover:text-white'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1 pointer-events-auto">
                {!importedGlb && (
                  <button
                    type="button"
                    onClick={handleCycleMuscleMode}
                    title={`Muscle Shell: ${MUSCLE_MODE_LABELS[muscleMode]} (click to cycle)`}
                    aria-label={`Cycle muscle shell visibility, currently ${MUSCLE_MODE_LABELS[muscleMode]}`}
                    className="h-8 px-2 inline-flex items-center gap-1.5 rounded-lg bg-[#111519]/95 border border-white/[0.12] text-[11px] font-medium text-[#E6EDF5] hover:border-[#d62828ff]/60 cursor-pointer"
                  >
                    <Layers className="w-3.5 h-3.5 text-[#d62828ff]" aria-hidden="true" />
                    <span className="hidden sm:inline">{MUSCLE_MODE_LABELS[muscleMode]}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setContextDimMode((v) => !v)}
                  aria-pressed={contextDimMode}
                  title="Ghost surrounding structures so the selected organ stands out in-situ"
                  aria-label="Toggle ghost surrounding structures"
                  className={`h-8 px-2 inline-flex items-center gap-1.5 rounded-lg border text-[11px] font-medium cursor-pointer ${
                    contextDimMode
                      ? 'bg-[#102629] border-[#d62828ff]/70 text-[#5EEAD4]'
                      : 'bg-[#111519]/95 border-white/[0.12] text-[#CBD5E1] hover:text-white'
                  }`}
                >
                  <Ghost className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Ghost</span>
                </button>

                {!importedGlb && (
                  <button
                    type="button"
                    onClick={() => setShowPins((v) => !v)}
                    aria-pressed={showPins}
                    title="Toggle anatomical callout pins"
                    aria-label="Toggle anatomical callout pins"
                    className={`w-8 h-8 inline-flex items-center justify-center rounded-lg border cursor-pointer ${
                      showPins
                        ? 'bg-[#102629] border-[#d62828ff]/70 text-[#5EEAD4]'
                        : 'bg-[#111519]/95 border-white/[0.12] text-[#9BA8B6] hover:text-white'
                    }`}
                  >
                    <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setAutoRotate((v) => !v)}
                  aria-pressed={autoRotate}
                  title="Toggle 360° turntable rotation"
                  aria-label="Toggle 360 degree turntable rotation"
                  className={`h-8 px-2 inline-flex items-center gap-1.5 rounded-lg border text-[11px] font-medium cursor-pointer ${
                    autoRotate
                      ? 'bg-[#102629] border-[#d62828ff]/70 text-[#5EEAD4]'
                      : 'bg-[#111519]/95 border-white/[0.12] text-[#CBD5E1] hover:text-white'
                  }`}
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden 2xl:inline">360° Spin</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetLaboratory}
                  title="Reset camera and laboratory view"
                  aria-label="Reset camera and laboratory view"
                  className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-[#111519]/95 border border-white/[0.12] text-[#CBD5E1] hover:text-white hover:border-[#d62828ff]/60 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => setLabControlsOpen((v) => !v)}
                  aria-expanded={labControlsOpen}
                  title="Sectioning planes and exploded view controls"
                  aria-label="Sectioning planes and exploded view controls"
                  className={`h-8 px-2 inline-flex items-center gap-1.5 rounded-lg border text-[11px] font-medium cursor-pointer whitespace-nowrap ${
                    labControlsOpen || sectionPlane !== 'none' || explodeFactor > 0
                      ? 'bg-[#102629] border-[#d62828ff]/70 text-[#5EEAD4]'
                      : 'bg-[#111519]/95 border-white/[0.12] text-[#CBD5E1] hover:text-white'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">
                    {sectionPlane !== 'none'
                      ? `Slice: ${sectionPlane === 'sagittal' ? 'Sag' : sectionPlane === 'coronal' ? 'Cor' : 'Trans'}`
                      : 'Lab Controls'}
                  </span>
                </button>
              </div>

              {/* Bottom-Right Floating Rotate & Zoom Controls (Single-click WCAG 2.2 SC 2.5.7 Dragging Alternative) */}
              <div
                role="group"
                aria-label="Viewport rotation and zoom controls"
                className="flex items-center gap-1 pointer-events-auto"
              >
                <button
                  type="button"
                  onClick={() => issueOrbitStep(-0.45)}
                  title="Rotate specimen left"
                  aria-label="Rotate specimen left"
                  data-testid="anatomy-rotate-left"
                  className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-[#111519]/95 border border-white/[0.12] text-[#CBD5E1] hover:text-white hover:border-[#d62828ff]/60 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => issueOrbitStep(0.45)}
                  title="Rotate specimen right"
                  aria-label="Rotate specimen right"
                  data-testid="anatomy-rotate-right"
                  className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-[#111519]/95 border border-white/[0.12] text-[#CBD5E1] hover:text-white hover:border-[#d62828ff]/60 cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => issueZoomStep(1.22)}
                  aria-label="Zoom out"
                  data-testid="anatomy-zoom-out"
                  className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-[#111519]/95 border border-white/[0.12] text-[#CBD5E1] hover:text-white hover:border-[#d62828ff]/60 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <div className="h-8 min-w-[48px] px-2 inline-flex items-center justify-center rounded-lg bg-[#111519]/95 border border-white/[0.12] text-[11px] font-medium tabular-nums text-[#E6EDF5]">
                  {zoomPercent}%
                </div>
                <button
                  type="button"
                  onClick={() => issueZoomStep(0.8)}
                  aria-label="Zoom in"
                  data-testid="anatomy-zoom-in"
                  className="w-8 h-8 inline-flex items-center justify-center rounded-lg bg-[#111519]/95 border border-white/[0.12] text-[#CBD5E1] hover:text-white hover:border-[#d62828ff]/60 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Quick Jump to Touched Structure Details */}
          {activeRecord && (
            <button
              type="button"
              onClick={() =>
                rightPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
              className="lg:hidden absolute bottom-14 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 rounded-lg bg-[#102629]/95 border border-[#d62828ff]/70 text-[11px] font-semibold text-[#5EEAD4] shadow-lg whitespace-nowrap cursor-pointer"
            >
              {activeRecord.commonName} details ↓
            </button>
          )}
        </section>

        {/* RIGHT PANEL: Reviewed Anatomical Dossier & Specimen View Switcher */}
        {showRightPanel && (
          <aside
            ref={rightPanelRef}
            aria-label="Anatomical information panel"
            className="order-3 w-full lg:w-[375px] xl:w-[405px] shrink-0 lg:h-full overflow-hidden"
          >
            <AnatomyInfoPanel
              record={activeRecord}
              rawMeshName={selectedRawMeshName}
              selectedSubPartId={selectedSubPart?.id ?? null}
              onSelectSubPart={(spId) => {
                if (!spId) {
                  setSelectedSubPart(null);
                  return;
                }
                const supplement = selectedStructureId
                  ? ANATOMY_EXPLORER_SUPPLEMENTS[selectedStructureId]
                  : undefined;
                const matchedSubPart = supplement?.subParts.find((sp) => sp.id === spId);
                setSelectedSubPart({
                  id: spId,
                  label: matchedSubPart ? matchedSubPart.label : spId,
                });
              }}
              explanationLevel={explanationLevel}
              onChangeLevel={setExplanationLevel}
              isHidden={isSelectedHidden}
              isIsolated={isSelectedIsolated}
              contextDimMode={contextDimMode}
              sectionPlane={sectionPlane}
              explodeFactor={explodeFactor}
              onToggleHide={() => {
                if (activeStructureKey) handleToggleHide(activeStructureKey);
              }}
              onToggleIsolate={() => {
                if (activeStructureKey) handleToggleIsolate(activeStructureKey);
              }}
              onToggleContextDim={() => setContextDimMode((v) => !v)}
              onFocusCamera={() => {
                if (selectedStructureId) handleFocusStructure(selectedStructureId);
              }}
              onSliceRecommended={(plane, offset) => {
                setIsolatedId(null);
                setExplodeFactor(0);
                setSectionPlane(plane);
                setPlaneOffset(offset);
                setInvertSection(false);
                setLabControlsOpen(true);
              }}
              onSelectViewPreset={handleSelectViewPreset}
              onBindRawMesh={handleBindRawMesh}
              onAskAboutStructure={(prompt) => {
                setTutorInitialPrompt(prompt ?? null);
                setStructureTutorOpen(true);
              }}
              nextStructure={nextStructure}
              onSelectStructure={(id) => handleSelectStructureFromList(id)}
              isDemoCalibration={!importedGlb}
            />
          </aside>
        )}
      </div>

      {/* Asset Package & Local GLB/glTF Import Modal */}
      <AssetPackageModal
        open={assetModalOpen}
        onClose={() => setAssetModalOpen(false)}
        packages={packages}
        activePackageId={activePackageId}
        importedFilename={importedGlb?.filename ?? null}
        onSelectPackage={(pkgId) => setActivePackageId(pkgId)}
        onImportGlb={handleImportGlb}
        onRestoreCalibration={handleRestoreCalibration}
      />

      {/* Ask About This Structure (JeevaMind Structure Tutor Drawer) */}
      {activeRecord && (
        <StructureTutorDrawer
          open={structureTutorOpen}
          onClose={() => {
            setStructureTutorOpen(false);
            setTutorInitialPrompt(null);
          }}
          structure={activeRecord}
          defaultLanguage={language}
          defaultLevel={explanationLevel === 'beginner' ? 'beginner' : 'medical-student'}
          initialPrompt={tutorInitialPrompt}
          onConsumeInitialPrompt={() => setTutorInitialPrompt(null)}
        />
      )}
    </div>
  );
};
