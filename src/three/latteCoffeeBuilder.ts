import * as THREE from 'three';

export interface LatteArtDrawerState {
  artProgress: number;
  glowIntensity: number;
  streamActive: boolean;
  pourXNorm: number;
  pourYNorm: number;
  ripplePhase: number;
}

export interface LatteCoffeeAssembly {
  root: THREE.Group;
  hitbox: THREE.Mesh;
  pitcherGroup: THREE.Group;
  spoutAnchor: THREE.Object3D;
  pourStreamMesh: THREE.Mesh;
  pourStreamGeo: THREE.BufferGeometry;
  cremaMat: THREE.MeshPhysicalMaterial;
  cremaTexture: THREE.CanvasTexture;
  updateLatteArt: (state: LatteArtDrawerState) => void;
  updatePourStream: (
    spoutLocal: THREE.Vector3,
    splashLocal: THREE.Vector3,
    dropReach: number,
    widthScale: number,
  ) => void;
  portalGlowDisc: THREE.Mesh;
  portalRings: THREE.Mesh[];
  portalLight: THREE.PointLight;
  steamPuffs: Array<{
    mesh: THREE.Mesh;
    baseX: number;
    baseY: number;
    baseZ: number;
    speed: number;
    phase: number;
    baseScale: number;
  }>;
  motes: Array<{
    mesh: THREE.Mesh;
    baseX: number;
    baseY: number;
    baseZ: number;
    speed: number;
    phase: number;
    baseScale: number;
  }>;
  disposables: {
    geometries: THREE.BufferGeometry[];
    materials: THREE.Material[];
    textures: THREE.Texture[];
  };
}

export const LIQUID_Y = 1.38;
export const CUP_TOP_Y = 1.56;
export const PITCHER_IDLE_POS = { x: 2.86, y: 0.06, z: -0.92 };
export const PITCHER_POUR_POS = { x: 1.16, y: 2.34, z: 0.02 };

export function detectSoftwareGl(): boolean {
  if (typeof document === 'undefined') return true;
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

export function scheduleAfterDraw(
  renderer: THREE.WebGLRenderer,
  cb: () => void,
  registerTimer: (id: number) => void,
): void {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  if (gl && typeof gl.fenceSync === 'function') {
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        registerTimer(window.setTimeout(poll, 5));
      } else {
        if (sync) gl.deleteSync(sync);
        registerTimer(window.setTimeout(cb, 80));
      }
    };
    registerTimer(window.setTimeout(poll, 5));
  } else {
    registerTimer(window.setTimeout(cb, 80));
  }
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Watertight closed Lathe profile points (exterior bottom->up->rim->inner wall down->inner floor).
 * Guaranteed outward normals on exterior and inward/upward normals on inner cavity.
 */
export function buildClosedCupProfile(): THREE.Vector2[] {
  return [
    new THREE.Vector2(0.0, 0.14),
    new THREE.Vector2(0.84, 0.14),
    new THREE.Vector2(0.89, 0.17),
    new THREE.Vector2(0.85, 0.22),
    new THREE.Vector2(0.94, 0.34),
    new THREE.Vector2(1.14, 0.56),
    new THREE.Vector2(1.37, 0.84),
    new THREE.Vector2(1.55, 1.12),
    new THREE.Vector2(1.67, 1.36),
    new THREE.Vector2(1.72, 1.52),
    new THREE.Vector2(1.73, 1.56),
    new THREE.Vector2(1.69, 1.595),
    new THREE.Vector2(1.63, 1.595),
    new THREE.Vector2(1.59, 1.56),
    new THREE.Vector2(1.56, 1.46),
    new THREE.Vector2(1.52, 1.36),
    new THREE.Vector2(1.38, 1.08),
    new THREE.Vector2(1.17, 0.78),
    new THREE.Vector2(0.93, 0.50),
    new THREE.Vector2(0.68, 0.34),
    new THREE.Vector2(0.0, 0.30),
  ];
}

export function buildClosedSaucerProfile(): THREE.Vector2[] {
  return [
    new THREE.Vector2(0.0, 0.02),
    new THREE.Vector2(1.24, 0.02),
    new THREE.Vector2(1.98, 0.14),
    new THREE.Vector2(2.22, 0.31),
    new THREE.Vector2(2.24, 0.35),
    new THREE.Vector2(2.18, 0.375),
    new THREE.Vector2(2.12, 0.345),
    new THREE.Vector2(1.88, 0.21),
    new THREE.Vector2(1.16, 0.145),
    new THREE.Vector2(0.0, 0.14),
  ];
}

export function buildClosedPitcherProfile(): THREE.Vector2[] {
  return [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.56, 0.0),
    new THREE.Vector2(0.59, 0.055),
    new THREE.Vector2(0.57, 0.44),
    new THREE.Vector2(0.47, 0.96),
    new THREE.Vector2(0.48, 1.14),
    new THREE.Vector2(0.515, 1.24),
    new THREE.Vector2(0.49, 1.27),
    new THREE.Vector2(0.45, 1.25),
    new THREE.Vector2(0.425, 1.12),
    new THREE.Vector2(0.41, 0.95),
    new THREE.Vector2(0.50, 0.44),
    new THREE.Vector2(0.50, 0.14),
    new THREE.Vector2(0.0, 0.14),
  ];
}

function createGoldPlaqueTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 192);
  grad.addColorStop(0, '#0C3D34');
  grad.addColorStop(1, '#062620');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = '#FFCA28';
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 488, 168);

  ctx.strokeStyle = 'rgba(229, 198, 160, 0.65)';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, 464, 144);

  ctx.fillStyle = '#FAF8F4';
  ctx.font = '600 58px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MERCADO', 256, 86);

  ctx.fillStyle = '#FFCA28';
  ctx.font = '600 22px sans-serif';
  ctx.fillText('COFFEE BAR · KHI', 256, 136);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;
  const grad = ctx.createRadialGradient(c, c, 10, c, c, c);
  grad.addColorStop(0.0, 'rgba(4, 20, 16, 0.64)');
  grad.addColorStop(0.55, 'rgba(4, 20, 16, 0.25)');
  grad.addColorStop(1.0, 'rgba(4, 20, 16, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoftGlowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;
  const grad = ctx.createRadialGradient(c, c, 6, c, c, c);
  grad.addColorStop(0.0, 'rgba(255, 228, 150, 0.88)');
  grad.addColorStop(0.35, 'rgba(244, 178, 52, 0.56)');
  grad.addColorStop(0.72, 'rgba(182, 102, 26, 0.18)');
  grad.addColorStop(1.0, 'rgba(182, 102, 26, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSteamPuffTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;
  const grad = ctx.createRadialGradient(c, c, 4, c, c, c);
  grad.addColorStop(0.0, 'rgba(255, 249, 240, 0.52)');
  grad.addColorStop(0.45, 'rgba(246, 234, 214, 0.22)');
  grad.addColorStop(1.0, 'rgba(246, 234, 214, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createEspressoCremaBaseCanvas(size: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;
  const rand = seededRandom(77);

  // Deep roasted espresso crema base transitioning warmly toward golden tiger edge
  const grad = ctx.createRadialGradient(c, c, size * 0.04, c, c, size * 0.5);
  grad.addColorStop(0.0, '#2B1105');
  grad.addColorStop(0.35, '#431B09');
  grad.addColorStop(0.68, '#662D10');
  grad.addColorStop(0.88, '#461C09');
  grad.addColorStop(0.96, '#2A1004');
  grad.addColorStop(1.0, '#1D0A02');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Organic caramelized tiger mottling streaks
  for (let i = 0; i < 85; i += 1) {
    const ang = rand() * Math.PI * 2;
    const dist = (0.08 + rand() * 0.36) * size;
    const x = c + Math.cos(ang) * dist;
    const y = c + Math.sin(ang) * dist;
    const r = (0.025 + rand() * 0.075) * size;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    const bright = rand() > 0.45;
    g.addColorStop(0, bright ? 'rgba(186, 114, 52, 0.24)' : 'rgba(54, 21, 7, 0.28)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Velvety fine espresso micro-bubbles
  for (let i = 0; i < 1100; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.6 + rand() * 1.6;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(218, 152, 86, 0.16)' : 'rgba(42, 16, 6, 0.18)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvas;
}

function drawCurvedRosettaPetal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  length: number,
  width: number,
  angleRad: number,
  alpha: number,
) {
  if (length <= 1 || alpha <= 0.01) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angleRad);
  ctx.globalAlpha = alpha;

  // Outer warm caramel crema border for sharp espresso contrast
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-width * 0.68, -length * 0.32, -width * 0.48, -length * 0.85, 0, -length);
  ctx.bezierCurveTo(width * 0.48, -length * 0.85, width * 0.68, -length * 0.32, 0, 0);
  ctx.closePath();
  ctx.fillStyle = 'rgba(212, 168, 114, 0.58)';
  ctx.fill();

  // Velvety ivory microfoam inner leaf
  const il = length * 0.88;
  const iw = width * 0.78;
  ctx.beginPath();
  ctx.moveTo(0, -length * 0.04);
  ctx.bezierCurveTo(-iw * 0.64, -il * 0.34, -iw * 0.44, -il * 0.86, 0, -il);
  ctx.bezierCurveTo(iw * 0.44, -il * 0.86, iw * 0.64, -il * 0.34, 0, -length * 0.04);
  ctx.closePath();

  const fillGrad = ctx.createLinearGradient(0, 0, 0, -il);
  fillGrad.addColorStop(0.0, '#E8CCA0');
  fillGrad.addColorStop(0.35, '#FBF3E2');
  fillGrad.addColorStop(1.0, '#FFFDF7');
  ctx.fillStyle = fillGrad;
  ctx.fill();
  ctx.restore();
}

function drawClassicHeart(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  alpha: number,
) {
  if (radius <= 2 || alpha <= 0.01) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(0, radius * 0.78);
  ctx.bezierCurveTo(-radius * 1.15, radius * 0.12, -radius * 0.96, -radius * 0.72, 0, -radius * 0.25);
  ctx.bezierCurveTo(radius * 0.96, -radius * 0.72, radius * 1.15, radius * 0.12, 0, radius * 0.78);
  ctx.closePath();

  const g = ctx.createRadialGradient(0, -radius * 0.1, radius * 0.05, 0, 0, radius * 1.1);
  g.addColorStop(0.0, '#FFFDF7');
  g.addColorStop(0.7, '#F7EAD2');
  g.addColorStop(1.0, '#DDBB8A');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
}

const STREAM_RADIAL = 14;
const STREAM_HEIGHT_STEPS = 16;

function createPourStreamGeometry(): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const ringVerts = (STREAM_HEIGHT_STEPS + 1) * STREAM_RADIAL;
  const totalVerts = ringVerts + 2; // + top center cap + bottom center cap
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);

  for (let j = 0; j <= STREAM_HEIGHT_STEPS; j += 1) {
    const v = j / STREAM_HEIGHT_STEPS;
    for (let i = 0; i < STREAM_RADIAL; i += 1) {
      const idx = j * STREAM_RADIAL + i;
      uvs[idx * 2] = i / STREAM_RADIAL;
      uvs[idx * 2 + 1] = v;
    }
  }
  uvs[ringVerts * 2] = 0.5;
  uvs[ringVerts * 2 + 1] = 0;
  uvs[(ringVerts + 1) * 2] = 0.5;
  uvs[(ringVerts + 1) * 2 + 1] = 1;

  const indices: number[] = [];
  for (let j = 0; j < STREAM_HEIGHT_STEPS; j += 1) {
    for (let i = 0; i < STREAM_RADIAL; i += 1) {
      const nextI = (i + 1) % STREAM_RADIAL;
      const a = j * STREAM_RADIAL + i;
      const b = j * STREAM_RADIAL + nextI;
      const c = (j + 1) * STREAM_RADIAL + nextI;
      const d = (j + 1) * STREAM_RADIAL + i;
      indices.push(a, d, c, a, c, b);
    }
  }

  // Closed top & bottom cap fans so there are ZERO open ends or invisible shells
  const topCenter = ringVerts;
  const botCenter = ringVerts + 1;
  for (let i = 0; i < STREAM_RADIAL; i += 1) {
    const nextI = (i + 1) % STREAM_RADIAL;
    indices.push(topCenter, i, nextI);
    const botStart = STREAM_HEIGHT_STEPS * STREAM_RADIAL;
    indices.push(botCenter, botStart + nextI, botStart + i);
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

const _pCur = new THREE.Vector3();
const _pNext = new THREE.Vector3();
const _tangent = new THREE.Vector3();
const _sideX = new THREE.Vector3();
const _sideZ = new THREE.Vector3(0, 0, 1);

function evaluateStreamPoint(
  spout: THREE.Vector3,
  tip: THREE.Vector3,
  s: number,
  out: THREE.Vector3,
): void {
  const horiz = spout.x + (tip.x - spout.x) * s + (spout.x - tip.x) * 0.12 * s * (1 - s);
  const depth = spout.z + (tip.z - spout.z) * s;
  const grav = s * s * 0.58 + s * 0.42;
  const vert = spout.y + (tip.y - spout.y) * grav;
  out.set(horiz, vert, depth);
}

function updatePourStreamBuffer(
  geo: THREE.BufferGeometry,
  spoutLocal: THREE.Vector3,
  splashLocal: THREE.Vector3,
  dropReach: number,
  widthScale: number,
): void {
  const posAttr = geo.getAttribute('position') as THREE.BufferAttribute;
  const ringVerts = (STREAM_HEIGHT_STEPS + 1) * STREAM_RADIAL;
  const tip = new THREE.Vector3().lerpVectors(spoutLocal, splashLocal, Math.max(0.05, dropReach));

  for (let j = 0; j <= STREAM_HEIGHT_STEPS; j += 1) {
    const s = j / STREAM_HEIGHT_STEPS;
    evaluateStreamPoint(spoutLocal, tip, s, _pCur);
    evaluateStreamPoint(spoutLocal, tip, Math.min(1, s + 0.02), _pNext);
    if (j === STREAM_HEIGHT_STEPS) {
      evaluateStreamPoint(spoutLocal, tip, Math.max(0, s - 0.02), _pNext);
      _tangent.subVectors(_pCur, _pNext).normalize();
    } else {
      _tangent.subVectors(_pNext, _pCur).normalize();
    }
    if (_tangent.lengthSq() < 1e-6) {
      _tangent.set(0, -1, 0);
    }

    _sideX.crossVectors(_sideZ, _tangent).normalize();
    if (_sideX.lengthSq() < 1e-6) {
      _sideX.set(1, 0, 0);
    }
    const localZ = new THREE.Vector3().crossVectors(_tangent, _sideX).normalize();

    const r = (0.052 - 0.017 * s) * widthScale;

    for (let i = 0; i < STREAM_RADIAL; i += 1) {
      const ang = (i / STREAM_RADIAL) * Math.PI * 2;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      const idx = j * STREAM_RADIAL + i;
      posAttr.setXYZ(
        idx,
        _pCur.x + (_sideX.x * cosA + localZ.x * sinA) * r,
        _pCur.y + (_sideX.y * cosA + localZ.y * sinA) * r,
        _pCur.z + (_sideX.z * cosA + localZ.z * sinA) * r,
      );
    }
  }

  posAttr.setXYZ(ringVerts, spoutLocal.x, spoutLocal.y, spoutLocal.z);
  posAttr.setXYZ(ringVerts + 1, tip.x, tip.y, tip.z);
  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
}

export function buildLatteCoffeeAssembly(renderer: THREE.WebGLRenderer): LatteCoffeeAssembly {
  const maxAniso = renderer.capabilities?.getMaxAnisotropy?.() ?? 4;
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  const root = new THREE.Group();
  root.name = 'mercadoLatteCoffeeAssembly';

  // Textures
  const plaqueTex = trackTex(createGoldPlaqueTexture(maxAniso));
  const shadowTex = trackTex(createContactShadowTexture());
  const glowTex = trackTex(createSoftGlowTexture());
  const steamTex = trackTex(createSteamPuffTexture());

  const LATTE_CANVAS_SIZE = 1024;
  const cremaBaseCanvas = createEspressoCremaBaseCanvas(LATTE_CANVAS_SIZE);
  const latteCanvas = document.createElement('canvas');
  latteCanvas.width = LATTE_CANVAS_SIZE;
  latteCanvas.height = LATTE_CANVAS_SIZE;
  const latteCtx = latteCanvas.getContext('2d')!;
  latteCtx.drawImage(cremaBaseCanvas, 0, 0);

  const cremaTexture = trackTex(new THREE.CanvasTexture(latteCanvas));
  cremaTexture.colorSpace = THREE.SRGBColorSpace;
  cremaTexture.anisotropy = maxAniso;
  cremaTexture.needsUpdate = true;

  // Materials (varied roughness & metalness for authentic studio response)
  const forestCeramicMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x093b32,
      roughness: 0.28,
      metalness: 0.05,
      clearcoat: 0.65,
      clearcoatRoughness: 0.2,
    }),
  );

  const ivoryCeramicMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf4efe6,
      roughness: 0.34,
      metalness: 0.04,
      clearcoat: 0.5,
      clearcoatRoughness: 0.24,
    }),
  );

  const brassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe7bb50,
      roughness: 0.22,
      metalness: 0.92,
      clearcoat: 0.24,
    }),
  );

  const brushedSteelMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd6dbde,
      roughness: 0.2,
      metalness: 0.94,
      clearcoat: 0.28,
    }),
  );

  const walnutMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b2112,
      roughness: 0.62,
      metalness: 0.04,
    }),
  );

  const milkMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xfbf4e4,
      roughness: 0.24,
      metalness: 0.0,
      clearcoat: 0.6,
      clearcoatRoughness: 0.18,
    }),
  );

  const cremaMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: cremaTexture,
      color: 0xffffff,
      roughness: 0.42,
      metalness: 0.02,
      clearcoat: 0.22,
      clearcoatRoughness: 0.28,
      envMapIntensity: 0.36,
    }),
  );

  const plaqueFaceMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: plaqueTex,
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.05,
    }),
  );

  // Soft grounded contact shadows on plinth
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    }),
  );
  const saucerShadowGeo = trackGeo(new THREE.CircleGeometry(3.25, 48));
  const saucerShadow = new THREE.Mesh(saucerShadowGeo, shadowMat);
  saucerShadow.rotation.x = -Math.PI / 2;
  saucerShadow.position.y = 0.008;
  root.add(saucerShadow);

  // 1. Turned Ivory Ceramic Saucer + Brushed Gold Inner Rim
  const saucerGeo = trackGeo(new THREE.LatheGeometry(buildClosedSaucerProfile(), 64));
  const saucerMesh = new THREE.Mesh(saucerGeo, ivoryCeramicMat);
  saucerMesh.castShadow = true;
  saucerMesh.receiveShadow = true;
  root.add(saucerMesh);

  const saucerRimGeo = trackGeo(new THREE.TorusGeometry(2.20, 0.022, 12, 72));
  const saucerRim = new THREE.Mesh(saucerRimGeo, brassMat);
  saucerRim.rotation.x = Math.PI / 2;
  saucerRim.position.y = 0.362;
  root.add(saucerRim);

  // 2. Hero Deep Forest Latte Bowl Cup (100% closed manifold ceramic walls + ear handle)
  const cupGroup = new THREE.Group();
  cupGroup.name = 'mercadoLatteCup';
  root.add(cupGroup);

  const cupGeo = trackGeo(new THREE.LatheGeometry(buildClosedCupProfile(), 72));
  const cupMesh = new THREE.Mesh(cupGeo, forestCeramicMat);
  cupMesh.castShadow = true;
  cupMesh.receiveShadow = true;
  cupGroup.add(cupMesh);

  // Champagne-gold rim trim seated cleanly on peak of ceramic lip
  const cupRimGeo = trackGeo(new THREE.TorusGeometry(1.66, 0.024, 12, 72));
  const cupRim = new THREE.Mesh(cupRimGeo, brassMat);
  cupRim.rotation.x = Math.PI / 2;
  cupRim.position.y = 1.592;
  cupGroup.add(cupRim);

  // Sculpted planar XY ear handle on -X side (ends tucked cleanly inside solid ceramic wall)
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.58, 1.36, 0),
    new THREE.Vector3(-2.06, 1.34, 0),
    new THREE.Vector3(-2.24, 1.04, 0),
    new THREE.Vector3(-1.96, 0.70, 0),
    new THREE.Vector3(-1.12, 0.56, 0),
  ]);
  const handleGeo = trackGeo(new THREE.TubeGeometry(handleCurve, 36, 0.098, 14, false));
  const handleMesh = new THREE.Mesh(handleGeo, forestCeramicMat);
  handleMesh.castShadow = true;
  handleMesh.receiveShadow = true;
  cupGroup.add(handleMesh);

  // Sculpted cylindrical-arc brass & forest plaque curving flush around cup flare (zero protruding corners)
  const badgeGeo = trackGeo(new THREE.BoxGeometry(1.04, 0.36, 0.065, 20, 2, 1));
  const bPos = badgeGeo.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < bPos.count; i += 1) {
    const vx = bPos.getX(i);
    const vy = bPos.getY(i);
    const vz = bPos.getZ(i);
    const theta = vx / 1.46;
    const cupSurfaceR = 1.434 + vy * 0.643;
    const radialR = cupSurfaceR + (vz + 0.012);
    bPos.setXYZ(i, Math.sin(theta) * radialR, 0.94 + vy, Math.cos(theta) * radialR);
  }
  bPos.needsUpdate = true;
  badgeGeo.computeVertexNormals();

  const badgeMesh = new THREE.Mesh(badgeGeo, [
    brassMat,
    brassMat,
    brassMat,
    brassMat,
    plaqueFaceMat,
    brassMat,
  ]);
  badgeMesh.castShadow = true;
  cupGroup.add(badgeMesh);

  // 3. Espresso Crema Surface (tucked seamlessly 0.03 inside ceramic inner wall at LIQUID_Y = 1.38)
  const cremaGeo = trackGeo(new THREE.CircleGeometry(1.555, 72));
  const cremaMesh = new THREE.Mesh(cremaGeo, cremaMat);
  cremaMesh.rotation.x = -Math.PI / 2;
  cremaMesh.position.y = LIQUID_Y;
  cremaMesh.receiveShadow = true;
  cupGroup.add(cremaMesh);

  // Subtle warm coffee bean accents resting grounded on ivory saucer rim
  const beanGeo = trackGeo(new THREE.SphereGeometry(0.088, 12, 8));
  beanGeo.scale(1.32, 0.68, 0.92);
  const beanMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b1f10,
      roughness: 0.44,
      metalness: 0.04,
    }),
  );
  [
    { x: 1.42, y: 0.22, z: 1.08, r: 0.5 },
    { x: 1.58, y: 0.23, z: 0.90, r: 1.6 },
    { x: -1.44, y: 0.22, z: 1.12, r: 2.2 },
  ].forEach((b) => {
    const bean = new THREE.Mesh(beanGeo, beanMat);
    bean.position.set(b.x, b.y, b.z);
    bean.rotation.y = b.r;
    bean.castShadow = true;
    root.add(bean);
  });

  // 4. Grounded Walnut & Brass Coaster + Barista Stainless Steaming Pitcher on Right
  const coasterGroup = new THREE.Group();
  coasterGroup.position.set(PITCHER_IDLE_POS.x, 0.0, PITCHER_IDLE_POS.z);
  root.add(coasterGroup);

  const coasterShadowGeo = trackGeo(new THREE.CircleGeometry(1.12, 32));
  const coasterShadow = new THREE.Mesh(coasterShadowGeo, shadowMat);
  coasterShadow.rotation.x = -Math.PI / 2;
  coasterShadow.position.y = 0.008;
  coasterGroup.add(coasterShadow);

  const coasterBaseGeo = trackGeo(new THREE.CylinderGeometry(0.76, 0.80, 0.06, 40));
  const coasterBase = new THREE.Mesh(coasterBaseGeo, walnutMat);
  coasterBase.position.y = 0.03;
  coasterBase.castShadow = true;
  coasterBase.receiveShadow = true;
  coasterGroup.add(coasterBase);

  const coasterRingGeo = trackGeo(new THREE.TorusGeometry(0.75, 0.018, 10, 48));
  const coasterRing = new THREE.Mesh(coasterRingGeo, brassMat);
  coasterRing.rotation.x = Math.PI / 2;
  coasterRing.position.y = 0.056;
  coasterGroup.add(coasterRing);

  // Pitcher Group (closed solid body + solid sculpted spout + milk pool + strap handle + spoutAnchor)
  const pitcherGroup = new THREE.Group();
  pitcherGroup.name = 'baristaMilkPitcher';
  pitcherGroup.position.set(PITCHER_IDLE_POS.x, PITCHER_IDLE_POS.y, PITCHER_IDLE_POS.z);
  pitcherGroup.rotation.set(0, 0.24, 0);
  root.add(pitcherGroup);

  const pitcherBodyGeo = trackGeo(new THREE.LatheGeometry(buildClosedPitcherProfile(), 56));
  const pitcherBodyMesh = new THREE.Mesh(pitcherBodyGeo, brushedSteelMat);
  pitcherBodyMesh.castShadow = true;
  pitcherBodyMesh.receiveShadow = true;
  pitcherGroup.add(pitcherBodyMesh);

  // Steamed velvety milk pool visible inside pitcher cavity
  const pitcherMilkGeo = trackGeo(new THREE.CylinderGeometry(0.425, 0.48, 0.56, 36));
  const pitcherMilkMesh = new THREE.Mesh(pitcherMilkGeo, milkMat);
  pitcherMilkMesh.position.y = 0.44;
  pitcherGroup.add(pitcherMilkMesh);

  // Brass waist collar on pitcher
  const waistGeo = trackGeo(new THREE.TorusGeometry(0.574, 0.018, 10, 48));
  const waistRing = new THREE.Mesh(waistGeo, brassMat);
  waistRing.rotation.x = Math.PI / 2;
  waistRing.position.y = 0.44;
  pitcherGroup.add(waistRing);

  // Solid sculpted stainless pour spout lip on -X side tucked flush into upper collar wall
  const spoutShape = new THREE.Shape();
  spoutShape.moveTo(0, -0.06);
  spoutShape.lineTo(0.28, -0.14);
  spoutShape.lineTo(0.28, 0.14);
  spoutShape.lineTo(0, 0.06);
  spoutShape.closePath();

  const spoutGeo = trackGeo(
    new THREE.ExtrudeGeometry(spoutShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: 2,
    }),
  );
  spoutGeo.rotateX(Math.PI / 2);
  spoutGeo.rotateY(Math.PI);
  const spoutMesh = new THREE.Mesh(spoutGeo, brushedSteelMat);
  spoutMesh.position.set(-0.41, 1.24, 0);
  spoutMesh.rotation.z = -0.22;
  spoutMesh.castShadow = true;
  pitcherGroup.add(spoutMesh);

  // Strap handle on +X side anchored cleanly inside upper and lower solid pitcher walls
  const pHandleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.44, 1.12, 0),
    new THREE.Vector3(0.84, 1.09, 0),
    new THREE.Vector3(0.89, 0.68, 0),
    new THREE.Vector3(0.74, 0.34, 0),
    new THREE.Vector3(0.51, 0.22, 0),
  ]);
  const pHandleGeo = trackGeo(new THREE.TubeGeometry(pHandleCurve, 28, 0.056, 12, false));
  const pHandleMesh = new THREE.Mesh(pHandleGeo, brushedSteelMat);
  pHandleMesh.castShadow = true;
  pitcherGroup.add(pHandleMesh);

  const spoutAnchor = new THREE.Object3D();
  spoutAnchor.position.set(-0.67, 1.21, 0);
  pitcherGroup.add(spoutAnchor);

  // 5. Dynamic Closed Curved Microfoam Pour Stream (no open caps, updated live during pour!)
  const pourStreamGeo = trackGeo(createPourStreamGeometry());
  const pourStreamMesh = new THREE.Mesh(pourStreamGeo, milkMat);
  pourStreamMesh.visible = false;
  pourStreamMesh.frustumCulled = false;
  pourStreamMesh.castShadow = true;
  root.add(pourStreamMesh);

  // 6. Subtle Ambient Rising Steam Wisps Above Hot Espresso
  const steamPuffGeo = trackGeo(new THREE.PlaneGeometry(0.95, 0.95));
  const steamPuffs: LatteCoffeeAssembly['steamPuffs'] = [];
  for (let i = 0; i < 6; i += 1) {
    const sMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: steamTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    const mesh = new THREE.Mesh(steamPuffGeo, sMat);
    const ang = (i / 6) * Math.PI * 2;
    const baseX = Math.cos(ang) * 0.34;
    const baseZ = Math.sin(ang) * 0.34;
    const baseY = LIQUID_Y + 0.14;
    mesh.position.set(baseX, baseY, baseZ);
    root.add(mesh);
    steamPuffs.push({
      mesh,
      baseX,
      baseY,
      baseZ,
      speed: 0.22 + (i % 3) * 0.05,
      phase: i * 0.19,
      baseScale: 0.72 + (i % 3) * 0.24,
    });
  }

  // 7. Golden Proposal Portal Aura Hovering Cleanly Above Completed Latte Art (zero clipping!)
  const portalGlowGeo = trackGeo(new THREE.CircleGeometry(1.42, 48));
  const portalGlowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const portalGlowDisc = new THREE.Mesh(portalGlowGeo, portalGlowMat);
  portalGlowDisc.rotation.x = -Math.PI / 2;
  portalGlowDisc.position.set(0, LIQUID_Y + 0.035, 0);
  root.add(portalGlowDisc);

  const portalRings: THREE.Mesh[] = [];
  [
    { radius: 0.42, tube: 0.015, yOffset: 0.06, color: 0xfff5d1 },
    { radius: 0.78, tube: 0.016, yOffset: 0.11, color: 0xffca28 },
    { radius: 1.12, tube: 0.014, yOffset: 0.16, color: 0xe5c6a0 },
  ].forEach((cfg) => {
    const rGeo = trackGeo(new THREE.TorusGeometry(cfg.radius, cfg.tube, 10, 56));
    const rMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: cfg.color,
        emissive: cfg.color,
        emissiveIntensity: 0.9,
        roughness: 0.22,
        metalness: 0.72,
        transparent: true,
        opacity: 0,
      }),
    );
    const ring = new THREE.Mesh(rGeo, rMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = LIQUID_Y + cfg.yOffset;
    root.add(ring);
    portalRings.push(ring);
  });

  const portalLight = new THREE.PointLight(0xffcb5c, 0.25, 8.0, 1.5);
  portalLight.position.set(0, LIQUID_Y + 0.75, 0);
  root.add(portalLight);

  // Subtle floating warm sugar/crema light motes rising softly during reveal
  const moteGeo = trackGeo(new THREE.SphereGeometry(0.022, 8, 6));
  const motes: LatteCoffeeAssembly['motes'] = [];
  for (let i = 0; i < 14; i += 1) {
    const mMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xffe484 : 0xfff8df,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );
    const mesh = new THREE.Mesh(moteGeo, mMat);
    const ang = (i / 14) * Math.PI * 2;
    const rad = 0.22 + (i % 4) * 0.22;
    const baseX = Math.cos(ang) * rad;
    const baseZ = Math.sin(ang) * rad;
    const baseY = LIQUID_Y + 0.08 + (i % 3) * 0.12;
    mesh.position.set(baseX, baseY, baseZ);
    root.add(mesh);
    motes.push({
      mesh,
      baseX,
      baseY,
      baseZ,
      speed: 0.42 + (i % 3) * 0.14,
      phase: i * 0.54,
      baseScale: 0.65 + (i % 3) * 0.32,
    });
  }

  // Real-time Rosetta & Crown Heart Latte Art Painter
  let lastArtKey = '';
  const updateLatteArt = (state: LatteArtDrawerState) => {
    const quantArt = Math.round(state.artProgress * 120) / 120;
    const quantGlow = Math.round(state.glowIntensity * 40) / 40;
    const quantRipple = state.streamActive ? Math.round(state.ripplePhase * 24) / 24 : -1;
    const key = `${quantArt}|${quantGlow}|${quantRipple}`;
    if (key === lastArtKey) return;
    lastArtKey = key;

    const S = LATTE_CANVAS_SIZE;
    const c = S / 2;

    // 1. Copy crisp seeded espresso crema layer in one draw call
    latteCtx.clearRect(0, 0, S, S);
    latteCtx.drawImage(cremaBaseCanvas, 0, 0);

    if (quantArt > 0.005) {
      // Stage A: Creamy microfoam canvas base bloom near lower-center (+Z facing viewer is bottom of canvas)
      const baseT = Math.min(1, quantArt / 0.22);
      const baseR = S * (0.08 + 0.26 * baseT);
      const baseGrad = latteCtx.createRadialGradient(c, S * 0.56, 4, c, S * 0.56, baseR);
      baseGrad.addColorStop(0.0, `rgba(250, 240, 222, ${0.88 * baseT})`);
      baseGrad.addColorStop(0.52, `rgba(222, 184, 134, ${0.52 * baseT})`);
      baseGrad.addColorStop(1.0, 'rgba(135, 70, 28, 0.0)');
      latteCtx.fillStyle = baseGrad;
      latteCtx.beginPath();
      latteCtx.arc(c, S * 0.56, baseR, 0, Math.PI * 2);
      latteCtx.fill();

      // Stage B: 6 Layered Symmetrical Rosetta Leaf Pairs sweeping upward from bottom (+Z) toward crown (-Z)
      const leafT = Math.max(0, Math.min(1, (quantArt - 0.10) / 0.65));
      const leafPairs = [
        { y: 0.66, spread: 0.19, len: 0.21, wid: 0.095, tilt: 1.12 },
        { y: 0.59, spread: 0.21, len: 0.22, wid: 0.092, tilt: 1.02 },
        { y: 0.52, spread: 0.19, len: 0.20, wid: 0.086, tilt: 0.92 },
        { y: 0.45, spread: 0.16, len: 0.175, wid: 0.078, tilt: 0.80 },
        { y: 0.39, spread: 0.13, len: 0.145, wid: 0.068, tilt: 0.68 },
        { y: 0.33, spread: 0.09, len: 0.115, wid: 0.058, tilt: 0.54 },
      ];

      leafPairs.forEach((leaf, idx) => {
        const localStart = idx / leafPairs.length;
        const localGrow = Math.max(0, Math.min(1, (leafT - localStart * 0.72) / 0.28));
        if (localGrow <= 0.01) return;

        // Smooth ease-out leaf unfold
        const ease = 1 - Math.pow(1 - localGrow, 3);
        const cy = S * leaf.y;
        const len = S * leaf.len * ease;
        const wid = S * leaf.wid * ease;
        const ox = S * 0.025;

        // Left petal
        drawCurvedRosettaPetal(latteCtx, c - ox, cy, len, wid, -leaf.tilt, 0.95);
        // Right petal
        drawCurvedRosettaPetal(latteCtx, c + ox, cy, len, wid, leaf.tilt, 0.95);
      });

      // Stage C: Crown Heart at top of Rosetta + crisp center pull-through stroke
      const crownT = Math.max(0, Math.min(1, (quantArt - 0.58) / 0.26));
      if (crownT > 0.01) {
        const easeC = 1 - Math.pow(1 - crownT, 3);
        drawClassicHeart(latteCtx, c, S * 0.26, S * 0.105 * easeC, 0.96);
      }

      const pullT = Math.max(0, Math.min(1, (quantArt - 0.70) / 0.28));
      if (pullT > 0.01) {
        const startY = S * 0.24;
        const endY = startY + S * 0.48 * pullT;
        latteCtx.save();
        latteCtx.lineCap = 'round';
        // Crisp warm espresso contrast groove flanking fine cream center line
        latteCtx.strokeStyle = 'rgba(72, 32, 12, 0.42)';
        latteCtx.lineWidth = 14;
        latteCtx.beginPath();
        latteCtx.moveTo(c, startY);
        latteCtx.lineTo(c, endY);
        latteCtx.stroke();

        latteCtx.strokeStyle = '#FFFDF7';
        latteCtx.lineWidth = 6.5;
        latteCtx.beginPath();
        latteCtx.moveTo(c, startY);
        latteCtx.lineTo(c, endY);
        latteCtx.stroke();
        latteCtx.restore();
      }
    }

    // Active pouring impact splash & concentric microfoam ripples
    if (state.streamActive) {
      const px = c + state.pourXNorm * S;
      const py = c + state.pourYNorm * S;
      const rip = state.ripplePhase % 1;
      for (let rIdx = 0; rIdx < 2; rIdx += 1) {
        const rr = ((rip + rIdx * 0.5) % 1);
        latteCtx.save();
        latteCtx.strokeStyle = `rgba(255, 246, 224, ${(1 - rr) * 0.45})`;
        latteCtx.lineWidth = 3.5;
        latteCtx.beginPath();
        latteCtx.arc(px, py, S * (0.018 + rr * 0.075), 0, Math.PI * 2);
        latteCtx.stroke();
        latteCtx.restore();
      }
      const splashGrad = latteCtx.createRadialGradient(px, py, 2, px, py, S * 0.042);
      splashGrad.addColorStop(0, '#FFFDF7');
      splashGrad.addColorStop(0.6, 'rgba(250, 240, 218, 0.72)');
      splashGrad.addColorStop(1, 'rgba(250, 240, 218, 0)');
      latteCtx.fillStyle = splashGrad;
      latteCtx.beginPath();
      latteCtx.arc(px, py, S * 0.042, 0, Math.PI * 2);
      latteCtx.fill();
    }

    // Stage D: Warm amber golden glow right inside completed rosetta before camera dives
    if (quantGlow > 0.01) {
      const aura = latteCtx.createRadialGradient(c, S * 0.48, 8, c, S * 0.48, S * 0.34);
      aura.addColorStop(0.0, `rgba(255, 232, 165, ${0.42 * quantGlow})`);
      aura.addColorStop(0.45, `rgba(255, 202, 40, ${0.24 * quantGlow})`);
      aura.addColorStop(1.0, 'rgba(255, 202, 40, 0.0)');
      latteCtx.fillStyle = aura;
      latteCtx.fillRect(0, 0, S, S);
    }

    cremaTexture.needsUpdate = true;
  };

  // Simplified collider for tapping/clicking cup or pitcher
  const hitboxGeo = trackGeo(new THREE.CylinderGeometry(2.6, 2.7, 2.2, 14));
  const hitboxMat = trackMat(new THREE.MeshBasicMaterial({ visible: false }));
  const hitbox = new THREE.Mesh(hitboxGeo, hitboxMat);
  hitbox.position.y = 1.05;
  root.add(hitbox);

  return {
    root,
    hitbox,
    pitcherGroup,
    spoutAnchor,
    pourStreamMesh,
    pourStreamGeo,
    cremaMat,
    cremaTexture,
    updateLatteArt,
    updatePourStream: (spoutLocal, splashLocal, dropReach, widthScale) => {
      updatePourStreamBuffer(pourStreamGeo, spoutLocal, splashLocal, dropReach, widthScale);
    },
    portalGlowDisc,
    portalRings,
    portalLight,
    steamPuffs,
    motes,
    disposables: {
      geometries,
      materials,
      textures,
    },
  };
}

export function disposeLatteCoffeeAssembly(assembly: LatteCoffeeAssembly): void {
  assembly.disposables.geometries.forEach((g) => g.dispose());
  assembly.disposables.materials.forEach((m) => m.dispose());
  assembly.disposables.textures.forEach((t) => t.dispose());
}
