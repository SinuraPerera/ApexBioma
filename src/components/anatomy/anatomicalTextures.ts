import * as THREE from 'three';

export interface AnatomicalTextureSet {
  muscleAlbedo: THREE.CanvasTexture;
  muscleNormal: THREE.CanvasTexture;
  muscleRoughness: THREE.CanvasTexture;
  boneAlbedo: THREE.CanvasTexture;
  boneNormal: THREE.CanvasTexture;
  boneRoughness: THREE.CanvasTexture;
  heartAlbedo: THREE.CanvasTexture;
  heartNormal: THREE.CanvasTexture;
  heartRoughness: THREE.CanvasTexture;
  brainAlbedo: THREE.CanvasTexture;
  brainNormal: THREE.CanvasTexture;
  brainRoughness: THREE.CanvasTexture;
  lungAlbedo: THREE.CanvasTexture;
  lungNormal: THREE.CanvasTexture;
  lungRoughness: THREE.CanvasTexture;
  liverAlbedo: THREE.CanvasTexture;
  liverNormal: THREE.CanvasTexture;
  visceraAlbedo: THREE.CanvasTexture;
  visceraNormal: THREE.CanvasTexture;
  visceraRoughness: THREE.CanvasTexture;
  floorVignette: THREE.CanvasTexture;
  dispose: () => void;
}

// Deterministic pseudo-random generator for reproducible anatomical micro-textures
function createRng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function makeCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Converts a grayscale heightfield canvas into a tileable tangent-space Normal Map
 * (OpenGL +Y up tangent space) using Sobel gradients, plus an optional calibrated
 * roughness map (linear NoColorSpace).
 */
function buildNormalAndRoughnessFromHeight(
  heightCanvas: HTMLCanvasElement,
  strength: number,
  repeatX = 1,
  repeatY = 1,
  roughMin = 0.28,
  roughMax = 0.62,
  invertRoughness = true
): { normal: THREE.CanvasTexture; roughness: THREE.CanvasTexture } {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const hCtx = heightCanvas.getContext('2d')!;
  const src = hCtx.getImageData(0, 0, w, h).data;

  const [normC, nCtx] = makeCanvas(w);
  const normImg = nCtx.createImageData(w, h);
  const nData = normImg.data;

  const [roughC, rCtx] = makeCanvas(w);
  const roughImg = rCtx.createImageData(w, h);
  const rData = roughImg.data;

  const sampleH = (x: number, y: number): number => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return src[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sampleH(x - 1, y - 1);
      const t = sampleH(x, y - 1);
      const tr = sampleH(x + 1, y - 1);
      const l = sampleH(x - 1, y);
      const c = sampleH(x, y);
      const r = sampleH(x + 1, y);
      const bl = sampleH(x - 1, y + 1);
      const b = sampleH(x, y + 1);
      const br = sampleH(x + 1, y + 1);

      const dX = (tr + 2 * r + br) - (tl + 2 * l + bl);
      const dY = (bl + 2 * b + br) - (tl + 2 * t + tr);

      let nx = -dX * strength;
      let ny = -dY * strength;
      let nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      const idx = (y * w + x) * 4;
      nData[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      nData[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      nData[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      nData[idx + 3] = 255;

      // Wet tissues shine on elevated ridges and are more matte/occluded in sulci/grooves
      const tVal = invertRoughness ? 1 - c : c;
      const rByte = Math.round(
        THREE.MathUtils.clamp(roughMin + tVal * (roughMax - roughMin), 0.05, 0.98) * 255
      );
      rData[idx] = rByte;
      rData[idx + 1] = rByte;
      rData[idx + 2] = rByte;
      rData[idx + 3] = 255;
    }
  }

  nCtx.putImageData(normImg, 0, 0);
  rCtx.putImageData(roughImg, 0, 0);

  return {
    normal: configureTexture(normC, false, repeatX, repeatY),
    roughness: configureTexture(roughC, false, repeatX, repeatY),
  };
}

function drawBranchingVessels(
  ctx: CanvasRenderingContext2D,
  rng: () => number,
  size: number,
  count: number,
  color: string,
  baseWidth: number
) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < count; i++) {
    let x = rng() * size;
    let y = rng() * size;
    let angle = rng() * Math.PI * 2;
    let width = baseWidth * (0.7 + rng() * 0.6);

    for (let seg = 0; seg < 7; seg++) {
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(0.5, width);
      ctx.beginPath();
      ctx.moveTo(x, y);
      angle += (rng() - 0.5) * 0.9;
      const len = 12 + rng() * 20;
      const nx = x + Math.cos(angle) * len;
      const ny = y + Math.sin(angle) * len;
      ctx.lineTo(nx, ny);
      ctx.stroke();

      if (seg > 1 && rng() > 0.55) {
        const bAng = angle + (rng() > 0.5 ? 0.65 : -0.65);
        ctx.lineWidth = Math.max(0.4, width * 0.55);
        ctx.beginPath();
        ctx.moveTo(nx, ny);
        ctx.lineTo(nx + Math.cos(bAng) * (len * 0.8), ny + Math.sin(bAng) * (len * 0.8));
        ctx.stroke();
      }
      x = nx;
      y = ny;
      width *= 0.82;
    }
  }
  ctx.restore();
}

function buildMuscleTextures(): {
  albedo: THREE.CanvasTexture;
  normal: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
} {
  const size = 512;
  const [albedoC, aCtx] = makeCanvas(size);
  const [heightC, hCtx] = makeCanvas(size);
  const rng = createRng(104729);

  // Rich crimson-burgundy anatomical muscle belly base
  const baseGrad = aCtx.createLinearGradient(0, 0, 0, size);
  baseGrad.addColorStop(0, '#953A33');
  baseGrad.addColorStop(0.5, '#782420');
  baseGrad.addColorStop(1, '#90362F');
  aCtx.fillStyle = baseGrad;
  aCtx.fillRect(0, 0, size, size);

  hCtx.fillStyle = '#7A7A7A';
  hCtx.fillRect(0, 0, size, size);

  // Longitudinal myofibrillar fascicles along Y (matches limb & muscle belly V coordinate)
  for (let i = 0; i < 860; i++) {
    const x = rng() * size;
    const thickness = 0.65 + rng() * 2.1;
    const roll = rng();

    if (roll > 0.87) {
      aCtx.strokeStyle = `rgba(242, 214, 206, ${0.22 + rng() * 0.28})`;
      hCtx.strokeStyle = `rgba(232, 232, 232, ${0.34 + rng() * 0.26})`;
    } else if (roll > 0.45) {
      aCtx.strokeStyle = `rgba(176, 62, 52, ${0.28 + rng() * 0.3})`;
      hCtx.strokeStyle = `rgba(192, 192, 192, ${0.26 + rng() * 0.24})`;
    } else {
      aCtx.strokeStyle = `rgba(48, 12, 12, ${0.32 + rng() * 0.32})`;
      hCtx.strokeStyle = `rgba(38, 38, 38, ${0.34 + rng() * 0.26})`;
    }

    aCtx.lineWidth = thickness;
    hCtx.lineWidth = thickness;

    const waveAmp = 1.4 + rng() * 3.2;
    const waveFreq = 0.011 + rng() * 0.012;
    const phase = rng() * Math.PI * 2;

    aCtx.beginPath();
    hCtx.beginPath();
    for (let y = 0; y <= size; y += 16) {
      const xx = x + Math.sin(y * waveFreq + phase) * waveAmp;
      if (y === 0) {
        aCtx.moveTo(xx, y);
        hCtx.moveTo(xx, y);
      } else {
        aCtx.lineTo(xx, y);
        hCtx.lineTo(xx, y);
      }
    }
    aCtx.stroke();
    hCtx.stroke();
  }

  // Subtle aponeurotic fascia sheen bands running longitudinally
  for (let i = 0; i < 12; i++) {
    const x = rng() * size;
    const grad = aCtx.createLinearGradient(x - 10, 0, x + 10, 0);
    grad.addColorStop(0, 'rgba(236, 219, 214, 0)');
    grad.addColorStop(0.5, 'rgba(236, 219, 214, 0.14)');
    grad.addColorStop(1, 'rgba(236, 219, 214, 0)');
    aCtx.fillStyle = grad;
    aCtx.fillRect(x - 10, 0, 20, size);
  }

  const maps = buildNormalAndRoughnessFromHeight(heightC, 1.9, 2.0, 1.4, 0.34, 0.64, true);
  return {
    albedo: configureTexture(albedoC, true, 2.0, 1.4),
    normal: maps.normal,
    roughness: maps.roughness,
  };
}

function buildBoneTextures(): {
  albedo: THREE.CanvasTexture;
  normal: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
} {
  const size = 512;
  const [albedoC, aCtx] = makeCanvas(size);
  const [heightC, hCtx] = makeCanvas(size);
  const rng = createRng(21931);

  const grad = aCtx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#EBE2D2');
  grad.addColorStop(0.5, '#DFD3BF');
  grad.addColorStop(1, '#D2C5AE');
  aCtx.fillStyle = grad;
  aCtx.fillRect(0, 0, size, size);

  hCtx.fillStyle = '#888888';
  hCtx.fillRect(0, 0, size, size);

  // Cortical bone pores & Haversian osteon micro-grain
  for (let i = 0; i < 800; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 0.6 + rng() * 2.2;
    const dark = rng() > 0.44;
    aCtx.fillStyle = dark ? 'rgba(148, 130, 106, 0.16)' : 'rgba(254, 250, 244, 0.18)';
    aCtx.beginPath();
    aCtx.arc(x, y, r, 0, Math.PI * 2);
    aCtx.fill();

    hCtx.fillStyle = dark ? 'rgba(84, 84, 84, 0.32)' : 'rgba(176, 176, 176, 0.25)';
    hCtx.beginPath();
    hCtx.arc(x, y, r, 0, Math.PI * 2);
    hCtx.fill();
  }

  for (let i = 0; i < 160; i++) {
    const x = rng() * size;
    aCtx.strokeStyle = 'rgba(142, 126, 102, 0.14)';
    aCtx.lineWidth = 0.8 + rng() * 1.4;
    hCtx.strokeStyle = 'rgba(110, 110, 110, 0.25)';
    hCtx.lineWidth = 1.0;
    const dx = (rng() - 0.5) * 16;
    for (const ctx of [aCtx, hCtx]) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + dx, size);
      ctx.stroke();
    }
  }

  const maps = buildNormalAndRoughnessFromHeight(heightC, 1.5, 1, 1, 0.36, 0.58, true);
  return {
    albedo: configureTexture(albedoC, true, 1, 1),
    normal: maps.normal,
    roughness: maps.roughness,
  };
}

function buildHeartTextures(): {
  albedo: THREE.CanvasTexture;
  normal: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
} {
  const size = 512;
  const [albedoC, aCtx] = makeCanvas(size);
  const [heightC, hCtx] = makeCanvas(size);
  const rng = createRng(88411);

  aCtx.fillStyle = '#872226';
  aCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);

  // Diagonal helical myocardial fiber bundles
  for (let i = 0; i < 340; i++) {
    const y = rng() * size;
    aCtx.strokeStyle =
      rng() > 0.45
        ? `rgba(174, 56, 58, ${0.2 + rng() * 0.24})`
        : `rgba(74, 16, 18, ${0.22 + rng() * 0.24})`;
    aCtx.lineWidth = 1.1 + rng() * 2.2;
    hCtx.strokeStyle =
      rng() > 0.5 ? `rgba(195, 195, 195, 0.24)` : `rgba(58, 58, 58, 0.24)`;
    hCtx.lineWidth = 1.5;

    for (const ctx of [aCtx, hCtx]) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(size * 0.33, y - 24, size * 0.66, y + 24, size, y - 10);
      ctx.stroke();
    }
  }

  // Subepicardial adipose marbling
  for (let i = 0; i < 34; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rad = 10 + rng() * 22;
    const g = aCtx.createRadialGradient(x, y, 2, x, y, rad);
    g.addColorStop(0, 'rgba(235, 196, 114, 0.34)');
    g.addColorStop(1, 'rgba(235, 196, 114, 0)');
    aCtx.fillStyle = g;
    aCtx.beginPath();
    aCtx.arc(x, y, rad, 0, Math.PI * 2);
    aCtx.fill();
  }

  // Branching epicardial arterioles & cardiac venules
  drawBranchingVessels(aCtx, rng, size, 28, 'rgba(196, 36, 40, 0.42)', 1.8);
  drawBranchingVessels(aCtx, rng, size, 18, 'rgba(42, 64, 112, 0.36)', 1.5);

  const maps = buildNormalAndRoughnessFromHeight(heightC, 1.9, 1, 1, 0.16, 0.42, true);
  return {
    albedo: configureTexture(albedoC, true, 1, 1),
    normal: maps.normal,
    roughness: maps.roughness,
  };
}

function buildBrainTextures(): {
  albedo: THREE.CanvasTexture;
  normal: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
} {
  const size = 512;
  const [albedoC, aCtx] = makeCanvas(size);
  const [heightC, hCtx] = makeCanvas(size);
  const rng = createRng(55902);

  aCtx.fillStyle = '#D2A399';
  aCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#484848';
  hCtx.fillRect(0, 0, size, size);

  // Deep meandering cortical gyri ridges + dark sulcal fissures
  for (let i = 0; i < 125; i++) {
    let x = rng() * size;
    let y = rng() * size;
    const steps = 10 + Math.floor(rng() * 10);

    aCtx.lineCap = 'round';
    aCtx.lineJoin = 'round';
    hCtx.lineCap = 'round';
    hCtx.lineJoin = 'round';

    const pts: Array<[number, number]> = [[x, y]];
    let angle = rng() * Math.PI * 2;
    for (let s = 0; s < steps; s++) {
      angle += (rng() - 0.5) * 1.45;
      x += Math.cos(angle) * 20;
      y += Math.sin(angle) * 20;
      pts.push([x, y]);
    }

    // Sulcus shadow groove
    aCtx.strokeStyle = 'rgba(108, 52, 48, 0.52)';
    aCtx.lineWidth = 18;
    hCtx.strokeStyle = 'rgba(24, 24, 24, 0.78)';
    hCtx.lineWidth = 18;
    for (const ctx of [aCtx, hCtx]) {
      ctx.beginPath();
      pts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.stroke();
    }

    // Elevated convex gyrus crest
    aCtx.strokeStyle = 'rgba(234, 198, 189, 0.82)';
    aCtx.lineWidth = 11;
    hCtx.strokeStyle = 'rgba(240, 240, 240, 0.88)';
    hCtx.lineWidth = 11;
    for (const ctx of [aCtx, hCtx]) {
      ctx.beginPath();
      pts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.stroke();
    }
  }

  // Pia mater cortical microvascular arborizations
  drawBranchingVessels(aCtx, rng, size, 32, 'rgba(148, 36, 44, 0.36)', 1.2);

  const maps = buildNormalAndRoughnessFromHeight(heightC, 2.8, 1, 1, 0.22, 0.54, true);
  return {
    albedo: configureTexture(albedoC, true, 1, 1),
    normal: maps.normal,
    roughness: maps.roughness,
  };
}

function buildLungTextures(): {
  albedo: THREE.CanvasTexture;
  normal: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
} {
  const size = 512;
  const [albedoC, aCtx] = makeCanvas(size);
  const [heightC, hCtx] = makeCanvas(size);
  const rng = createRng(77123);

  aCtx.fillStyle = '#C28287';
  aCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#929292';
  hCtx.fillRect(0, 0, size, size);

  // Polygonal secondary pulmonary lobule marbling + interlobular septa
  for (let i = 0; i < 420; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 6 + rng() * 13;
    aCtx.fillStyle =
      rng() > 0.5 ? 'rgba(222, 166, 170, 0.28)' : 'rgba(138, 86, 94, 0.24)';
    aCtx.strokeStyle = 'rgba(84, 52, 60, 0.34)';
    aCtx.lineWidth = 1.25;
    hCtx.fillStyle = 'rgba(204, 204, 204, 0.24)';
    hCtx.strokeStyle = 'rgba(42, 42, 42, 0.45)';
    hCtx.lineWidth = 1.4;

    for (const ctx of [aCtx, hCtx]) {
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const ang = (k / 6) * Math.PI * 2 + (k % 2) * 0.14;
        const px = x + Math.cos(ang) * r;
        const py = y + Math.sin(ang) * r;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  const maps = buildNormalAndRoughnessFromHeight(heightC, 1.8, 1, 1, 0.24, 0.48, true);
  return {
    albedo: configureTexture(albedoC, true, 1, 1),
    normal: maps.normal,
    roughness: maps.roughness,
  };
}

function buildLiverTextures(): {
  albedo: THREE.CanvasTexture;
  normal: THREE.CanvasTexture;
} {
  const size = 512;
  const [albedoC, aCtx] = makeCanvas(size);
  const [heightC, hCtx] = makeCanvas(size);
  const rng = createRng(33409);

  const grad = aCtx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#782A26');
  grad.addColorStop(0.55, '#621F1C');
  grad.addColorStop(1, '#501615');
  aCtx.fillStyle = grad;
  aCtx.fillRect(0, 0, size, size);

  hCtx.fillStyle = '#888888';
  hCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 520; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 4 + rng() * 12;
    aCtx.fillStyle =
      rng() > 0.5 ? 'rgba(136, 52, 46, 0.16)' : 'rgba(56, 15, 14, 0.18)';
    aCtx.beginPath();
    aCtx.arc(x, y, r, 0, Math.PI * 2);
    aCtx.fill();

    hCtx.fillStyle = rng() > 0.5 ? 'rgba(162, 162, 162, 0.18)' : 'rgba(104, 104, 104, 0.18)';
    hCtx.beginPath();
    hCtx.arc(x, y, r, 0, Math.PI * 2);
    hCtx.fill();
  }

  const maps = buildNormalAndRoughnessFromHeight(heightC, 1.1, 1, 1, 0.18, 0.34, true);
  maps.roughness.dispose();
  return {
    albedo: configureTexture(albedoC, true, 1, 1),
    normal: maps.normal,
  };
}

function buildVisceraTextures(): {
  albedo: THREE.CanvasTexture;
  normal: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
} {
  const size = 512;
  const [albedoC, aCtx] = makeCanvas(size);
  const [heightC, hCtx] = makeCanvas(size);
  const rng = createRng(91234);

  aCtx.fillStyle = '#CE897A';
  aCtx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 110; i++) {
    const y = rng() * size;
    aCtx.strokeStyle = 'rgba(176, 98, 86, 0.28)';
    aCtx.lineWidth = 3 + rng() * 5;
    hCtx.strokeStyle = 'rgba(208, 208, 208, 0.38)';
    hCtx.lineWidth = 4;
    for (const ctx of [aCtx, hCtx]) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(size * 0.3, y - 18, size * 0.7, y + 18, size, y);
      ctx.stroke();
    }
  }

  drawBranchingVessels(aCtx, rng, size, 24, 'rgba(164, 46, 48, 0.28)', 1.1);

  const maps = buildNormalAndRoughnessFromHeight(heightC, 1.9, 1, 1, 0.22, 0.46, true);
  return {
    albedo: configureTexture(albedoC, true, 1, 1),
    normal: maps.normal,
    roughness: maps.roughness,
  };
}

function buildFloorVignette(): THREE.CanvasTexture {
  const size = 512;
  const [c, ctx] = makeCanvas(size);
  const g = ctx.createRadialGradient(size / 2, size / 2, 16, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(0, 0, 0, 0.74)');
  g.addColorStop(0.45, 'rgba(10, 26, 36, 0.36)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

let cachedSet: AnatomicalTextureSet | null = null;

export function getAnatomicalTextures(): AnatomicalTextureSet {
  if (cachedSet) return cachedSet;

  const muscle = buildMuscleTextures();
  const bone = buildBoneTextures();
  const heart = buildHeartTextures();
  const brain = buildBrainTextures();
  const lung = buildLungTextures();
  const liver = buildLiverTextures();
  const viscera = buildVisceraTextures();
  const floorVignette = buildFloorVignette();

  cachedSet = {
    muscleAlbedo: muscle.albedo,
    muscleNormal: muscle.normal,
    muscleRoughness: muscle.roughness,
    boneAlbedo: bone.albedo,
    boneNormal: bone.normal,
    boneRoughness: bone.roughness,
    heartAlbedo: heart.albedo,
    heartNormal: heart.normal,
    heartRoughness: heart.roughness,
    brainAlbedo: brain.albedo,
    brainNormal: brain.normal,
    brainRoughness: brain.roughness,
    lungAlbedo: lung.albedo,
    lungNormal: lung.normal,
    lungRoughness: lung.roughness,
    liverAlbedo: liver.albedo,
    liverNormal: liver.normal,
    visceraAlbedo: viscera.albedo,
    visceraNormal: viscera.normal,
    visceraRoughness: viscera.roughness,
    floorVignette,
    dispose: () => {
      muscle.albedo.dispose();
      muscle.normal.dispose();
      muscle.roughness.dispose();
      bone.albedo.dispose();
      bone.normal.dispose();
      bone.roughness.dispose();
      heart.albedo.dispose();
      heart.normal.dispose();
      heart.roughness.dispose();
      brain.albedo.dispose();
      brain.normal.dispose();
      brain.roughness.dispose();
      lung.albedo.dispose();
      lung.normal.dispose();
      lung.roughness.dispose();
      liver.albedo.dispose();
      liver.normal.dispose();
      viscera.albedo.dispose();
      viscera.normal.dispose();
      viscera.roughness.dispose();
      floorVignette.dispose();
      cachedSet = null;
    },
  };

  return cachedSet;
}
