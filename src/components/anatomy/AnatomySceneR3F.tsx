import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Edges, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  computeExplodedOffset,
  computeSectionClipPlaneParams,
  resolveStructureForMesh,
  type AnatomicalAssetPackage,
  type AnatomicalStructureRecord,
  type AnatomySystemId,
  type MuscleShellMode,
  type SectionPlaneType,
  type SkeletalLayerMode,
} from '../../utils/anatomyLogic';
import { CALIBRATION_COMPARTMENTS } from '../../data/anatomyData';
import { getAnatomicalTextures } from './anatomicalTextures';
import {
  AnatomicalStructureGroup,
  MuscleTorsoEnvelope,
  type SubPartHitInfo,
} from './anatomicalMeshes';

export interface CameraCommand {
  id: number;
  position: [number, number, number];
  target: [number, number, number];
}

export interface ZoomStepCommand {
  id: number;
  factor: number; // < 1 zooms in, > 1 zooms out
}

export interface OrbitStepCommand {
  id: number;
  deltaAzimuth: number; // radians around Y axis
}

export interface ImportedGlbMeshInfo {
  meshName: string;
  mappedStructureId: string | null;
  triangleCount: number;
}

export interface ImportedGlbPayload {
  filename: string;
  buffer: ArrayBuffer;
}

export interface ProjectedPin {
  structureId: string;
  label: string;
  anchorX: number;
  anchorY: number;
  viewportWidth: number;
  viewportHeight: number;
  side: 'left' | 'right';
}

interface AnatomySceneR3FProps {
  activePackage: AnatomicalAssetPackage;
  structureCatalog: AnatomicalStructureRecord[];
  manualBindings: Record<string, string>;
  importedGlb: ImportedGlbPayload | null;
  selectedStructureId: string | null;
  selectedSubPartId?: string | null;
  selectedRawMeshName: string | null;
  onSelectMesh: (
    meshName: string | null,
    structureId: string | null,
    subPart?: SubPartHitInfo | null
  ) => void;
  onFocusStructure?: (structureId: string) => void;
  onHoverChange?: (hoverInfo: {
    structureId: string | null;
    rawMeshName?: string | null;
    subPartLabel?: string | null;
  }) => void;
  onGlbParsed: (meshes: ImportedGlbMeshInfo[]) => void;
  onGlbError: (message: string) => void;
  onProjectedPinsChange?: (pins: ProjectedPin[]) => void;
  onZoomPercentChange?: (percent: number) => void;
  hiddenIds: Set<string>;
  hiddenSystems: Set<AnatomySystemId>;
  isolatedId: string | null;
  sectionPlane: SectionPlaneType;
  planeOffset: number;
  invertSection?: boolean;
  explodeFactor: number;
  muscleMode?: MuscleShellMode;
  skeletalMode?: SkeletalLayerMode;
  contextDimMode?: boolean;
  autoRotate?: boolean;
  showPins: boolean;
  cameraCommand: CameraCommand | null;
  zoomStepCommand?: ZoomStepCommand | null;
  orbitStepCommand?: OrbitStepCommand | null;
}

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

const BASELINE_CAMERA_DIST = 2.31;
const _goalPos = new THREE.Vector3(0.34, 1.05, 2.28);
const _goalTarget = new THREE.Vector3(0, 0.92, 0);
const _projVec = new THREE.Vector3();
const _zoomDeltaVec = new THREE.Vector3();

const CameraRig: React.FC<{
  cameraCommand: CameraCommand | null;
  zoomStepCommand?: ZoomStepCommand | null;
  orbitStepCommand?: OrbitStepCommand | null;
  autoRotate: boolean;
  isSoftwareGl: boolean;
  onCameraSettledOrMoved: (zoomPct: number) => void;
}> = ({ cameraCommand, zoomStepCommand, orbitStepCommand, autoRotate, isSoftwareGl, onCameraSettledOrMoved }) => {
  const { camera, invalidate } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const animatingRef = useRef(false);
  const lastCommandIdRef = useRef<number>(-1);
  const lastZoomIdRef = useRef<number>(-1);
  const lastOrbitIdRef = useRef<number>(-1);

  const computeZoomPct = () => {
    const tgt = controlsRef.current?.target ?? _goalTarget;
    const dist = Math.max(0.32, camera.position.distanceTo(tgt));
    return Math.min(450, Math.max(30, Math.round((BASELINE_CAMERA_DIST / dist) * 100)));
  };

  useEffect(() => {
    if (!cameraCommand || cameraCommand.id === lastCommandIdRef.current) return;
    lastCommandIdRef.current = cameraCommand.id;
    _goalPos.set(...cameraCommand.position);
    _goalTarget.set(...cameraCommand.target);
    animatingRef.current = true;
    invalidate();
  }, [cameraCommand, invalidate]);

  useEffect(() => {
    if (!zoomStepCommand || zoomStepCommand.id === lastZoomIdRef.current) return;
    lastZoomIdRef.current = zoomStepCommand.id;
    const tgt = controlsRef.current?.target ?? _goalTarget;
    _zoomDeltaVec.copy(camera.position).sub(tgt);
    const curDist = _zoomDeltaVec.length() || BASELINE_CAMERA_DIST;
    const nextDist = THREE.MathUtils.clamp(curDist * zoomStepCommand.factor, 0.34, 5.8);
    _zoomDeltaVec.normalize().multiplyScalar(nextDist).add(tgt);
    _goalPos.copy(_zoomDeltaVec);
    _goalTarget.copy(tgt);
    animatingRef.current = true;
    invalidate();
  }, [zoomStepCommand, camera, invalidate]);

  useEffect(() => {
    if (!orbitStepCommand || orbitStepCommand.id === lastOrbitIdRef.current) return;
    lastOrbitIdRef.current = orbitStepCommand.id;
    const tgt = controlsRef.current?.target ?? _goalTarget;
    _zoomDeltaVec.copy(camera.position).sub(tgt);
    _zoomDeltaVec.applyAxisAngle(new THREE.Vector3(0, 1, 0), orbitStepCommand.deltaAzimuth);
    _zoomDeltaVec.add(tgt);
    _goalPos.copy(_zoomDeltaVec);
    _goalTarget.copy(tgt);
    animatingRef.current = true;
    invalidate();
  }, [orbitStepCommand, camera, invalidate]);

  useEffect(() => {
    if (autoRotate) {
      invalidate();
    }
  }, [autoRotate, invalidate]);

  useFrame((_, delta) => {
    if (!controlsRef.current) return;

    if (animatingRef.current) {
      if (isSoftwareGl) {
        camera.position.copy(_goalPos);
        controlsRef.current.target.copy(_goalTarget);
        controlsRef.current.update();
        animatingRef.current = false;
        onCameraSettledOrMoved(computeZoomPct());
        invalidate();
        return;
      }

      const step = 8;
      const dt = Math.min(delta, 0.08);
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _goalPos.x, step, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _goalPos.y, step, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _goalPos.z, step, dt);

      controlsRef.current.target.x = THREE.MathUtils.damp(
        controlsRef.current.target.x,
        _goalTarget.x,
        step,
        dt
      );
      controlsRef.current.target.y = THREE.MathUtils.damp(
        controlsRef.current.target.y,
        _goalTarget.y,
        step,
        dt
      );
      controlsRef.current.target.z = THREE.MathUtils.damp(
        controlsRef.current.target.z,
        _goalTarget.z,
        step,
        dt
      );

      controlsRef.current.update();
      onCameraSettledOrMoved(computeZoomPct());

      if (
        camera.position.distanceTo(_goalPos) < 0.015 &&
        controlsRef.current.target.distanceTo(_goalTarget) < 0.015
      ) {
        camera.position.copy(_goalPos);
        controlsRef.current.target.copy(_goalTarget);
        controlsRef.current.update();
        animatingRef.current = false;
        onCameraSettledOrMoved(computeZoomPct());
      } else {
        invalidate();
      }
      return;
    }

    if (autoRotate) {
      controlsRef.current.update();
      invalidate();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      target={[0, 0.92, 0]}
      enableDamping={!isSoftwareGl}
      dampingFactor={0.08}
      enableRotate
      enableZoom
      enablePan
      autoRotate={autoRotate}
      autoRotateSpeed={1.6}
      minDistance={0.34}
      maxDistance={6.2}
      onChange={() => {
        invalidate();
        onCameraSettledOrMoved(computeZoomPct());
      }}
      onStart={() => {
        animatingRef.current = false;
      }}
    />
  );
};

const SectionPlaneVisualizer: React.FC<{
  sectionPlane: SectionPlaneType;
  planeOffset: number;
  invertSection?: boolean;
}> = ({ sectionPlane, planeOffset, invertSection = false }) => {
  if (sectionPlane === 'none') return null;

  let position: [number, number, number] = [0, 0.76, 0];
  let rotation: [number, number, number] = [0, 0, 0];
  let args: [number, number] = [1.2, 2.2];

  if (sectionPlane === 'sagittal') {
    position = [planeOffset, 0.76, 0];
    rotation = [0, Math.PI / 2, 0];
    args = [0.95, 2.25];
  } else if (sectionPlane === 'coronal') {
    position = [0, 0.76, planeOffset];
    rotation = [0, 0, 0];
    args = [1.15, 2.25];
  } else if (sectionPlane === 'transverse') {
    position = [0, planeOffset, 0];
    rotation = [Math.PI / 2, 0, 0];
    args = [1.15, 0.9];
  }

  return (
    <group position={position} rotation={rotation}>
      <mesh renderOrder={5} raycast={() => null}>
        <planeGeometry args={args} />
        <meshBasicMaterial
          color={invertSection ? '#F59E0B' : '#f77f00ff'}
          transparent
          opacity={0.08}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
        <Edges color={invertSection ? '#F59E0B' : '#f77f00ff'} threshold={1} />
      </mesh>
    </group>
  );
};

const AnatomicalReferenceModel: React.FC<{
  selectedStructureId: string | null;
  selectedSubPartId?: string | null;
  hoveredStructureId: string | null;
  hiddenIds: Set<string>;
  hiddenSystems: Set<AnatomySystemId>;
  isolatedId: string | null;
  explodeFactor: number;
  muscleMode: MuscleShellMode;
  skeletalMode: SkeletalLayerMode;
  contextDimMode: boolean;
  clipPlane: THREE.Plane | null;
  isSoftwareGl: boolean;
  onSelectMesh: (
    meshName: string | null,
    structureId: string | null,
    subPart?: SubPartHitInfo | null
  ) => void;
  onFocusStructure?: (structureId: string) => void;
  onHoverStructure: (structureId: string | null, subPartLabel?: string | null) => void;
}> = ({
  selectedStructureId,
  selectedSubPartId,
  hoveredStructureId,
  hiddenIds,
  hiddenSystems,
  isolatedId,
  explodeFactor,
  muscleMode,
  skeletalMode,
  contextDimMode,
  clipPlane,
  isSoftwareGl,
  onSelectMesh,
  onFocusStructure,
  onHoverStructure,
}) => {
  const textures = useMemo(() => getAnatomicalTextures(), []);
  const hasActiveSelection = Boolean(selectedStructureId);

  return (
    <group name="AnatomicalReferenceModel">
      {/* Studio Ground Contact Vignette */}
      <mesh position={[0, -0.53, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <planeGeometry args={[2.2, 2.2]} />
        <meshBasicMaterial
          map={textures.floorVignette}
          transparent
          opacity={0.85}
          depthWrite={false}
        />
      </mesh>

      {/* Interactive Dissected Striated Musculature Outer Envelope */}
      <MuscleTorsoEnvelope
        mode={muscleMode}
        textures={textures}
        hiddenIds={hiddenIds}
        hiddenSystems={hiddenSystems}
        isolatedId={isolatedId}
        selected={selectedStructureId === 'skeletal-musculature'}
        selectedSubPartId={
          selectedStructureId === 'skeletal-musculature' ? selectedSubPartId : null
        }
        hovered={hoveredStructureId === 'skeletal-musculature'}
        dimmed={
          contextDimMode &&
          hasActiveSelection &&
          selectedStructureId !== 'skeletal-musculature'
        }
        explodeFactor={explodeFactor}
        clipPlane={clipPlane}
        isSoftwareGl={isSoftwareGl}
        onSelect={(subPart) =>
          onSelectMesh('calibration_musculature', 'skeletal-musculature', subPart)
        }
        onDoubleClickFocus={() => onFocusStructure?.('skeletal-musculature')}
        onHoverChange={onHoverStructure}
      />

      {/* Sculpted Multi-Part Anatomical Structures (every mesh raycast-selectable) */}
      {CALIBRATION_COMPARTMENTS.map((comp) => {
        const isSkeletalHidden = comp.systemId === 'skeletal' && skeletalMode === 'hidden';
        const visible = isolatedId
          ? isolatedId === comp.structureId
          : !isSkeletalHidden &&
            !hiddenIds.has(comp.structureId) &&
            !hiddenSystems.has(comp.systemId);
        const isSel = selectedStructureId === comp.structureId;

        return (
          <AnatomicalStructureGroup
            key={comp.structureId}
            spec={comp}
            textures={textures}
            visible={visible}
            selected={isSel}
            selectedSubPartId={isSel ? selectedSubPartId : null}
            hovered={hoveredStructureId === comp.structureId}
            dimmed={contextDimMode && hasActiveSelection && !isSel && !isolatedId}
            skeletalMode={skeletalMode}
            explodeFactor={explodeFactor}
            clipPlane={clipPlane}
            isSoftwareGl={isSoftwareGl}
            onSelect={(subPart) => onSelectMesh(comp.meshName, comp.structureId, subPart)}
            onDoubleClickFocus={() => onFocusStructure?.(comp.structureId)}
            onHoverChange={onHoverStructure}
          />
        );
      })}
    </group>
  );
};

interface IndexedGlbMesh {
  mesh: THREE.Mesh;
  meshName: string;
  basePos: THREE.Vector3;
  explodeDir: [number, number, number];
  origEmissive: THREE.Color;
  origEmissiveIntensity: number;
  origOpacity: number;
  origTransparent: boolean;
}

const ImportedGltfModel: React.FC<{
  payload: ImportedGlbPayload;
  activePackage: AnatomicalAssetPackage;
  structureCatalog: AnatomicalStructureRecord[];
  manualBindings: Record<string, string>;
  selectedStructureId: string | null;
  selectedRawMeshName: string | null;
  hiddenIds: Set<string>;
  hiddenSystems: Set<AnatomySystemId>;
  isolatedId: string | null;
  skeletalMode: SkeletalLayerMode;
  contextDimMode: boolean;
  explodeFactor: number;
  clipPlane: THREE.Plane | null;
  isSoftwareGl: boolean;
  onSelectMesh: (
    meshName: string | null,
    structureId: string | null,
    subPart?: SubPartHitInfo | null
  ) => void;
  onHoverChange?: (hoverInfo: {
    structureId: string | null;
    rawMeshName?: string | null;
    subPartLabel?: string | null;
  }) => void;
  onGlbParsed: (meshes: ImportedGlbMeshInfo[]) => void;
  onGlbError: (message: string) => void;
}> = ({
  payload,
  activePackage,
  structureCatalog,
  manualBindings,
  selectedStructureId,
  selectedRawMeshName,
  hiddenIds,
  hiddenSystems,
  isolatedId,
  skeletalMode,
  contextDimMode,
  explodeFactor,
  clipPlane,
  isSoftwareGl,
  onSelectMesh,
  onHoverChange,
  onGlbParsed,
  onGlbError,
}) => {
  const { invalidate } = useThree();
  const [sceneRoot, setSceneRoot] = useState<THREE.Group | null>(null);
  const indexedMeshesRef = useRef<IndexedGlbMesh[]>([]);
  const pointerDownPos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    let cancelled = false;
    const loader = new GLTFLoader();
    const copyBuffer = payload.buffer.slice(0);

    loader.parse(
      copyBuffer,
      '',
      (gltf) => {
        if (cancelled) return;
        const root = gltf.scene;
        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = 1.85 / maxDim;
        root.scale.setScalar(scale);
        root.position.sub(center.multiplyScalar(scale));
        root.position.y += 0.72;
        root.updateMatrixWorld(true);

        const modelCentroid = new THREE.Vector3(0, 0.72, 0);
        const meshes: IndexedGlbMesh[] = [];
        const inventory: ImportedGlbMeshInfo[] = [];

        let unnamedIdx = 1;
        root.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mesh = obj as THREE.Mesh;
            const resolvedName = mesh.name?.trim() || `mesh_node_${unnamedIdx++}`;
            mesh.name = resolvedName;

            if (Array.isArray(mesh.material)) {
              mesh.material = mesh.material.map((m) => m.clone());
            } else if (mesh.material) {
              mesh.material = mesh.material.clone();
            }

            const firstMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
            let origEmissive = new THREE.Color(0x000000);
            let origIntensity = 0;
            const origOpacity = firstMat?.opacity ?? 1;
            const origTransparent = firstMat?.transparent ?? false;
            if (firstMat && 'emissive' in firstMat) {
              const std = firstMat as THREE.MeshStandardMaterial;
              origEmissive = std.emissive.clone();
              origIntensity = std.emissiveIntensity ?? 0;
            }
            if (firstMat) {
              firstMat.side = THREE.DoubleSide;
            }

            const worldPos = new THREE.Vector3();
            mesh.getWorldPosition(worldPos);
            const dir = worldPos.clone().sub(modelCentroid);
            if (dir.lengthSq() < 1e-5) {
              dir.set(0, 1, 0);
            } else {
              dir.normalize();
            }

            const triCount = mesh.geometry.index
              ? Math.round(mesh.geometry.index.count / 3)
              : Math.round((mesh.geometry.attributes.position?.count ?? 0) / 3);

            const resolvedRecord = resolveStructureForMesh(
              resolvedName,
              activePackage,
              structureCatalog,
              manualBindings
            );

            meshes.push({
              mesh,
              meshName: resolvedName,
              basePos: mesh.position.clone(),
              explodeDir: [dir.x, dir.y, dir.z],
              origEmissive,
              origEmissiveIntensity: origIntensity,
              origOpacity,
              origTransparent,
            });

            inventory.push({
              meshName: resolvedName,
              mappedStructureId: resolvedRecord?.id ?? null,
              triangleCount: triCount,
            });
          }
        });

        indexedMeshesRef.current = meshes;
        setSceneRoot(root);
        onGlbParsed(inventory);
        invalidate();
      },
      (err) => {
        if (cancelled) return;
        const msg =
          err instanceof Error && /draco/i.test(err.message)
            ? 'This GLB uses external Draco mesh compression. Export an uncompressed .glb or embedded .gltf from Blender for offline laboratory inspection.'
            : 'Unable to parse this .glb / .gltf asset. Please verify that the file is a valid glTF 2.0 binary (.glb) or self-contained (.gltf).';
        onGlbError(msg);
      }
    );

    return () => {
      cancelled = true;
    };
  }, [payload]);

  useEffect(() => {
    return () => {
      if (!sceneRoot) return;
      sceneRoot.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const mat of mats) {
            if (!mat) continue;
            for (const value of Object.values(mat)) {
              if (value && typeof value === 'object' && 'isTexture' in value) {
                (value as THREE.Texture).dispose();
              }
            }
            mat.dispose();
          }
        }
      });
    };
  }, [sceneRoot]);

  useEffect(() => {
    if (!sceneRoot) return;
    const hasSelection = Boolean(selectedRawMeshName || selectedStructureId);
    for (const item of indexedMeshesRef.current) {
      const resolved = resolveStructureForMesh(
        item.meshName,
        activePackage,
        structureCatalog,
        manualBindings
      );
      const itemKey = resolved?.id ?? item.meshName;
      const isIsolatedMatch = isolatedId ? itemKey === isolatedId || item.meshName === isolatedId : true;
      const isHiddenExplicitly = hiddenIds.has(itemKey) || hiddenIds.has(item.meshName);
      const isSystemHidden = resolved ? hiddenSystems.has(resolved.systemId) : false;
      const isSkeletalHidden = resolved?.systemId === 'skeletal' && skeletalMode === 'hidden';
      item.mesh.visible = isolatedId
        ? isIsolatedMatch
        : !isHiddenExplicitly && !isSystemHidden && !isSkeletalHidden;

      const isSelected = Boolean(
        (selectedRawMeshName && item.meshName === selectedRawMeshName) ||
          (selectedStructureId && resolved?.id === selectedStructureId)
      );
      const isXrayBone = resolved?.systemId === 'skeletal' && skeletalMode === 'xray';
      const isDimmed = contextDimMode && hasSelection && !isSelected && !isolatedId;

      const mats = Array.isArray(item.mesh.material) ? item.mesh.material : [item.mesh.material];
      for (const m of mats) {
        if (!m) continue;
        m.clippingPlanes = clipPlane ? [clipPlane] : [];
        m.clipShadows = true;
        m.side = THREE.DoubleSide;
        if (isDimmed || isXrayBone) {
          m.transparent = true;
          m.opacity = isXrayBone ? 0.24 : 0.16;
          m.depthWrite = false;
        } else {
          m.transparent = item.origTransparent;
          m.opacity = item.origOpacity;
          m.depthWrite = !item.origTransparent;
        }
        if ('emissive' in m) {
          const std = m as THREE.MeshStandardMaterial;
          if (isSelected) {
            std.emissive.setHex(0x0f9b91);
            std.emissiveIntensity = 0.6;
          } else {
            std.emissive.copy(item.origEmissive);
            std.emissiveIntensity = item.origEmissiveIntensity;
          }
        }
        m.needsUpdate = true;
      }
    }
    invalidate();
  }, [
    sceneRoot,
    activePackage,
    structureCatalog,
    manualBindings,
    selectedStructureId,
    selectedRawMeshName,
    hiddenIds,
    hiddenSystems,
    isolatedId,
    skeletalMode,
    contextDimMode,
    clipPlane,
    invalidate,
  ]);

  useEffect(() => {
    invalidate();
  }, [explodeFactor, invalidate]);

  useFrame((_, delta) => {
    if (!sceneRoot) return;
    const step = isSoftwareGl ? 18 : 10;
    const dt = Math.min(delta, 0.08);
    let moving = false;

    for (const item of indexedMeshesRef.current) {
      const offset = computeExplodedOffset(
        [item.basePos.x, item.basePos.y, item.basePos.z],
        [0, 0, 0],
        explodeFactor,
        item.explodeDir
      );
      const gx = item.basePos.x + offset[0];
      const gy = item.basePos.y + offset[1];
      const gz = item.basePos.z + offset[2];

      item.mesh.position.x = THREE.MathUtils.damp(item.mesh.position.x, gx, step, dt);
      item.mesh.position.y = THREE.MathUtils.damp(item.mesh.position.y, gy, step, dt);
      item.mesh.position.z = THREE.MathUtils.damp(item.mesh.position.z, gz, step, dt);

      if (
        Math.abs(item.mesh.position.x - gx) > 0.002 ||
        Math.abs(item.mesh.position.y - gy) > 0.002 ||
        Math.abs(item.mesh.position.z - gz) > 0.002
      ) {
        moving = true;
      }
    }
    if (moving) invalidate();
  });

  if (!sceneRoot) return null;

  return (
    <primitive
      object={sceneRoot}
      onPointerDown={(e: ThreeEvent<PointerEvent>) => {
        pointerDownPos.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        const dist = Math.hypot(
          e.clientX - pointerDownPos.current.x,
          e.clientY - pointerDownPos.current.y
        );
        if (dist > 8) return;
        const hitName = e.object?.name || null;
        if (!hitName) return;
        const resolved = resolveStructureForMesh(
          hitName,
          activePackage,
          structureCatalog,
          manualBindings
        );
        onSelectMesh(hitName, resolved?.id ?? null);
      }}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        const hitName = e.object?.name || null;
        if (hitName) {
          const resolved = resolveStructureForMesh(
            hitName,
            activePackage,
            structureCatalog,
            manualBindings
          );
          onHoverChange?.({ structureId: resolved?.id ?? null, rawMeshName: hitName });
        }
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
        onHoverChange?.({ structureId: null, rawMeshName: null });
      }}
    />
  );
};

const PinProjector: React.FC<{
  showPins: boolean;
  importedGlb: ImportedGlbPayload | null;
  selectedStructureId: string | null;
  structureCatalog: AnatomicalStructureRecord[];
  explodeFactor: number;
  hiddenIds: Set<string>;
  hiddenSystems: Set<AnatomySystemId>;
  isolatedId: string | null;
  skeletalMode: SkeletalLayerMode;
  tickVersion: number;
  onProjectedPinsChange?: (pins: ProjectedPin[]) => void;
}> = ({
  showPins,
  importedGlb,
  selectedStructureId,
  structureCatalog,
  explodeFactor,
  hiddenIds,
  hiddenSystems,
  isolatedId,
  skeletalMode,
  tickVersion,
  onProjectedPinsChange,
}) => {
  const { camera, size } = useThree();
  const lastSigRef = useRef('');

  useEffect(() => {
    if (!onProjectedPinsChange) return;
    if (!showPins || importedGlb) {
      if (lastSigRef.current !== 'empty') {
        lastSigRef.current = 'empty';
        onProjectedPinsChange([]);
      }
      return;
    }

    const keyLandmarkIds = new Set([
      selectedStructureId ?? 'heart',
      'thoracic-cage',
      'lungs',
      'heart',
      'liver',
      'stomach',
      'brain',
      'cranium',
      'kidneys',
      'pelvic-girdle',
      'diaphragm',
      'intestines',
    ]);

    const pins: ProjectedPin[] = [];
    for (const comp of CALIBRATION_COMPARTMENTS) {
      if (!keyLandmarkIds.has(comp.structureId)) continue;
      const isSkeletalHidden = comp.systemId === 'skeletal' && skeletalMode === 'hidden';
      const vis = isolatedId
        ? isolatedId === comp.structureId
        : !isSkeletalHidden &&
          !hiddenIds.has(comp.structureId) &&
          !hiddenSystems.has(comp.systemId);
      if (!vis) continue;

      const offset = computeExplodedOffset(
        comp.position,
        [0, 0.82, 0],
        explodeFactor,
        comp.explodeDirection
      );
      const pinZOffset = comp.structureId === 'heart' ? 0.055 : comp.structureId === 'lungs' ? 0.06 : 0.04;
      _projVec.set(
        comp.position[0] + offset[0],
        comp.position[1] + offset[1],
        comp.position[2] + offset[2] + pinZOffset
      );
      _projVec.project(camera);
      if (_projVec.z > 1) continue;

      const anchorX = Math.round(((_projVec.x + 1) / 2) * size.width);
      const anchorY = Math.round(((-_projVec.y + 1) / 2) * size.height);
      if (anchorX < 10 || anchorX > size.width - 10 || anchorY < 10 || anchorY > size.height - 10) {
        continue;
      }
      const record = structureCatalog.find((s) => s.id === comp.structureId);
      pins.push({
        structureId: comp.structureId,
        label: record?.commonName ?? comp.label,
        anchorX,
        anchorY,
        viewportWidth: size.width,
        viewportHeight: size.height,
        side: anchorX >= size.width / 2 ? 'right' : 'left',
      });
    }

    if (selectedStructureId === 'skeletal-musculature' && !isolatedId && !hiddenIds.has('skeletal-musculature')) {
      _projVec.set(0.14, 1.2, 0.12);
      _projVec.project(camera);
      if (_projVec.z <= 1) {
        const anchorX = Math.round(((_projVec.x + 1) / 2) * size.width);
        const anchorY = Math.round(((-_projVec.y + 1) / 2) * size.height);
        if (anchorX >= 10 && anchorX <= size.width - 10 && anchorY >= 10 && anchorY <= size.height - 10) {
          const musc = structureCatalog.find((s) => s.id === 'skeletal-musculature');
          pins.push({
            structureId: 'skeletal-musculature',
            label: musc?.commonName ?? 'Skeletal Musculature',
            anchorX,
            anchorY,
            viewportWidth: size.width,
            viewportHeight: size.height,
            side: anchorX >= size.width / 2 ? 'right' : 'left',
          });
        }
      }
    }

    const sig = pins
      .map((p) => `${p.structureId}:${p.anchorX},${p.anchorY},${p.viewportWidth}x${p.viewportHeight}`)
      .join('|');
    if (sig !== lastSigRef.current) {
      lastSigRef.current = sig;
      onProjectedPinsChange(pins);
    }
  }, [
    showPins,
    importedGlb,
    selectedStructureId,
    structureCatalog,
    explodeFactor,
    hiddenIds,
    hiddenSystems,
    isolatedId,
    skeletalMode,
    tickVersion,
    camera,
    size.width,
    size.height,
    onProjectedPinsChange,
  ]);

  return null;
};

export const AnatomySceneR3F: React.FC<AnatomySceneR3FProps> = (props) => {
  const isSoftwareGl = useMemo(() => detectSoftwareGl(), []);
  const [webglLost, setWebglLost] = useState(false);
  const [projTick, setProjTick] = useState(0);
  const [hoveredStructureId, setHoveredStructureId] = useState<string | null>(null);

  const clipPlane = useMemo(() => {
    const params = computeSectionClipPlaneParams(
      props.sectionPlane,
      props.planeOffset,
      Boolean(props.invertSection)
    );
    if (!params) return null;
    return new THREE.Plane(
      new THREE.Vector3(params.normal[0], params.normal[1], params.normal[2]),
      params.constant
    );
  }, [props.sectionPlane, props.planeOffset, props.invertSection]);

  const handleHoverStructure = (structureId: string | null, subPartLabel?: string | null) => {
    setHoveredStructureId((prev) => (prev === structureId ? prev : structureId));
    props.onHoverChange?.({ structureId, subPartLabel: subPartLabel ?? null });
  };

  if (webglLost) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#080B0E] text-white p-6 text-center">
        <div className="max-w-md space-y-2">
          <p className="text-base font-semibold">WebGL 3D rendering context was interrupted.</p>
          <p className="text-xs text-[#94A3B8]">
            Hardware graphics reset or WebGL is unavailable. Reload or inspect the anatomical dossiers on the right.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="anatomy-webgl-canvas"
      className="w-full h-full bg-[#080B0E] touch-none select-none"
      style={{
        background:
          'radial-gradient(circle at 50% 44%, rgba(28, 52, 60, 0.38) 0%, rgba(10, 14, 18, 0.94) 55%, #07090C 100%)',
      }}
    >
      <Canvas
        frameloop="demand"
        dpr={isSoftwareGl ? 1 : [1, 2]}
        shadows={!isSoftwareGl}
        camera={{ position: [0.34, 1.05, 2.28], fov: 40, near: 0.04, far: 50 }}
        gl={{
          antialias: !isSoftwareGl,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
          localClippingEnabled: true,
        }}
        onPointerMissed={() => props.onSelectMesh(null, null, null)}
        onCreated={({ gl }) => {
          const canvasEl = gl.domElement;
          canvasEl.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setWebglLost(true);
          });
          canvasEl.addEventListener('webglcontextrestored', () => {
            setWebglLost(false);
          });
        }}
      >
        <color attach="background" args={['#080B0E']} />
        <fogExp2 attach="fog" args={['#080B0E', 0.04]} />

        {/* Clinical Wet-Tissue Studio IBL Reflections */}
        <Environment resolution={128}>
          <Lightformer
            form="rect"
            intensity={2.6}
            color="#fff4e4"
            position={[2.5, 3.2, 3.0]}
            scale={[5, 3.5, 1]}
            target={[0, 1.0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.7}
            color="#cceef4"
            position={[-2.8, 2.0, -1.8]}
            scale={[4, 4, 1]}
            target={[0, 1.0, 0]}
          />
          <Lightformer
            form="ring"
            intensity={0.95}
            color="#d62828ff"
            position={[0, 4.5, -1]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[4, 4, 1]}
          />
        </Environment>

        {/* Sculpted Warm Key + Cool Rim Studio Lighting */}
        <hemisphereLight args={['#dff3f7', '#0e1720', 0.72]} />
        <directionalLight
          position={[2.1, 2.9, 2.8]}
          intensity={1.7}
          color="#fff1de"
          castShadow={!isSoftwareGl}
          shadow-bias={-0.0004}
        />
        <directionalLight position={[-2.3, 1.8, 1.4]} intensity={0.75} color="#b8e3eb" />
        <directionalLight position={[0.2, 1.6, -2.8]} intensity={1.05} color="#5EEAD4" />

        <CameraRig
          cameraCommand={props.cameraCommand}
          zoomStepCommand={props.zoomStepCommand}
          orbitStepCommand={props.orbitStepCommand}
          autoRotate={Boolean(props.autoRotate)}
          isSoftwareGl={isSoftwareGl}
          onCameraSettledOrMoved={(zoomPct) => {
            setProjTick((t) => t + 1);
            props.onZoomPercentChange?.(zoomPct);
          }}
        />

        {props.importedGlb ? (
          <ImportedGltfModel
            payload={props.importedGlb}
            activePackage={props.activePackage}
            structureCatalog={props.structureCatalog}
            manualBindings={props.manualBindings}
            selectedStructureId={props.selectedStructureId}
            selectedRawMeshName={props.selectedRawMeshName}
            hiddenIds={props.hiddenIds}
            hiddenSystems={props.hiddenSystems}
            isolatedId={props.isolatedId}
            skeletalMode={props.skeletalMode ?? 'solid'}
            contextDimMode={Boolean(props.contextDimMode)}
            explodeFactor={props.explodeFactor}
            clipPlane={clipPlane}
            isSoftwareGl={isSoftwareGl}
            onSelectMesh={props.onSelectMesh}
            onHoverChange={props.onHoverChange}
            onGlbParsed={props.onGlbParsed}
            onGlbError={props.onGlbError}
          />
        ) : (
          <AnatomicalReferenceModel
            selectedStructureId={props.selectedStructureId}
            selectedSubPartId={props.selectedSubPartId}
            hoveredStructureId={hoveredStructureId}
            hiddenIds={props.hiddenIds}
            hiddenSystems={props.hiddenSystems}
            isolatedId={props.isolatedId}
            explodeFactor={props.explodeFactor}
            muscleMode={props.muscleMode ?? 'cutaway'}
            skeletalMode={props.skeletalMode ?? 'solid'}
            contextDimMode={Boolean(props.contextDimMode)}
            clipPlane={clipPlane}
            isSoftwareGl={isSoftwareGl}
            onSelectMesh={props.onSelectMesh}
            onFocusStructure={props.onFocusStructure}
            onHoverStructure={handleHoverStructure}
          />
        )}

        <SectionPlaneVisualizer
          sectionPlane={props.sectionPlane}
          planeOffset={props.planeOffset}
          invertSection={props.invertSection}
        />

        <PinProjector
          showPins={props.showPins}
          importedGlb={props.importedGlb}
          selectedStructureId={props.selectedStructureId}
          structureCatalog={props.structureCatalog}
          explodeFactor={props.explodeFactor}
          hiddenIds={props.hiddenIds}
          hiddenSystems={props.hiddenSystems}
          isolatedId={props.isolatedId}
          skeletalMode={props.skeletalMode ?? 'solid'}
          tickVersion={projTick}
          onProjectedPinsChange={props.onProjectedPinsChange}
        />
      </Canvas>
    </div>
  );
};
