import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import {
  computeExplodedOffset,
  type AnatomySystemId,
  type CalibrationCompartmentSpec,
  type MuscleShellMode,
  type SkeletalLayerMode,
} from '../../utils/anatomyLogic';
import type { AnatomicalTextureSet } from './anatomicalTextures';

export type { MuscleShellMode };

export interface SubPartHitInfo {
  id: string;
  label: string;
}

function createSplineTube(
  points: Array<[number, number, number]>,
  radius: number,
  tubularSegments = 24,
  radialSegments = 12,
  closed = false
): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(p[0], p[1], p[2])),
    closed
  );
  return new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, closed);
}

function createSculptedEllipsoid(
  rx: number,
  ry: number,
  rz: number,
  segments = 28,
  deform?: (x: number, y: number, z: number) => [number, number, number],
  vertexAoShade?: (x: number, y: number, z: number) => number
): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, segments, Math.round(segments * 0.78));
  const pos = geo.attributes.position;
  const colors = vertexAoShade ? new Float32Array(pos.count * 3) : null;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i) * rx;
    let y = pos.getY(i) * ry;
    let z = pos.getZ(i) * rz;
    if (deform) {
      [x, y, z] = deform(x, y, z);
    }
    pos.setXYZ(i, x, y, z);

    if (colors && vertexAoShade) {
      const shade = THREE.MathUtils.clamp(vertexAoShade(x, y, z), 0.12, 1.0);
      colors[i * 3] = shade;
      colors[i * 3 + 1] = shade;
      colors[i * 3 + 2] = shade;
    }
  }

  if (colors) {
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sweeps an elliptical/anatomical cross-section along a CatmullRomCurve3 with
 * variable normal/binormal radii and optional longitudinal modulation (e.g. colonic haustra).
 */
function createTaperedSplineMesh(
  points: Array<[number, number, number]>,
  radii: number[],
  tubularSegments = 32,
  radialSegments = 16,
  options?: {
    aspectY?: number;
    haustraWaves?: number;
    haustraDepth?: number;
  }
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(p[0], p[1], p[2]))
  );
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const aspectY = options?.aspectY ?? 1.0;
  const haustraWaves = options?.haustraWaves ?? 0;
  const haustraDepth = options?.haustraDepth ?? 0;

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    const pt = curve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const rPos = t * (radii.length - 1);
    const rIdx = Math.min(radii.length - 2, Math.floor(rPos));
    const rFrac = rPos - rIdx;
    let radius = radii[rIdx] * (1 - rFrac) + radii[rIdx + 1] * rFrac;

    let ao = 1.0;
    if (haustraWaves > 0 && haustraDepth > 0) {
      const wave = Math.cos(t * Math.PI * 2 * haustraWaves);
      radius *= 1 + wave * haustraDepth;
      ao = 0.78 + (wave * 0.5 + 0.5) * 0.22;
    }

    for (let j = 0; j <= radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2;
      const sin = Math.sin(v) * aspectY;
      const cos = -Math.cos(v);
      const nx = cos * N.x + sin * B.x;
      const ny = cos * N.y + sin * B.y;
      const nz = cos * N.z + sin * B.z;
      positions.push(pt.x + radius * nx, pt.y + radius * ny, pt.z + radius * nz);
      uvs.push(j / radialSegments, t);
      colors.push(ao, ao, ao);
    }
  }

  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * (radialSegments + 1) + j;
      const b = (i + 1) * (radialSegments + 1) + j;
      const c = (i + 1) * (radialSegments + 1) + (j + 1);
      const d = i * (radialSegments + 1) + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates flattened, anatomically bladed osseous ribs (1-10) plus matching
 * anterior costal cartilage bars uniting ribs 1-7 to the sternum & 8-10 to the costal margin.
 */
function createRibAndCartilageGeometries(): {
  bonyRibs: THREE.BufferGeometry[];
  costalCartilages: THREE.BufferGeometry[];
} {
  const bonyRibs: THREE.BufferGeometry[] = [];
  const costalCartilages: THREE.BufferGeometry[] = [];

  for (let r = 0; r < 10; r++) {
    const t = r / 9;
    const yPost = 0.158 - r * 0.031;
    const yAnt = 0.136 - r * 0.035;
    const width = 0.092 + Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.78) * 0.068;
    const depthAnt = 0.075 + Math.sin(t * Math.PI * 0.85) * 0.028;
    const depthPost = -0.09 - Math.sin(t * Math.PI * 0.8) * 0.02;
    const sternalX = r < 7 ? 0.017 : 0.035 + (r - 6) * 0.016;
    const bladeRadius = r < 7 ? 0.0056 : 0.0046;

    for (const side of [-1, 1]) {
      const costochondralX = side * (width * 0.62);
      const costochondralY = yAnt - 0.011;
      const costochondralZ = depthAnt + 0.004;

      // Osseous bladed rib arc from thoracic spine around lateral flank to costochondral junction
      const ribPts: Array<[number, number, number]> = [
        [side * 0.019, yPost, -0.094],
        [side * (width * 0.74), yPost - 0.006, depthPost],
        [side * width, (yPost + yAnt) * 0.5 - 0.01, 0.0],
        [side * (width * 0.84), yAnt - 0.014, depthAnt * 0.78],
        [costochondralX, costochondralY, costochondralZ],
      ];
      bonyRibs.push(
        createTaperedSplineMesh(
          ribPts,
          [bladeRadius * 0.9, bladeRadius * 1.05, bladeRadius * 1.1, bladeRadius],
          20,
          10,
          { aspectY: 1.55 }
        )
      );

      // Hyaline costal cartilage bridge into lateral sternal margin / costal arch
      const sternalTargetY = r < 7 ? yAnt : yAnt + 0.028 + (r - 7) * 0.014;
      const sternalTargetZ = 0.084 - t * 0.009;
      const cartPts: Array<[number, number, number]> = [
        [costochondralX, costochondralY, costochondralZ],
        [
          side * (sternalX + (width * 0.62 - sternalX) * 0.45),
          (costochondralY + sternalTargetY) * 0.5 - 0.004,
          (costochondralZ + sternalTargetZ) * 0.5 + 0.006,
        ],
        [side * sternalX, sternalTargetY, sternalTargetZ],
      ];
      costalCartilages.push(
        createTaperedSplineMesh(cartPts, [bladeRadius * 0.92, bladeRadius * 0.85], 10, 8, {
          aspectY: 1.35,
        })
      );
    }
  }
  return { bonyRibs, costalCartilages };
}

function createPelvicWingGeometry(side: 1 | -1): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0.015 * side, -0.055);
  shape.bezierCurveTo(0.06 * side, -0.075, 0.145 * side, -0.035, 0.165 * side, 0.045);
  shape.bezierCurveTo(0.17 * side, 0.095, 0.11 * side, 0.105, 0.045 * side, 0.065);
  shape.bezierCurveTo(0.025 * side, 0.025, 0.02 * side, -0.02, 0.015 * side, -0.055);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.032,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 3,
    curveSegments: 16,
  });
  geo.translate(0, 0, -0.016);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const flare = (Math.abs(x) - 0.05) * 0.42;
    pos.setZ(i, z - Math.max(0, flare) + (y > 0 ? 0.01 : -0.01));
  }
  geo.computeVertexNormals();
  return geo;
}

interface StructureGroupProps {
  spec: CalibrationCompartmentSpec;
  textures: AnatomicalTextureSet;
  visible: boolean;
  selected: boolean;
  selectedSubPartId?: string | null;
  hovered: boolean;
  dimmed?: boolean;
  skeletalMode?: SkeletalLayerMode;
  explodeFactor: number;
  clipPlane: THREE.Plane | null;
  isSoftwareGl: boolean;
  onSelect: (subPart?: SubPartHitInfo | null) => void;
  onDoubleClickFocus?: () => void;
  onHoverChange?: (structureId: string | null, subPartLabel?: string | null) => void;
}

export const AnatomicalStructureGroup: React.FC<StructureGroupProps> = ({
  spec,
  textures,
  visible,
  selected,
  selectedSubPartId,
  hovered,
  dimmed = false,
  skeletalMode = 'solid',
  explodeFactor,
  clipPlane,
  isSoftwareGl,
  onSelect,
  onDoubleClickFocus,
  onHoverChange,
}) => {
  const groupRef = useRef<THREE.Group | null>(null);
  const pointerDownPos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const { invalidate } = useThree();

  const targetPosition = useMemo(() => {
    const offset = computeExplodedOffset(
      spec.position,
      [0, 0.82, 0],
      explodeFactor,
      spec.explodeDirection
    );
    return [
      spec.position[0] + offset[0],
      spec.position[1] + offset[1],
      spec.position[2] + offset[2],
    ] as [number, number, number];
  }, [spec.position, spec.explodeDirection, explodeFactor]);

  useEffect(() => {
    invalidate();
  }, [targetPosition, visible, selected, selectedSubPartId, hovered, dimmed, skeletalMode, clipPlane, invalidate]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const step = isSoftwareGl ? 18 : 10;
    const dt = Math.min(delta, 0.08);
    const cur = groupRef.current.position;
    cur.x = THREE.MathUtils.damp(cur.x, targetPosition[0], step, dt);
    cur.y = THREE.MathUtils.damp(cur.y, targetPosition[1], step, dt);
    cur.z = THREE.MathUtils.damp(cur.z, targetPosition[2], step, dt);

    if (
      Math.abs(cur.x - targetPosition[0]) > 0.002 ||
      Math.abs(cur.y - targetPosition[1]) > 0.002 ||
      Math.abs(cur.z - targetPosition[2]) > 0.002
    ) {
      invalidate();
    }
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    pointerDownPos.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (
    e: ThreeEvent<PointerEvent>,
    subPart?: SubPartHitInfo | null
  ) => {
    e.stopPropagation();
    const dist = Math.hypot(
      e.clientX - pointerDownPos.current.x,
      e.clientY - pointerDownPos.current.y
    );
    if (dist <= 8) {
      onSelect(subPart ?? null);
    }
  };

  const planes = useMemo(() => (clipPlane ? [clipPlane] : []), [clipPlane]);

  const built = useMemo(() => {
    const meshes: Array<{
      geo: THREE.BufferGeometry;
      mat: THREE.MeshPhysicalMaterial;
      pos?: [number, number, number];
      rot?: [number, number, number];
      scale?: [number, number, number];
      subPartId?: string;
      subPartLabel?: string;
      baseTransparent?: boolean;
      baseOpacity?: number;
      renderOrder?: number;
    }> = [];

    const makeBoneMat = (tint = '#EAE1D0', roughness = 0.44, vertexColors = false) =>
      new THREE.MeshPhysicalMaterial({
        color: tint,
        map: textures.boneAlbedo,
        normalMap: textures.boneNormal,
        normalScale: new THREE.Vector2(0.75, 0.75),
        roughnessMap: textures.boneRoughness,
        roughness,
        metalness: 0.03,
        clearcoat: 0.14,
        clearcoatRoughness: 0.55,
        vertexColors,
        side: THREE.DoubleSide,
      });

    const makeOrganMat = (
      color: string,
      map: THREE.Texture | null,
      normalMap: THREE.Texture | null,
      roughnessMap: THREE.Texture | null,
      roughness = 0.36,
      clearcoat = 0.72,
      normalStrength = 0.9,
      vertexColors = false
    ) =>
      new THREE.MeshPhysicalMaterial({
        color,
        map,
        normalMap,
        normalScale: new THREE.Vector2(normalStrength, normalStrength),
        roughnessMap,
        roughness,
        metalness: 0.02,
        clearcoat,
        clearcoatRoughness: 0.22,
        sheen: 0.28,
        sheenColor: new THREE.Color('#FFDCD4'),
        vertexColors,
        side: THREE.DoubleSide,
      });

    switch (spec.structureId) {
      case 'cranium': {
        const bone = makeBoneMat('#EFE7D7', 0.44, true);
        const cartilage = makeBoneMat('#D5CBB8', 0.48, false);
        const enamelMat = new THREE.MeshPhysicalMaterial({
          color: '#FAF5EB',
          roughness: 0.18,
          clearcoat: 0.85,
          clearcoatRoughness: 0.14,
          side: THREE.DoubleSide,
        });
        const socketShadowMat = new THREE.MeshPhysicalMaterial({
          color: '#201815',
          roughness: 0.88,
          side: THREE.DoubleSide,
        });

        // Sculpted Neurocranium with coronal suture crease, brow ridge, and recessed orbital/nasal contours
        const vault = createSculptedEllipsoid(
          0.088,
          0.098,
          0.106,
          36,
          (x, y, z) => {
            const occip = z < 0 ? z * 1.1 : z * 0.94;
            let mz = y > -0.015 && y < 0.018 && z > 0.065 ? z + 0.01 : occip;
            const jawTaper = y < -0.03 ? 1 - (-0.03 - y) * 2.1 : 1;
            // Subtle coronal suture groove
            if (Math.abs(z - 0.018) < 0.006 && y > 0.025) {
              mz -= 0.0025;
            }
            // Paired bilateral orbital indentations
            if (z > 0.055 && y > -0.042 && y < -0.002 && Math.abs(Math.abs(x) - 0.032) < 0.021) {
              mz -= 0.018;
            }
            return [x * Math.max(0.72, jawTaper), y, mz];
          },
          (x, y, z) => {
            // Subtle AO darkening inside recessed orbits and suture line
            if (z > 0.05 && y > -0.044 && y < 0.0 && Math.abs(Math.abs(x) - 0.032) < 0.021) {
              return 0.62;
            }
            if (Math.abs(z - 0.018) < 0.007 && y > 0.025) {
              return 0.84;
            }
            return 1.0;
          }
        );
        meshes.push({
          geo: vault,
          mat: bone,
          pos: [0, 0.025, -0.008],
          subPartId: 'neurocranium',
          subPartLabel: 'Calvaria & Neurocranium',
        });

        // Facial maxilla with piriform nasal indentation
        const maxilla = createSculptedEllipsoid(
          0.056,
          0.048,
          0.044,
          24,
          (x, y, z) => {
            let nz = z;
            if (z > 0.024 && Math.abs(x) < 0.014 && y < 0.015 && y > -0.018) {
              nz -= 0.014;
            }
            return [x, y, nz];
          },
          (x, y, z) =>
            z > 0.022 && Math.abs(x) < 0.014 && y < 0.015 && y > -0.018 ? 0.56 : 1.0
        );
        meshes.push({
          geo: maxilla,
          mat: bone,
          pos: [0, -0.034, 0.058],
          subPartId: 'facial-maxilla',
          subPartLabel: 'Maxilla & Orbital Rims',
        });

        // Dark recessed orbital sockets + nasal cavity shadow
        for (const s of [-1, 1]) {
          meshes.push({
            geo: createSculptedEllipsoid(0.016, 0.014, 0.01, 14),
            mat: socketShadowMat,
            pos: [s * 0.031, -0.003, 0.072],
            subPartId: 'facial-maxilla',
            subPartLabel: 'Maxilla & Orbital Rims',
          });
        }
        meshes.push({
          geo: createSculptedEllipsoid(0.011, 0.015, 0.008, 12),
          mat: socketShadowMat,
          pos: [0, -0.031, 0.09],
          subPartId: 'facial-maxilla',
          subPartLabel: 'Maxilla & Orbital Rims',
        });

        // Upper & lower dental arcade (sculpted teeth row)
        const upperTeeth = createSplineTube(
          [
            [-0.026, -0.064, 0.068],
            [-0.018, -0.065, 0.088],
            [0, -0.065, 0.095],
            [0.018, -0.065, 0.088],
            [0.026, -0.064, 0.068],
          ],
          0.0052,
          16,
          8
        );
        const lowerTeeth = createSplineTube(
          [
            [-0.024, -0.075, 0.066],
            [-0.016, -0.076, 0.085],
            [0, -0.076, 0.092],
            [0.016, -0.076, 0.085],
            [0.024, -0.075, 0.066],
          ],
          0.0048,
          16,
          8
        );
        meshes.push({
          geo: upperTeeth,
          mat: enamelMat,
          subPartId: 'facial-maxilla',
          subPartLabel: 'Maxilla & Orbital Rims',
        });
        meshes.push({
          geo: lowerTeeth,
          mat: enamelMat,
          subPartId: 'mandible',
          subPartLabel: 'Mandible & Dental Arcade',
        });

        // Sculpted Mandible horseshoe with ascending rami
        const jaw = createTaperedSplineMesh(
          [
            [-0.063, -0.02, 0.016],
            [-0.058, -0.075, 0.042],
            [0, -0.096, 0.086],
            [0.058, -0.075, 0.042],
            [0.063, -0.02, 0.016],
          ],
          [0.013, 0.015, 0.014, 0.015, 0.013],
          26,
          12,
          { aspectY: 1.2 }
        );
        meshes.push({
          geo: jaw,
          mat: bone,
          subPartId: 'mandible',
          subPartLabel: 'Mandible & Dental Arcade',
        });

        // Paired zygomatic arches
        for (const s of [-1, 1]) {
          const zyg = createSplineTube(
            [
              [s * 0.046, -0.02, 0.076],
              [s * 0.078, -0.018, 0.04],
              [s * 0.074, -0.014, -0.01],
            ],
            0.0082,
            14,
            8
          );
          meshes.push({
            geo: zyg,
            mat: cartilage,
            subPartId: 'zygomatic-arch',
            subPartLabel: 'Zygomatic Arches',
          });
        }
        break;
      }

      case 'brain': {
        const cortexMat = makeOrganMat(
          '#F3D5CC',
          textures.brainAlbedo,
          textures.brainNormal,
          textures.brainRoughness,
          0.42,
          0.74,
          1.25,
          true
        );
        const cerebellumMat = makeOrganMat(
          '#D8A29A',
          textures.visceraAlbedo,
          textures.visceraNormal,
          textures.visceraRoughness,
          0.46,
          0.52,
          1.0
        );
        const whiteMatterMat = makeOrganMat('#F4ECE6', null, null, null, 0.34, 0.58, 0);
        const ventricleMat = makeOrganMat('#54B3C8', null, null, null, 0.18, 0.85, 0);
        const thalamusMat = makeOrganMat('#CA8C88', null, null, null, 0.4, 0.5, 0);

        for (const s of [-1, 1]) {
          const hemi = createSculptedEllipsoid(
            0.036,
            0.052,
            0.076,
            30,
            (x, y, z) => {
              const flatMedial = s * x < 0 ? x * 0.24 : x;
              const tempLobe = y < -0.01 && Math.abs(z) < 0.03 ? y - 0.008 : y;
              const sylvian = Math.abs(y + 0.006 - z * 0.25) < 0.009 && z > -0.015 && s * x > 0.018;
              return [sylvian ? flatMedial * 0.91 : flatMedial, tempLobe, z];
            },
            (x, y, z) => {
              const sylvian = Math.abs(y + 0.006 - z * 0.25) < 0.01 && z > -0.015 && s * x > 0.018;
              return sylvian ? 0.68 : 1.0;
            }
          );
          meshes.push({
            geo: hemi,
            mat: cortexMat,
            pos: [s * 0.034, 0.015, 0],
            subPartId: 'cerebral-cortex',
            subPartLabel: 'Cerebral Hemispheres',
          });
          // Cerebellar hemisphere with folia ridges
          const cereb = createSculptedEllipsoid(0.03, 0.022, 0.028, 18);
          meshes.push({
            geo: cereb,
            mat: cerebellumMat,
            pos: [s * 0.026, -0.042, -0.042],
            subPartId: 'cerebellum',
            subPartLabel: 'Cerebellum',
          });
        }

        // Internal C-shaped Corpus Callosum + Lateral Ventricles + Thalamus (revealed on section/X-ray)
        const callosum = createTaperedSplineMesh(
          [
            [0, 0.005, 0.032],
            [0, 0.026, 0.018],
            [0, 0.031, -0.006],
            [0, 0.022, -0.028],
          ],
          [0.0075, 0.0085, 0.008, 0.0095],
          18,
          10,
          { aspectY: 0.7 }
        );
        meshes.push({
          geo: callosum,
          mat: whiteMatterMat,
          subPartId: 'corpus-callosum',
          subPartLabel: 'Corpus Callosum & Ventricles',
        });
        for (const s of [-1, 1]) {
          meshes.push({
            geo: createSculptedEllipsoid(0.008, 0.009, 0.026, 12),
            mat: ventricleMat,
            pos: [s * 0.01, 0.014, 0.0],
            subPartId: 'corpus-callosum',
            subPartLabel: 'Corpus Callosum & Ventricles',
          });
        }
        meshes.push({
          geo: createSculptedEllipsoid(0.015, 0.011, 0.016, 12),
          mat: thalamusMat,
          pos: [0, 0.002, -0.005],
          subPartId: 'corpus-callosum',
          subPartLabel: 'Corpus Callosum & Ventricles',
        });

        // Pons bulge + medulla brainstem
        meshes.push({
          geo: createSculptedEllipsoid(0.017, 0.016, 0.018, 14),
          mat: cerebellumMat,
          pos: [0, -0.038, -0.012],
          subPartId: 'brainstem',
          subPartLabel: 'Pons & Medulla Brainstem',
        });
        const stem = createSplineTube(
          [
            [0, -0.01, -0.012],
            [0, -0.048, -0.018],
            [0, -0.088, -0.028],
          ],
          0.013,
          12,
          10
        );
        meshes.push({
          geo: stem,
          mat: cerebellumMat,
          subPartId: 'brainstem',
          subPartLabel: 'Pons & Medulla Brainstem',
        });
        break;
      }

      case 'vertebral-column': {
        const bone = makeBoneMat('#E6DCCB', 0.45);
        const discMat = makeOrganMat('#8FB3C9', null, null, null, 0.36, 0.45, 0);
        const neuralMat = makeOrganMat('#F3DA8D', null, null, null, 0.38, 0.48, 0);
        const cordPts: Array<[number, number, number]> = [];

        for (let i = 0; i < 22; i++) {
          const t = i / 21;
          const y = 0.41 - t * 0.78;
          const zCurve =
            Math.sin(t * Math.PI * 2.1) * 0.022 + (t > 0.75 ? (t - 0.75) * 0.06 : 0);
          const rad = 0.015 + t * 0.013;
          if (i <= 16) {
            cordPts.push([0, y, zCurve - rad - 0.002]);
          }
          const body = new THREE.CylinderGeometry(rad, rad * 1.04, 0.022, 14);
          meshes.push({
            geo: body,
            mat: bone,
            pos: [0, y, zCurve],
            subPartId: 'vertebral-bodies',
            subPartLabel: 'Vertebral Bodies & Arches',
          });
          const spinous = new THREE.BoxGeometry(0.008, 0.014, 0.026);
          meshes.push({
            geo: spinous,
            mat: bone,
            pos: [0, y - 0.004, zCurve - rad - 0.008],
            rot: [0.32, 0, 0],
            subPartId: 'vertebral-bodies',
            subPartLabel: 'Vertebral Bodies & Arches',
          });
          for (const s of [-1, 1]) {
            meshes.push({
              geo: new THREE.BoxGeometry(0.022, 0.009, 0.009),
              mat: bone,
              pos: [s * (rad + 0.009), y, zCurve - 0.006],
              subPartId: 'vertebral-bodies',
              subPartLabel: 'Vertebral Bodies & Arches',
            });
          }
          if (i < 21) {
            const disc = new THREE.CylinderGeometry(rad * 0.96, rad * 0.96, 0.008, 12);
            meshes.push({
              geo: disc,
              mat: discMat,
              pos: [0, y - 0.016, zCurve],
              subPartId: 'intervertebral-discs',
              subPartLabel: 'Intervertebral Discs',
            });
          }
        }
        // Spinal Cord threading through posterior vertebral canal down to L1–L2 conus medullaris
        if (cordPts.length >= 4) {
          meshes.push({
            geo: createSplineTube(cordPts, 0.0055, 24, 8),
            mat: neuralMat,
            subPartId: 'spinal-cord-canal',
            subPartLabel: 'Spinal Cord & Canal Core',
          });
        }
        const sacrum = createSculptedEllipsoid(0.045, 0.058, 0.022, 16, (x, y, z) => [
          x * (0.6 + (y + 0.058) * 5.2),
          y,
          z,
        ]);
        meshes.push({
          geo: sacrum,
          mat: bone,
          pos: [0, -0.43, -0.01],
          rot: [0.22, 0, 0],
          subPartId: 'sacrum',
          subPartLabel: 'Sacrum & Coccyx',
        });
        break;
      }

      case 'trachea-bronchi': {
        const airwayMat = makeOrganMat(
          '#D4B5AF',
          textures.visceraAlbedo,
          textures.visceraNormal,
          textures.visceraRoughness,
          0.42,
          0.45,
          0.7
        );
        const cartMat = makeBoneMat('#D5E0E8', 0.34);
        const tube = createSplineTube(
          [
            [0, 0.11, 0],
            [0, 0.01, 0.004],
            [0, -0.045, -0.002],
          ],
          0.015,
          16,
          14
        );
        meshes.push({
          geo: tube,
          mat: airwayMat,
          subPartId: 'tracheal-wall',
          subPartLabel: 'Tracheal Tube & Fibromuscular Wall',
        });
        for (let i = 0; i < 10; i++) {
          const ring = new THREE.TorusGeometry(0.016, 0.003, 8, 18);
          meshes.push({
            geo: ring,
            mat: cartMat,
            pos: [0, 0.095 - i * 0.014, 0.001],
            rot: [Math.PI / 2, 0, 0],
            subPartId: 'cartilage-rings',
            subPartLabel: 'Hyaline C-Rings & Carina',
          });
        }
        const rightBronchus = createSplineTube(
          [
            [0, -0.042, 0],
            [-0.042, -0.078, -0.006],
            [-0.075, -0.098, -0.012],
          ],
          0.011,
          12,
          10
        );
        const leftBronchus = createSplineTube(
          [
            [0, -0.042, 0],
            [0.048, -0.082, -0.008],
            [0.082, -0.104, -0.014],
          ],
          0.01,
          12,
          10
        );
        meshes.push({
          geo: rightBronchus,
          mat: cartMat,
          subPartId: 'main-bronchi',
          subPartLabel: 'Right & Left Main Bronchi',
        });
        meshes.push({
          geo: leftBronchus,
          mat: cartMat,
          subPartId: 'main-bronchi',
          subPartLabel: 'Right & Left Main Bronchi',
        });
        break;
      }

      case 'thoracic-cage': {
        const bone = makeBoneMat('#EFE7D6', 0.4, false);
        const costalCartilage = new THREE.MeshPhysicalMaterial({
          color: '#C7D6DF',
          map: textures.boneAlbedo,
          normalMap: textures.boneNormal,
          normalScale: new THREE.Vector2(0.35, 0.35),
          roughness: 0.24,
          metalness: 0.02,
          clearcoat: 0.85,
          clearcoatRoughness: 0.16,
          sheen: 0.4,
          sheenColor: new THREE.Color('#E0F2FE'),
          side: THREE.DoubleSide,
        });

        const manubrium = createSculptedEllipsoid(0.028, 0.032, 0.011, 18, (x, y, z) => [
          x,
          y > 0.022 && Math.abs(x) < 0.012 ? y - 0.006 : y,
          z,
        ]);
        meshes.push({
          geo: manubrium,
          mat: bone,
          pos: [0, 0.145, 0.088],
          rot: [-0.18, 0, 0],
          subPartId: 'sternum',
          subPartLabel: 'Sternum (Manubrium, Body, Xiphoid)',
        });
        const gladiolus = createSculptedEllipsoid(0.018, 0.075, 0.009, 16);
        meshes.push({
          geo: gladiolus,
          mat: bone,
          pos: [0, 0.045, 0.098],
          rot: [-0.05, 0, 0],
          subPartId: 'sternum',
          subPartLabel: 'Sternum (Manubrium, Body, Xiphoid)',
        });
        const xiphoid = createSculptedEllipsoid(0.009, 0.022, 0.0055, 12);
        meshes.push({
          geo: xiphoid,
          mat: costalCartilage,
          pos: [0, -0.038, 0.096],
          subPartId: 'sternum',
          subPartLabel: 'Sternum (Manubrium, Body, Xiphoid)',
        });

        for (const s of [-1, 1]) {
          const clav = createTaperedSplineMesh(
            [
              [s * 0.018, 0.168, 0.084],
              [s * 0.085, 0.178, 0.088],
              [s * 0.165, 0.174, 0.035],
            ],
            [0.0095, 0.0085, 0.01],
            16,
            10,
            { aspectY: 1.15 }
          );
          meshes.push({
            geo: clav,
            mat: bone,
            subPartId: 'clavicles',
            subPartLabel: 'Clavicles',
          });

          // Posterior Scapulae (triangular shoulder blades + spine ridge)
          const scapPlate = createSculptedEllipsoid(0.046, 0.068, 0.009, 16, (x, y, z) => [
            x * (y < 0 ? 0.55 + (y + 0.068) * 6.5 : 1.0),
            y,
            z,
          ]);
          meshes.push({
            geo: scapPlate,
            mat: bone,
            pos: [s * 0.115, 0.082, -0.125],
            rot: [0.06, s * -0.25, s * -0.14],
            subPartId: 'scapulae',
            subPartLabel: 'Scapulae (Posterior Shoulder Blades)',
          });
        }

        const { bonyRibs, costalCartilages } = createRibAndCartilageGeometries();
        for (const ribGeo of bonyRibs) {
          meshes.push({
            geo: ribGeo,
            mat: bone,
            subPartId: 'ribs-cartilage',
            subPartLabel: 'Ribs & Costal Cartilages',
          });
        }
        for (const cartGeo of costalCartilages) {
          meshes.push({
            geo: cartGeo,
            mat: costalCartilage,
            subPartId: 'ribs-cartilage',
            subPartLabel: 'Ribs & Costal Cartilages',
          });
        }
        break;
      }

      case 'lungs': {
        const lungMat = makeOrganMat(
          '#CA7D84',
          textures.lungAlbedo,
          textures.lungNormal,
          textures.lungRoughness,
          0.42,
          0.62,
          1.0,
          true
        );
        const internalBronchiMat = makeOrganMat('#D9DFE6', null, null, null, 0.36, 0.52, 0);

        // Right lung (3 lobes with sculpted horizontal + oblique interlobar fissures)
        const rightLung = createSculptedEllipsoid(
          0.078,
          0.134,
          0.082,
          34,
          (x, y, z) => {
            const apexTaper = y > 0 ? 1 - y * 3.55 : 1;
            const medialFlat = x > 0.02 ? x * 0.45 : x;
            const baseConcave = y < -0.09 ? y + 0.016 * (1 - Math.abs(x) * 8) : y;
            const horizFissure = Math.abs(y - 0.015) < 0.006 && z > -0.01;
            const obliqueFissure = Math.abs(y + 0.015 - z * 0.75) < 0.006;
            const indent = horizFissure || obliqueFissure ? 0.91 : 1.0;
            return [
              medialFlat * Math.max(0.34, apexTaper) * indent,
              baseConcave,
              z * Math.max(0.45, apexTaper) * indent,
            ];
          },
          (x, y, z) => {
            const horizFissure = Math.abs(y - 0.015) < 0.007 && z > -0.01;
            const obliqueFissure = Math.abs(y + 0.015 - z * 0.75) < 0.007;
            if (horizFissure || obliqueFissure) return 0.62;
            return x > 0.02 ? 0.88 : 1.0;
          }
        );
        meshes.push({
          geo: rightLung,
          mat: lungMat,
          pos: [-0.076, 0.0, -0.006],
          subPartId: 'right-lung',
          subPartLabel: 'Right Lung (3 Lobes)',
        });

        // Left lung (cardiac notch + oblique fissure)
        const leftLung = createSculptedEllipsoid(
          0.074,
          0.132,
          0.08,
          34,
          (x, y, z) => {
            const apexTaper = y > 0 ? 1 - y * 3.55 : 1;
            let mx = x < -0.015 ? x * 0.42 : x;
            if (x < 0.012 && y < 0.025 && y > -0.092 && z > -0.01) {
              mx += 0.034;
            }
            const obliqueFissure = Math.abs(y + 0.012 - z * 0.78) < 0.006;
            const indent = obliqueFissure ? 0.91 : 1.0;
            return [
              mx * Math.max(0.34, apexTaper) * indent,
              y,
              z * Math.max(0.45, apexTaper) * indent,
            ];
          },
          (x, y, z) => {
            const obliqueFissure = Math.abs(y + 0.012 - z * 0.78) < 0.007;
            if (obliqueFissure) return 0.62;
            return x < -0.01 ? 0.88 : 1.0;
          }
        );
        meshes.push({
          geo: leftLung,
          mat: lungMat,
          pos: [0.078, 0.0, -0.006],
          subPartId: 'left-lung',
          subPartLabel: 'Left Lung (2 Lobes & Cardiac Notch)',
        });

        // Internal Segmental Bronchial Arborization revealed when lungs are sliced by section planes
        for (const s of [-1, 1]) {
          const trunkPts: Array<[number, number, number]> = [
            [s * 0.044, 0.024, -0.006],
            [s * 0.078, 0.012, -0.008],
            [s * 0.104, -0.042, -0.01],
          ];
          const upperBranchPts: Array<[number, number, number]> = [
            [s * 0.068, 0.016, -0.006],
            [s * 0.088, 0.058, -0.004],
          ];
          const midBranchPts: Array<[number, number, number]> = [
            [s * 0.082, 0.002, -0.006],
            [s * 0.112, 0.016, 0.016],
          ];
          meshes.push({
            geo: createTaperedSplineMesh(trunkPts, [0.008, 0.0065, 0.004], 12, 8),
            mat: internalBronchiMat,
            subPartId: 'intrapulmonary-bronchi',
            subPartLabel: 'Intrapulmonary Bronchial Tree',
          });
          meshes.push({
            geo: createTaperedSplineMesh(upperBranchPts, [0.006, 0.0035], 10, 8),
            mat: internalBronchiMat,
            subPartId: 'intrapulmonary-bronchi',
            subPartLabel: 'Intrapulmonary Bronchial Tree',
          });
          meshes.push({
            geo: createTaperedSplineMesh(midBranchPts, [0.0055, 0.003], 10, 8),
            mat: internalBronchiMat,
            subPartId: 'intrapulmonary-bronchi',
            subPartLabel: 'Intrapulmonary Bronchial Tree',
          });
        }
        break;
      }

      case 'heart': {
        const myoMat = makeOrganMat(
          '#B42C32',
          textures.heartAlbedo,
          textures.heartNormal,
          textures.heartRoughness,
          0.26,
          0.88,
          1.15
        );
        const septumMat = makeOrganMat('#8A1F24', null, null, null, 0.34, 0.65, 0);
        const valveRingMat = makeOrganMat('#E5DCD3', null, null, null, 0.35, 0.55, 0);
        const aortaMat = makeOrganMat('#BE3232', null, null, null, 0.25, 0.78, 0);
        const veinMat = makeOrganMat('#34689E', null, null, null, 0.28, 0.7, 0);
        const coronaryMat = makeOrganMat('#DF443B', null, null, null, 0.22, 0.84, 0);
        const cardiacVeinMat = makeOrganMat('#3B5F90', null, null, null, 0.26, 0.72, 0);
        const fatMat = makeOrganMat('#D9B15E', null, null, null, 0.34, 0.62, 0);

        // Asymmetric biventricular cone
        const ventricles = createSculptedEllipsoid(0.045, 0.064, 0.043, 30, (x, y, z) => {
          const apexFactor = y < 0 ? 1 + y * 9.5 : 1;
          const shiftX = y < 0 ? (-y) * 0.28 : 0;
          return [x * Math.max(0.35, apexFactor) + shiftX, y, z * Math.max(0.38, apexFactor)];
        });
        meshes.push({
          geo: ventricles,
          mat: myoMat,
          pos: [0, -0.01, 0],
          rot: [0.18, 0.1, 0.34],
          subPartId: 'ventricles',
          subPartLabel: 'Ventricular Myocardium & Apex',
        });

        // Internal Interventricular Septum + Mitral/Tricuspid fibrous rings (visible on section cuts!)
        const septum = createSculptedEllipsoid(0.0085, 0.048, 0.031, 14);
        meshes.push({
          geo: septum,
          mat: septumMat,
          pos: [0.005, -0.012, 0.002],
          rot: [0.18, 0.12, 0.34],
          subPartId: 'internal-chambers',
          subPartLabel: 'Interventricular Septum & Chambers',
        });
        for (const vx of [-0.014, 0.015]) {
          meshes.push({
            geo: new THREE.TorusGeometry(0.011, 0.0026, 8, 16),
            mat: valveRingMat,
            pos: [vx, 0.022, 0.0],
            rot: [Math.PI / 2 - 0.2, 0, 0.3],
            subPartId: 'internal-chambers',
            subPartLabel: 'Interventricular Septum & Chambers',
          });
        }

        // Right & Left Atria + Auricles
        meshes.push({
          geo: createSculptedEllipsoid(0.026, 0.024, 0.024, 18),
          mat: myoMat,
          pos: [-0.028, 0.03, 0.006],
          subPartId: 'atria',
          subPartLabel: 'Right & Left Atria + Auricles',
        });
        meshes.push({
          geo: createSculptedEllipsoid(0.024, 0.022, 0.024, 18),
          mat: myoMat,
          pos: [0.022, 0.032, -0.012],
          subPartId: 'atria',
          subPartLabel: 'Right & Left Atria + Auricles',
        });

        // Epicardial adipose strip along anterior interventricular & AV sulci
        const sulcusFat = createSplineTube(
          [
            [-0.024, 0.018, 0.032],
            [0.006, 0.024, 0.037],
            [0.015, -0.008, 0.039],
            [0.023, -0.045, 0.027],
          ],
          0.0046,
          16,
          8
        );
        meshes.push({
          geo: sulcusFat,
          mat: fatMat,
          subPartId: 'coronary-vessels',
          subPartLabel: 'Coronary Arteries & Cardiac Veins',
        });

        // Ascending Aorta + Aortic Arch + Descending Thoracic Aorta
        const aortaArch = createSplineTube(
          [
            [-0.006, 0.025, 0.008],
            [-0.012, 0.068, 0.012],
            [0.006, 0.082, -0.008],
            [0.018, 0.055, -0.035],
            [0.016, -0.035, -0.042],
          ],
          0.0115,
          28,
          12
        );
        meshes.push({
          geo: aortaArch,
          mat: aortaMat,
          subPartId: 'aorta',
          subPartLabel: 'Ascending Aorta & Aortic Arch',
        });

        // 3 Supra-aortic trunks (Brachiocephalic, Left Common Carotid, Left Subclavian)
        for (const [bx, bz] of [
          [-0.012, 0.008],
          [0.002, 0.0],
          [0.014, -0.01],
        ]) {
          const branch = createSplineTube(
            [
              [bx, 0.075, bz],
              [bx * 1.35, 0.115, bz],
            ],
            0.0042,
            8,
            8
          );
          meshes.push({
            geo: branch,
            mat: aortaMat,
            subPartId: 'aorta',
            subPartLabel: 'Ascending Aorta & Aortic Arch',
          });
        }

        // Superior & Inferior Vena Cava
        const svc = createSplineTube(
          [
            [-0.032, 0.032, 0.004],
            [-0.034, 0.096, -0.004],
          ],
          0.0095,
          12,
          10
        );
        const ivc = createSplineTube(
          [
            [-0.028, 0.012, -0.012],
            [-0.03, -0.055, -0.018],
          ],
          0.01,
          10,
          10
        );
        meshes.push({
          geo: svc,
          mat: veinMat,
          subPartId: 'venae-cavae',
          subPartLabel: 'Superior & Inferior Venae Cavae',
        });
        meshes.push({
          geo: ivc,
          mat: veinMat,
          subPartId: 'venae-cavae',
          subPartLabel: 'Superior & Inferior Venae Cavae',
        });

        // Pulmonary Trunk + Left & Right Pulmonary Artery bifurcation
        const pulmTrunk = createSplineTube(
          [
            [0.004, 0.02, 0.022],
            [0.008, 0.052, 0.01],
            [0.036, 0.055, -0.006],
          ],
          0.009,
          14,
          10
        );
        const rightPulmArt = createSplineTube(
          [
            [0.008, 0.052, 0.008],
            [-0.028, 0.052, -0.004],
            [-0.05, 0.05, -0.008],
          ],
          0.0068,
          10,
          8
        );
        meshes.push({
          geo: pulmTrunk,
          mat: veinMat,
          subPartId: 'pulmonary-trunk',
          subPartLabel: 'Pulmonary Trunk & Bifurcation',
        });
        meshes.push({
          geo: rightPulmArt,
          mat: veinMat,
          subPartId: 'pulmonary-trunk',
          subPartLabel: 'Pulmonary Trunk & Bifurcation',
        });

        // LAD, Diagonal, Left Circumflex, Right Coronary Artery & Great Cardiac Vein
        const lad = createSplineTube(
          [
            [0.004, 0.028, 0.038],
            [0.014, -0.004, 0.041],
            [0.022, -0.045, 0.029],
          ],
          0.0024,
          14,
          6
        );
        const diag = createSplineTube(
          [
            [0.012, 0.004, 0.04],
            [0.028, -0.018, 0.033],
          ],
          0.0016,
          8,
          6
        );
        const lcx = createSplineTube(
          [
            [0.004, 0.028, 0.036],
            [0.028, 0.022, 0.02],
            [0.034, 0.015, -0.01],
          ],
          0.002,
          10,
          6
        );
        const rca = createSplineTube(
          [
            [-0.01, 0.022, 0.035],
            [-0.028, -0.008, 0.031],
            [-0.02, -0.038, 0.015],
          ],
          0.0022,
          14,
          6
        );
        const gcv = createSplineTube(
          [
            [0.009, 0.026, 0.038],
            [0.019, -0.002, 0.039],
            [0.026, -0.036, 0.027],
          ],
          0.0018,
          12,
          6
        );
        meshes.push({
          geo: lad,
          mat: coronaryMat,
          subPartId: 'coronary-vessels',
          subPartLabel: 'Coronary Arteries & Cardiac Veins',
        });
        meshes.push({
          geo: diag,
          mat: coronaryMat,
          subPartId: 'coronary-vessels',
          subPartLabel: 'Coronary Arteries & Cardiac Veins',
        });
        meshes.push({
          geo: lcx,
          mat: coronaryMat,
          subPartId: 'coronary-vessels',
          subPartLabel: 'Coronary Arteries & Cardiac Veins',
        });
        meshes.push({
          geo: rca,
          mat: coronaryMat,
          subPartId: 'coronary-vessels',
          subPartLabel: 'Coronary Arteries & Cardiac Veins',
        });
        meshes.push({
          geo: gcv,
          mat: cardiacVeinMat,
          subPartId: 'coronary-vessels',
          subPartLabel: 'Coronary Arteries & Cardiac Veins',
        });
        break;
      }

      case 'liver': {
        const liverMat = makeOrganMat(
          '#9A3E36',
          textures.liverAlbedo,
          textures.liverNormal,
          null,
          0.34,
          0.48,
          0.75
        );
        const ligMat = makeOrganMat('#DFCFC8', null, null, null, 0.45, 0.4, 0);
        const gallMat = makeOrganMat('#3B7A4A', null, null, null, 0.24, 0.85, 0);
        const portalMat = makeOrganMat('#6D4C7D', null, null, null, 0.34, 0.55, 0);

        const rightLobe = createSculptedEllipsoid(0.074, 0.052, 0.058, 28, (x, y, z) => {
          const wedge = x < 0 ? 1 + x * 4 : 1 - x * 2;
          return [x, y * Math.max(0.42, wedge), z];
        });
        meshes.push({
          geo: rightLobe,
          mat: liverMat,
          pos: [-0.015, 0.004, 0],
          rot: [0.05, 0, -0.18],
          subPartId: 'right-lobe',
          subPartLabel: 'Right Hepatic Lobe',
        });
        const leftLobe = createSculptedEllipsoid(0.062, 0.034, 0.042, 24, (x, y, z) => [
          x,
          y * Math.max(0.3, 1 - x * 9),
          z * Math.max(0.4, 1 - x * 6),
        ]);
        meshes.push({
          geo: leftLobe,
          mat: liverMat,
          pos: [0.055, 0.012, 0.012],
          rot: [0, 0, -0.12],
          subPartId: 'left-lobe',
          subPartLabel: 'Left Hepatic Lobe',
        });
        // Falciform ligament + Round ligament (ligamentum teres)
        meshes.push({
          geo: new THREE.BoxGeometry(0.004, 0.055, 0.035),
          mat: ligMat,
          pos: [0.018, 0.01, 0.036],
          subPartId: 'ligaments',
          subPartLabel: 'Falciform & Round Ligaments',
        });
        meshes.push({
          geo: createSplineTube(
            [
              [0.018, 0.018, 0.046],
              [0.018, -0.022, 0.042],
              [0.012, -0.035, 0.016],
            ],
            0.0032,
            8,
            6
          ),
          mat: ligMat,
          subPartId: 'ligaments',
          subPartLabel: 'Falciform & Round Ligaments',
        });
        // Gallbladder + Cystic & Common Bile Duct
        const gb = createSculptedEllipsoid(0.014, 0.026, 0.014, 14);
        meshes.push({
          geo: gb,
          mat: gallMat,
          pos: [-0.018, -0.038, 0.032],
          rot: [0.4, 0, -0.2],
          subPartId: 'gallbladder-biliary',
          subPartLabel: 'Gallbladder & Biliary Ducts',
        });
        meshes.push({
          geo: createSplineTube(
            [
              [-0.016, -0.024, 0.024],
              [-0.004, -0.028, 0.01],
              [0.004, -0.052, 0.002],
            ],
            0.0028,
            10,
            6
          ),
          mat: gallMat,
          subPartId: 'gallbladder-biliary',
          subPartLabel: 'Gallbladder & Biliary Ducts',
        });
        // Internal Hepatic Portal Vein bifurcation
        meshes.push({
          geo: createSplineTube(
            [
              [0.01, -0.038, -0.008],
              [0.004, -0.012, -0.004],
              [-0.028, 0.006, -0.004],
            ],
            0.0055,
            10,
            8
          ),
          mat: portalMat,
          subPartId: 'hepatic-vasculature',
          subPartLabel: 'Portal Triad & Hepatic Vessels',
        });
        meshes.push({
          geo: createSplineTube(
            [
              [0.004, -0.012, -0.004],
              [0.038, 0.008, 0.004],
            ],
            0.0042,
            8,
            8
          ),
          mat: portalMat,
          subPartId: 'hepatic-vasculature',
          subPartLabel: 'Portal Triad & Hepatic Vessels',
        });
        break;
      }

      case 'stomach': {
        const stomMat = makeOrganMat(
          '#DF9A87',
          textures.visceraAlbedo,
          textures.visceraNormal,
          textures.visceraRoughness,
          0.32,
          0.74,
          0.9
        );
        const rugaeMat = makeOrganMat('#BA685A', null, null, null, 0.36, 0.65, 0);
        const body = createTaperedSplineMesh(
          [
            [-0.022, 0.058, -0.006],
            [0.024, 0.056, -0.008],
            [0.042, 0.008, 0.01],
            [0.005, -0.042, 0.018],
            [-0.042, -0.028, 0.005],
          ],
          [0.015, 0.03, 0.031, 0.022, 0.016],
          28,
          16
        );
        meshes.push({
          geo: body,
          mat: stomMat,
          subPartId: 'fundus-body',
          subPartLabel: 'Gastric Fundus & Body',
        });
        const fundusCap = createSculptedEllipsoid(0.034, 0.032, 0.032, 18);
        meshes.push({
          geo: fundusCap,
          mat: stomMat,
          pos: [0.022, 0.048, -0.006],
          subPartId: 'fundus-body',
          subPartLabel: 'Gastric Fundus & Body',
        });
        // Pyloric sphincter & duodenal cap
        meshes.push({
          geo: new THREE.TorusGeometry(0.014, 0.0045, 8, 16),
          mat: rugaeMat,
          pos: [-0.038, -0.028, 0.006],
          rot: [0, Math.PI / 2, 0.25],
          subPartId: 'pylorus',
          subPartLabel: 'Pyloric Antrum & Sphincter',
        });
        // Internal gastric rugae folds (revealed on section cuts)
        meshes.push({
          geo: createTaperedSplineMesh(
            [
              [0.018, 0.042, -0.004],
              [0.031, 0.005, 0.008],
              [0.002, -0.034, 0.014],
            ],
            [0.009, 0.011, 0.007],
            14,
            8
          ),
          mat: rugaeMat,
          subPartId: 'gastric-rugae',
          subPartLabel: 'Internal Mucosal Rugae',
        });
        break;
      }

      case 'pancreas': {
        const pancMat = makeOrganMat(
          '#E8B968',
          textures.visceraAlbedo,
          textures.visceraNormal,
          textures.visceraRoughness,
          0.44,
          0.48,
          1.1
        );
        const ductMat = makeOrganMat('#F1DFBE', null, null, null, 0.35, 0.6, 0);
        const tail = createTaperedSplineMesh(
          [
            [-0.052, -0.012, 0.012],
            [-0.015, 0.0, 0.006],
            [0.035, 0.012, -0.004],
            [0.075, 0.02, -0.018],
          ],
          [0.02, 0.016, 0.013, 0.009],
          20,
          12
        );
        meshes.push({
          geo: tail,
          mat: pancMat,
          subPartId: 'pancreatic-body-tail',
          subPartLabel: 'Neck, Body & Tail',
        });
        const head = createSculptedEllipsoid(0.024, 0.026, 0.018, 16);
        meshes.push({
          geo: head,
          mat: pancMat,
          pos: [-0.052, -0.012, 0.012],
          subPartId: 'pancreatic-head',
          subPartLabel: 'Head & Uncinate Process',
        });
        // Internal Main Pancreatic Duct (Wirsung)
        meshes.push({
          geo: createSplineTube(
            [
              [-0.054, -0.014, 0.012],
              [-0.015, 0.0, 0.006],
              [0.035, 0.012, -0.004],
              [0.068, 0.018, -0.015],
            ],
            0.0024,
            16,
            6
          ),
          mat: ductMat,
          subPartId: 'pancreatic-duct',
          subPartLabel: 'Main Pancreatic Duct (Wirsung)',
        });
        break;
      }

      case 'spleen': {
        const spleenMat = makeOrganMat(
          '#7E365C',
          textures.liverAlbedo,
          textures.liverNormal,
          null,
          0.24,
          0.85,
          0.7
        );
        const hilumMat = makeOrganMat('#AE3A48', null, null, null, 0.3, 0.65, 0);
        const bean = createSculptedEllipsoid(0.024, 0.042, 0.034, 20, (x, y, z) => [
          x - Math.abs(y) * 0.15,
          y,
          z,
        ]);
        meshes.push({
          geo: bean,
          mat: spleenMat,
          rot: [0.22, -0.3, 0.2],
          subPartId: 'splenic-parenchyma',
          subPartLabel: 'Diaphragmatic Surface & Notched Border',
        });
        meshes.push({
          geo: createSplineTube(
            [
              [-0.014, -0.008, 0.008],
              [-0.048, -0.022, 0.018],
            ],
            0.004,
            8,
            6
          ),
          mat: hilumMat,
          subPartId: 'splenic-hilum',
          subPartLabel: 'Splenic Hilum & Vessels',
        });
        break;
      }

      case 'kidneys': {
        const renalMat = makeOrganMat(
          '#A64C49',
          textures.liverAlbedo,
          textures.liverNormal,
          null,
          0.26,
          0.82,
          0.7
        );
        const medullaMat = makeOrganMat('#7C2E32', null, null, null, 0.34, 0.65, 0);
        const pelvisMat = makeOrganMat('#E5D2B5', null, null, null, 0.36, 0.55, 0);
        const ureterMat = makeOrganMat('#DFC7A9', null, null, null, 0.42, 0.4, 0);
        const adrenalMat = makeOrganMat('#D9AA5B', null, null, null, 0.45, 0.4, 0);
        const artMat = makeOrganMat('#BE3434', null, null, null, 0.28, 0.72, 0);
        const veinMat = makeOrganMat('#38699A', null, null, null, 0.3, 0.68, 0);

        for (const s of [-1, 1]) {
          const yOff = s === -1 ? -0.014 : 0.012;
          const kidney = createSculptedEllipsoid(0.026, 0.046, 0.02, 20, (x, y, z) => {
            const hilumIndent = s * x < 0 && Math.abs(y) < 0.02 ? x * 0.55 : x;
            return [hilumIndent, y, z];
          });
          meshes.push({
            geo: kidney,
            mat: renalMat,
            pos: [s * 0.074, yOff, 0],
            rot: [0, s * -0.25, s * 0.14],
            subPartId: 'renal-cortex',
            subPartLabel: 'Renal Cortex & Capsule',
          });
          // Internal Renal Medulla & Renal Pelvis (visible when sliced)
          meshes.push({
            geo: createSculptedEllipsoid(0.013, 0.028, 0.01, 14),
            mat: medullaMat,
            pos: [s * 0.075, yOff, 0],
            rot: [0, s * -0.25, s * 0.14],
            subPartId: 'renal-medulla',
            subPartLabel: 'Medullary Pyramids & Renal Pelvis',
          });
          meshes.push({
            geo: createSculptedEllipsoid(0.01, 0.015, 0.008, 10),
            mat: pelvisMat,
            pos: [s * 0.06, yOff, 0.002],
            subPartId: 'renal-medulla',
            subPartLabel: 'Medullary Pyramids & Renal Pelvis',
          });
          const adrenal = createSculptedEllipsoid(0.016, 0.011, 0.012, 12);
          meshes.push({
            geo: adrenal,
            mat: adrenalMat,
            pos: [s * 0.07, yOff + 0.048, 0.002],
            subPartId: 'adrenal-glands',
            subPartLabel: 'Suprarenal (Adrenal) Glands',
          });
          // Renal Artery & Vein pedicles connecting toward midline aorta/IVC
          meshes.push({
            geo: createSplineTube(
              [
                [s * 0.012, yOff + 0.006, 0.004],
                [s * 0.056, yOff + 0.004, 0.002],
              ],
              0.0038,
              8,
              6
            ),
            mat: artMat,
            subPartId: 'renal-vessels',
            subPartLabel: 'Renal Arteries & Veins',
          });
          meshes.push({
            geo: createSplineTube(
              [
                [s * 0.01, yOff - 0.004, 0.01],
                [s * 0.056, yOff - 0.002, 0.007],
              ],
              0.0044,
              8,
              6
            ),
            mat: veinMat,
            subPartId: 'renal-vessels',
            subPartLabel: 'Renal Arteries & Veins',
          });
          const ureter = createSplineTube(
            [
              [s * 0.056, yOff - 0.005, 0.004],
              [s * 0.046, yOff - 0.08, 0.018],
              [s * 0.036, -0.22, 0.06],
            ],
            0.0038,
            14,
            8
          );
          meshes.push({
            geo: ureter,
            mat: ureterMat,
            subPartId: 'ureters',
            subPartLabel: 'Ureters',
          });
        }
        break;
      }

      case 'pelvic-girdle': {
        const bone = makeBoneMat('#E6DCCB', 0.42);
        const rightWing = createPelvicWingGeometry(-1);
        const leftWing = createPelvicWingGeometry(1);
        meshes.push({
          geo: rightWing,
          mat: bone,
          subPartId: 'ilium-wings',
          subPartLabel: 'Iliac Wings & Crests',
        });
        meshes.push({
          geo: leftWing,
          mat: bone,
          subPartId: 'ilium-wings',
          subPartLabel: 'Iliac Wings & Crests',
        });
        const pubis = createSplineTube(
          [
            [-0.072, -0.058, 0.055],
            [0, -0.066, 0.074],
            [0.072, -0.058, 0.055],
          ],
          0.013,
          16,
          10
        );
        meshes.push({
          geo: pubis,
          mat: bone,
          subPartId: 'pubic-symphysis',
          subPartLabel: 'Pubic Rami & Symphysis',
        });
        break;
      }

      case 'urinary-bladder': {
        const bladMat = makeOrganMat(
          '#D99A8D',
          textures.visceraAlbedo,
          textures.visceraNormal,
          textures.visceraRoughness,
          0.34,
          0.65,
          0.75
        );
        const trigoneMat = makeOrganMat('#BC6C68', null, null, null, 0.36, 0.6, 0);
        const dome = createSculptedEllipsoid(0.036, 0.032, 0.034, 20);
        meshes.push({
          geo: dome,
          mat: bladMat,
          subPartId: 'detrusor-dome',
          subPartLabel: 'Detrusor Dome & Apex',
        });
        meshes.push({
          geo: createSculptedEllipsoid(0.018, 0.014, 0.014, 12),
          mat: trigoneMat,
          pos: [0, -0.008, -0.006],
          subPartId: 'trigone-ureteral',
          subPartLabel: 'Vesical Trigone & Neck',
        });
        break;
      }

      case 'upper-limb-skeleton': {
        const bone = makeBoneMat('#EAE0CF', 0.42);
        for (const side of [1, -1]) {
          const ox = side === 1 ? 0 : -spec.position[0] * 2;
          const head = createSculptedEllipsoid(0.022, 0.024, 0.022, 14);
          meshes.push({
            geo: head,
            mat: bone,
            pos: [ox - side * 0.075, 0.25, 0.01],
            subPartId: 'humerus',
            subPartLabel: 'Humeral Head & Shaft',
          });
          const humerus = createSplineTube(
            [
              [ox - side * 0.075, 0.245, 0.01],
              [ox - side * 0.02, 0.11, 0.005],
              [ox + side * 0.01, 0.01, 0.012],
            ],
            0.0125,
            14,
            10
          );
          meshes.push({
            geo: humerus,
            mat: bone,
            subPartId: 'humerus',
            subPartLabel: 'Humeral Head & Shaft',
          });
          const radius = createSplineTube(
            [
              [ox + side * 0.018, 0.005, 0.016],
              [ox + side * 0.042, -0.14, 0.028],
              [ox + side * 0.052, -0.255, 0.035],
            ],
            0.0085,
            12,
            8
          );
          const ulna = createSplineTube(
            [
              [ox + side * 0.004, 0.005, 0.008],
              [ox + side * 0.024, -0.14, 0.014],
              [ox + side * 0.034, -0.255, 0.02],
            ],
            0.008,
            12,
            8
          );
          meshes.push({
            geo: radius,
            mat: bone,
            subPartId: 'radius-ulna',
            subPartLabel: 'Radius & Ulna',
          });
          meshes.push({
            geo: ulna,
            mat: bone,
            subPartId: 'radius-ulna',
            subPartLabel: 'Radius & Ulna',
          });
        }
        break;
      }

      case 'lower-limb-skeleton': {
        const bone = makeBoneMat('#EAE0CF', 0.42);
        for (const s of [-1, 1]) {
          const femHead = createSculptedEllipsoid(0.023, 0.023, 0.023, 14);
          meshes.push({
            geo: femHead,
            mat: bone,
            pos: [s * 0.1, 0.42, 0],
            subPartId: 'femur',
            subPartLabel: 'Femoral Head, Neck & Shaft',
          });
          const femur = createSplineTube(
            [
              [s * 0.1, 0.42, 0],
              [s * 0.135, 0.39, 0.004],
              [s * 0.11, 0.18, 0.012],
              [s * 0.095, 0.03, 0.01],
            ],
            0.017,
            18,
            10
          );
          meshes.push({
            geo: femur,
            mat: bone,
            subPartId: 'femur',
            subPartLabel: 'Femoral Head, Neck & Shaft',
          });
          const patella = createSculptedEllipsoid(0.016, 0.018, 0.01, 12);
          meshes.push({
            geo: patella,
            mat: bone,
            pos: [s * 0.095, 0.015, 0.032],
            subPartId: 'patella',
            subPartLabel: 'Patella (Sesamoid Kneecap)',
          });
          const tibia = createSplineTube(
            [
              [s * 0.095, 0.005, 0.01],
              [s * 0.092, -0.19, 0.008],
              [s * 0.09, -0.37, 0.005],
            ],
            0.0145,
            14,
            10
          );
          const fibula = createSplineTube(
            [
              [s * 0.116, -0.01, 0.002],
              [s * 0.112, -0.19, 0.0],
              [s * 0.11, -0.37, -0.002],
            ],
            0.007,
            12,
            8
          );
          meshes.push({
            geo: tibia,
            mat: bone,
            subPartId: 'tibia-fibula',
            subPartLabel: 'Tibia & Fibula',
          });
          meshes.push({
            geo: fibula,
            mat: bone,
            subPartId: 'tibia-fibula',
            subPartLabel: 'Tibia & Fibula',
          });
        }
        break;
      }

      case 'diaphragm': {
        const diaphragmMat = makeOrganMat(
          '#A44542',
          textures.muscleAlbedo,
          textures.muscleNormal,
          textures.muscleRoughness,
          0.44,
          0.38,
          1.0
        );
        const centralTendonMat = makeBoneMat('#E2D5CF', 0.42);
        const dome = createSculptedEllipsoid(0.142, 0.032, 0.092, 30, (x, y, z) => {
          const rightElevation = x < 0 ? 0.012 * (1 - Math.min(1, Math.abs(x) * 4)) : 0;
          const arch = (1 - Math.min(1, (x * x + z * z) * 42)) * 0.028;
          return [x, y + arch + rightElevation, z];
        });
        meshes.push({
          geo: dome,
          mat: diaphragmMat,
          subPartId: 'muscular-domes',
          subPartLabel: 'Right & Left Muscular Hemidomes',
        });

        const tendon = createSculptedEllipsoid(0.058, 0.012, 0.038, 20);
        meshes.push({
          geo: tendon,
          mat: centralTendonMat,
          pos: [0, 0.032, 0.006],
          subPartId: 'central-tendon',
          subPartLabel: 'Trefoil Central Tendon',
        });
        break;
      }

      case 'intestines': {
        const colonMat = makeOrganMat(
          '#BC7669',
          textures.visceraAlbedo,
          textures.visceraNormal,
          textures.visceraRoughness,
          0.36,
          0.56,
          1.15,
          true
        );
        const smallBowelMat = makeOrganMat(
          '#D79586',
          textures.visceraAlbedo,
          textures.visceraNormal,
          textures.visceraRoughness,
          0.3,
          0.66,
          1.0,
          true
        );

        const colon = createTaperedSplineMesh(
          [
            [-0.088, -0.095, 0.005],
            [-0.094, 0.015, 0.004],
            [-0.086, 0.115, 0.016],
            [0.0, 0.122, 0.032],
            [0.086, 0.128, 0.012],
            [0.094, 0.02, -0.002],
            [0.082, -0.09, 0.008],
            [0.012, -0.125, -0.012],
          ],
          [0.028, 0.025, 0.024, 0.023, 0.022, 0.021, 0.022, 0.02],
          64,
          14,
          { haustraWaves: 14, haustraDepth: 0.18 }
        );
        meshes.push({
          geo: colon,
          mat: colonMat,
          subPartId: 'large-intestine',
          subPartLabel: 'Haustrated Colon Frame',
        });

        // Vermiform Appendix curving off inferior RLQ cecum
        meshes.push({
          geo: createSplineTube(
            [
              [-0.084, -0.105, 0.004],
              [-0.068, -0.132, 0.008],
              [-0.054, -0.138, 0.0],
            ],
            0.0052,
            10,
            8
          ),
          mat: colonMat,
          subPartId: 'cecum-appendix',
          subPartLabel: 'Cecum & Vermiform Appendix',
        });

        const smallBowel = createTaperedSplineMesh(
          [
            [-0.056, 0.075, -0.004],
            [0.048, 0.068, 0.018],
            [-0.054, 0.032, 0.022],
            [0.052, 0.004, 0.02],
            [-0.048, -0.032, 0.018],
            [0.046, -0.062, 0.012],
            [-0.042, -0.088, 0.004],
          ],
          [0.019, 0.02, 0.019, 0.019, 0.018, 0.018, 0.017],
          52,
          14
        );
        meshes.push({
          geo: smallBowel,
          mat: smallBowelMat,
          subPartId: 'small-intestine',
          subPartLabel: 'Jejunum & Ileum Coils',
        });
        break;
      }

      default:
        break;
    }

    return meshes;
  }, [spec.structureId, spec.position, textures]);

  useEffect(() => {
    return () => {
      for (const part of built) {
        part.geo.dispose();
        part.mat.dispose();
      }
    };
  }, [built]);

  useEffect(() => {
    const isBone = spec.systemId === 'skeletal';
    const isXrayBone = isBone && skeletalMode === 'xray';
    const isTranslucent = dimmed || isXrayBone;

    for (const part of built) {
      part.mat.clippingPlanes = planes;
      part.mat.clipShadows = true;

      if (isTranslucent) {
        part.mat.transparent = true;
        part.mat.opacity = isXrayBone ? 0.24 : 0.16;
        part.mat.depthWrite = false;
      } else {
        part.mat.transparent = part.baseTransparent ?? false;
        part.mat.opacity = part.baseOpacity ?? 1;
        part.mat.depthWrite = !(part.baseTransparent ?? false);
      }

      const isSubPartFocused =
        selected && selectedSubPartId && part.subPartId === selectedSubPartId;

      if (isSubPartFocused) {
        part.mat.emissive.setHex(0x14b8a6);
        part.mat.emissiveIntensity = 0.42;
      } else if (selected && !dimmed) {
        part.mat.emissive.setHex(isBone ? 0x1a302d : 0x3f1414);
        part.mat.emissiveIntensity = selectedSubPartId
          ? 0.08
          : isBone
          ? 0.16
          : 0.22;
      } else if (hovered && !dimmed) {
        part.mat.emissive.setHex(0x14b8a6);
        part.mat.emissiveIntensity = 0.16;
      } else {
        part.mat.emissive.setHex(0x000000);
        part.mat.emissiveIntensity = 0;
      }
      part.mat.needsUpdate = true;
    }
    invalidate();
  }, [
    built,
    selected,
    selectedSubPartId,
    hovered,
    dimmed,
    skeletalMode,
    planes,
    spec.systemId,
    invalidate,
  ]);

  return (
    <group ref={groupRef} visible={visible} position={spec.position} name={spec.meshName}>
      {built.map((part, idx) => {
        const subPartPayload =
          part.subPartId && part.subPartLabel
            ? { id: part.subPartId, label: part.subPartLabel }
            : null;
        return (
          <mesh
            key={`${spec.structureId}-${idx}`}
            name={spec.meshName}
            geometry={part.geo}
            material={part.mat}
            position={part.pos ?? [0, 0, 0]}
            rotation={part.rot ?? [0, 0, 0]}
            scale={part.scale ?? [1, 1, 1]}
            renderOrder={part.renderOrder ?? (dimmed || (spec.systemId === 'skeletal' && skeletalMode === 'xray') ? 2 : 0)}
            castShadow={!isSoftwareGl && !dimmed}
            receiveShadow={!isSoftwareGl}
            onPointerDown={handlePointerDown}
            onPointerUp={(e) => handlePointerUp(e, subPartPayload)}
            onDoubleClick={(e) => {
              e.stopPropagation();
              onSelect(subPartPayload);
              onDoubleClickFocus?.();
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
              onHoverChange?.(spec.structureId, part.subPartLabel ?? null);
            }}
            onPointerOut={() => {
              document.body.style.cursor = 'auto';
              onHoverChange?.(null, null);
            }}
          />
        );
      })}
    </group>
  );
};

/**
 * Interactive multi-part skeletal musculature sleeve (neck, trapezius, 3-part deltoid,
 * biceps/forearm/hands, pectoralis major with tendinous insertions, rectus abdominis
 * with tendinous intersections, dorsal erector spinae, and quadriceps/lower legs).
 * Bound directly to reviewed structure 'skeletal-musculature' (FMA:30316).
 */
export const MuscleTorsoEnvelope: React.FC<{
  textures: AnatomicalTextureSet;
  mode: MuscleShellMode;
  hiddenIds: Set<string>;
  hiddenSystems: Set<AnatomySystemId>;
  isolatedId: string | null;
  selected: boolean;
  selectedSubPartId?: string | null;
  hovered: boolean;
  dimmed?: boolean;
  clipPlane: THREE.Plane | null;
  explodeFactor: number;
  isSoftwareGl: boolean;
  onSelect: (subPart?: SubPartHitInfo | null) => void;
  onDoubleClickFocus?: () => void;
  onHoverChange?: (structureId: string | null, subPartLabel?: string | null) => void;
}> = ({
  textures,
  mode,
  hiddenIds,
  hiddenSystems,
  isolatedId,
  selected,
  selectedSubPartId,
  hovered,
  dimmed = false,
  clipPlane,
  explodeFactor,
  isSoftwareGl,
  onSelect,
  onDoubleClickFocus,
  onHoverChange,
}) => {
  const pointerDownPos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const { invalidate } = useThree();
  const planes = useMemo(() => (clipPlane ? [clipPlane] : []), [clipPlane]);

  const isVisible = useMemo(() => {
    if (isolatedId) return isolatedId === 'skeletal-musculature';
    if (hiddenIds.has('skeletal-musculature') || hiddenSystems.has('muscular')) return false;
    return mode !== 'hidden' && explodeFactor < 0.78;
  }, [isolatedId, hiddenIds, hiddenSystems, mode, explodeFactor]);

  const built = useMemo(() => {
    const muscleMat = new THREE.MeshPhysicalMaterial({
      color: '#CB756C',
      map: textures.muscleAlbedo,
      normalMap: textures.muscleNormal,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughnessMap: textures.muscleRoughness,
      roughness: 0.46,
      metalness: 0.02,
      clearcoat: 0.24,
      clearcoatRoughness: 0.4,
      sheen: 0.38,
      sheenColor: new THREE.Color('#FFD4CA'),
      side: THREE.DoubleSide,
    });

    const tendonMat = new THREE.MeshPhysicalMaterial({
      color: '#DED1CA',
      map: textures.boneAlbedo,
      normalMap: textures.boneNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.38,
      metalness: 0.03,
      clearcoat: 0.34,
      clearcoatRoughness: 0.35,
      side: THREE.DoubleSide,
    });

    const fasciaMat = new THREE.MeshPhysicalMaterial({
      color: '#D9C4BA',
      map: textures.muscleAlbedo,
      normalMap: textures.muscleNormal,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughness: 0.44,
      metalness: 0.04,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
    });

    const cavityBackMat = new THREE.MeshPhysicalMaterial({
      color: '#2A1010',
      roughness: 0.78,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });

    const parts: Array<{
      geo: THREE.BufferGeometry;
      mat: THREE.MeshPhysicalMaterial;
      pos?: [number, number, number];
      rot?: [number, number, number];
      cutawayVisible: boolean;
      subPartId: string;
      subPartLabel: string;
      baseOpacity?: number;
      baseTransparent?: boolean;
    }> = [];

    // Neck cylinder core
    parts.push({
      geo: createTaperedSplineMesh(
        [
          [0, 1.32, -0.015],
          [0, 1.41, -0.012],
          [0, 1.5, -0.01],
        ],
        [0.068, 0.056, 0.058],
        16,
        18
      ),
      mat: cavityBackMat,
      cutawayVisible: true,
      subPartId: 'pectoralis-deltoid',
      subPartLabel: 'Pectoralis Major & Deltoid',
    });

    for (const s of [-1, 1]) {
      parts.push({
        geo: createTaperedSplineMesh(
          [
            [s * 0.014, 1.29, 0.08],
            [s * 0.036, 1.38, 0.038],
            [s * 0.064, 1.48, -0.015],
          ],
          [0.017, 0.02, 0.015],
          18,
          12
        ),
        mat: muscleMat,
        cutawayVisible: true,
        subPartId: 'pectoralis-deltoid',
        subPartLabel: 'Pectoralis Major & Deltoid',
      });

      parts.push({
        geo: createTaperedSplineMesh(
          [
            [s * 0.028, 1.48, -0.045],
            [s * 0.075, 1.38, -0.04],
            [s * 0.14, 1.32, -0.022],
            [s * 0.215, 1.275, -0.005],
          ],
          [0.03, 0.038, 0.035, 0.032],
          20,
          14
        ),
        mat: muscleMat,
        cutawayVisible: true,
        subPartId: 'pectoralis-deltoid',
        subPartLabel: 'Pectoralis Major & Deltoid',
      });

      parts.push({
        geo: createSculptedEllipsoid(0.054, 0.078, 0.052, 20),
        mat: muscleMat,
        pos: [s * 0.228, 1.21, 0.008],
        rot: [0.05, 0, s * -0.18],
        cutawayVisible: true,
        subPartId: 'pectoralis-deltoid',
        subPartLabel: 'Pectoralis Major & Deltoid',
      });
      parts.push({
        geo: createTaperedSplineMesh(
          [
            [s * 0.175, 1.285, 0.005],
            [s * 0.23, 1.23, 0.006],
            [s * 0.256, 1.13, 0.006],
            [s * 0.28, 1.01, 0.008],
            [s * 0.305, 0.91, 0.014],
            [s * 0.332, 0.79, 0.026],
            [s * 0.352, 0.67, 0.038],
          ],
          [0.042, 0.056, 0.048, 0.046, 0.038, 0.041, 0.025],
          36,
          18
        ),
        mat: muscleMat,
        cutawayVisible: true,
        subPartId: 'limb-flexors-quads',
        subPartLabel: 'Brachial & Quadriceps Sleeves',
      });

      parts.push({
        geo: createSculptedEllipsoid(0.017, 0.038, 0.024, 14),
        mat: muscleMat,
        pos: [s * 0.358, 0.625, 0.04],
        rot: [0.1, s * 0.12, s * 0.14],
        cutawayVisible: true,
        subPartId: 'limb-flexors-quads',
        subPartLabel: 'Brachial & Quadriceps Sleeves',
      });
      parts.push({
        geo: createSplineTube(
          [
            [s * 0.354, 0.642, 0.042],
            [s * 0.366, 0.592, 0.056],
          ],
          0.008,
          8,
          8
        ),
        mat: tendonMat,
        cutawayVisible: true,
        subPartId: 'limb-flexors-quads',
        subPartLabel: 'Brachial & Quadriceps Sleeves',
      });

      parts.push({
        geo: createTaperedSplineMesh(
          [
            [s * 0.155, 1.18, -0.015],
            [s * 0.162, 1.0, -0.012],
            [s * 0.148, 0.82, -0.005],
            [s * 0.152, 0.62, 0.005],
          ],
          [0.05, 0.056, 0.05, 0.054],
          24,
          16
        ),
        mat: muscleMat,
        cutawayVisible: true,
        subPartId: 'rectus-obliques',
        subPartLabel: 'Rectus Abdominis & Obliques',
      });

      if (s === 1) {
        const pecSwept = createSculptedEllipsoid(0.11, 0.088, 0.03, 26, (x, y, z) => [
          x,
          y - x * 0.12,
          z - Math.abs(x) * 0.28 - (x > 0.06 ? (x - 0.06) * 0.35 : 0),
        ]);
        parts.push({
          geo: pecSwept,
          mat: muscleMat,
          pos: [0.11, 1.2, 0.088],
          rot: [0.1, -0.24, -0.06],
          cutawayVisible: true,
          subPartId: 'pectoralis-deltoid',
          subPartLabel: 'Pectoralis Major & Deltoid',
        });
        parts.push({
          geo: createSplineTube(
            [
              [0.165, 1.195, 0.064],
              [0.228, 1.175, 0.024],
            ],
            0.012,
            8,
            8
          ),
          mat: tendonMat,
          cutawayVisible: true,
          subPartId: 'pectoralis-deltoid',
          subPartLabel: 'Pectoralis Major & Deltoid',
        });
      } else {
        const pecFull = createSculptedEllipsoid(0.11, 0.088, 0.03, 24, (x, y, z) => [
          x,
          y + x * 0.12,
          z - Math.abs(x) * 0.28,
        ]);
        parts.push({
          geo: pecFull,
          mat: muscleMat,
          pos: [-0.11, 1.2, 0.088],
          rot: [0.1, 0.24, 0.06],
          cutawayVisible: false,
          subPartId: 'pectoralis-deltoid',
          subPartLabel: 'Pectoralis Major & Deltoid',
        });
      }

      parts.push({
        geo: createTaperedSplineMesh(
          [
            [s * 0.115, 0.44, 0.01],
            [s * 0.112, 0.28, 0.014],
            [s * 0.098, 0.04, 0.014],
            [s * 0.095, -0.14, 0.008],
            [s * 0.092, -0.35, 0.006],
          ],
          [0.072, 0.068, 0.044, 0.052, 0.032],
          26,
          16
        ),
        mat: muscleMat,
        cutawayVisible: true,
        subPartId: 'limb-flexors-quads',
        subPartLabel: 'Brachial & Quadriceps Sleeves',
      });
      parts.push({
        geo: createSculptedEllipsoid(0.02, 0.03, 0.014, 12),
        mat: tendonMat,
        pos: [s * 0.096, 0.02, 0.044],
        cutawayVisible: true,
        subPartId: 'limb-flexors-quads',
        subPartLabel: 'Brachial & Quadriceps Sleeves',
      });
    }

    parts.push({
      geo: createSculptedEllipsoid(0.168, 0.36, 0.048, 26),
      mat: cavityBackMat,
      pos: [0, 0.96, -0.095],
      cutawayVisible: true,
      subPartId: 'rectus-obliques',
      subPartLabel: 'Rectus Abdominis & Obliques',
    });
    parts.push({
      geo: createSculptedEllipsoid(0.172, 0.35, 0.042, 24),
      mat: muscleMat,
      pos: [0, 1.0, -0.14],
      cutawayVisible: true,
      subPartId: 'rectus-obliques',
      subPartLabel: 'Rectus Abdominis & Obliques',
    });

    parts.push({
      geo: createSculptedEllipsoid(0.112, 0.19, 0.024, 22),
      mat: fasciaMat,
      pos: [0, 0.72, 0.09],
      cutawayVisible: false,
      subPartId: 'rectus-obliques',
      subPartLabel: 'Rectus Abdominis & Obliques',
      baseTransparent: true,
      baseOpacity: 0.8,
    });
    for (let row = 0; row < 3; row++) {
      for (const s of [-1, 1]) {
        parts.push({
          geo: createSculptedEllipsoid(0.042, 0.044, 0.016, 14),
          mat: muscleMat,
          pos: [s * 0.048, 0.84 - row * 0.095, 0.098],
          cutawayVisible: false,
          subPartId: 'rectus-obliques',
          subPartLabel: 'Rectus Abdominis & Obliques',
        });
      }
    }

    return { muscleMat, tendonMat, fasciaMat, cavityBackMat, parts };
  }, [textures]);

  useEffect(() => {
    const ghostAlpha = dimmed ? 0.14 : mode === 'translucent' ? 0.2 : null;
    const mats = [
      { mat: built.muscleMat, baseOp: 1, baseTrans: false },
      { mat: built.tendonMat, baseOp: 1, baseTrans: false },
      { mat: built.fasciaMat, baseOp: 0.8, baseTrans: true },
      { mat: built.cavityBackMat, baseOp: 1, baseTrans: false },
    ];
    for (const { mat, baseOp, baseTrans } of mats) {
      mat.clippingPlanes = planes;
      mat.clipShadows = true;
      if (ghostAlpha !== null) {
        mat.transparent = true;
        mat.opacity = ghostAlpha;
        mat.depthWrite = false;
      } else {
        mat.transparent = baseTrans;
        mat.opacity = baseOp;
        mat.depthWrite = !baseTrans;
      }

      if (selected && !dimmed) {
        mat.emissive.setHex(selectedSubPartId ? 0x14b8a6 : 0x3f1414);
        mat.emissiveIntensity = selectedSubPartId ? 0.24 : 0.18;
      } else if (hovered && !dimmed) {
        mat.emissive.setHex(0x14b8a6);
        mat.emissiveIntensity = 0.12;
      } else {
        mat.emissive.setHex(0x000000);
        mat.emissiveIntensity = 0;
      }
      mat.needsUpdate = true;
    }
    invalidate();
  }, [built, planes, selected, selectedSubPartId, hovered, dimmed, mode, invalidate]);

  useEffect(() => {
    return () => {
      for (const p of built.parts) p.geo.dispose();
      built.muscleMat.dispose();
      built.tendonMat.dispose();
      built.fasciaMat.dispose();
      built.cavityBackMat.dispose();
    };
  }, [built]);

  if (!isVisible) return null;

  const isGhost = dimmed || mode === 'translucent';

  return (
    <group name="calibration_musculature">
      {built.parts.map((part, idx) => {
        if (mode === 'cutaway' && !part.cutawayVisible) return null;
        if (mode === 'translucent' && part.mat === built.cavityBackMat) return null;
        const subHit = { id: part.subPartId, label: part.subPartLabel };
        return (
          <mesh
            key={`muscle-env-${idx}`}
            name="calibration_musculature"
            geometry={part.geo}
            material={part.mat}
            position={part.pos ?? [0, 0, 0]}
            rotation={part.rot ?? [0, 0, 0]}
            renderOrder={isGhost ? 3 : 0}
            castShadow={!isSoftwareGl && !isGhost}
            receiveShadow={!isSoftwareGl}
            onPointerDown={(e) => {
              pointerDownPos.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerUp={(e) => {
              e.stopPropagation();
              const dist = Math.hypot(
                e.clientX - pointerDownPos.current.x,
                e.clientY - pointerDownPos.current.y
              );
              if (dist <= 8) {
                onSelect(subHit);
              }
            }}
            onDoubleClick={(e) => {
              e.stopPropagation();
              onSelect(subHit);
              onDoubleClickFocus?.();
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
              onHoverChange?.('skeletal-musculature', part.subPartLabel);
            }}
            onPointerOut={() => {
              document.body.style.cursor = 'auto';
              onHoverChange?.(null, null);
            }}
          />
        );
      })}
    </group>
  );
};
