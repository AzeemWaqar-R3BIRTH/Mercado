import * as THREE from 'three';

export interface CheesecakeAssembly {
  root: THREE.Group;
  hitbox: THREE.Mesh;
  sliceGroup: THREE.Group;
  knifeGroup: THREE.Group;
  revealCoreGroup: THREE.Group;
  portalRings: THREE.Mesh[];
  portalLight: THREE.PointLight;
  portalGlowDisc: THREE.Mesh;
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

// Deterministic pseudo-random so textures look natural and crisp every load
function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createBasqueTopTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;
  const rand = seededRandom(42);

  // Rich golden-amber center transitioning to deep caramelized burnt Basque edge
  const grad = ctx.createRadialGradient(c, c, size * 0.04, c, c, size * 0.5);
  grad.addColorStop(0.0, '#D49A4A');
  grad.addColorStop(0.45, '#B8722B');
  grad.addColorStop(0.74, '#7E3E16');
  grad.addColorStop(0.92, '#4B220B');
  grad.addColorStop(1.0, '#331506');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Soft baked caramel blotches & gentle surface marbling
  for (let i = 0; i < 65; i += 1) {
    const angle = rand() * Math.PI * 2;
    const dist = rand() * size * 0.44;
    const x = c + Math.cos(angle) * dist;
    const y = c + Math.sin(angle) * dist;
    const r = 36 + rand() * 110;
    const bGrad = ctx.createRadialGradient(x, y, 4, x, y, r);
    const dark = rand() > 0.45;
    bGrad.addColorStop(0, dark ? 'rgba(66, 28, 9, 0.24)' : 'rgba(235, 186, 108, 0.16)');
    bGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle baked sugar sparkle specks
  for (let i = 0; i < 1200; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const s = 0.8 + rand() * 1.8;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 224, 160, 0.12)' : 'rgba(42, 16, 5, 0.14)';
    ctx.fillRect(x, y, s, s);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createCreamFillingTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRandom(108);

  // Warm golden-ivory artisan vanilla custard filling gradient (rich, appetizing, zero chalky glare)
  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0.0, '#D9A86A'); // warm toasted top transition
  grad.addColorStop(0.14, '#F4E5C8');
  grad.addColorStop(0.84, '#F1DFBA');
  grad.addColorStop(1.0, '#CF9E64'); // rich caramelized crust meet
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle baked cheese micro-grain & real Madagascar vanilla bean specks
  for (let i = 0; i < 950; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.7 + rand() * 1.5;
    ctx.fillStyle = i % 6 === 0 ? 'rgba(72, 42, 20, 0.48)' : 'rgba(204, 168, 118, 0.24)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createCrustTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRandom(204);

  ctx.fillStyle = '#8F5829';
  ctx.fillRect(0, 0, size, size);

  // Toasted speculoos / graham biscuit crumbs
  for (let i = 0; i < 3600; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1.0 + rand() * 3.2;
    const palette = ['#6A3B17', '#7F4B20', '#A36834', '#BA7E43', '#4E2A0E'];
    ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * (0.6 + rand() * 0.6), rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createBasqueSideTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRandom(315);

  // Warm parchment-caramelized vertical bake on outer rim
  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0.0, '#4E230C');
  grad.addColorStop(0.22, '#9A5A22');
  grad.addColorStop(0.55, '#C98F49');
  grad.addColorStop(0.88, '#B87C3B');
  grad.addColorStop(1.0, '#78441B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 90; i += 1) {
    const x = rand() * size;
    const w = 10 + rand() * 34;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(66, 28, 8, 0.14)' : 'rgba(244, 212, 164, 0.1)';
    ctx.fillRect(x, 0, w, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createGoldPlaqueTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 192);
  grad.addColorStop(0, '#0D4339');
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

function createPortalGlowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;
  // Rich warm golden-honey radial portal glow (zero blown-out pure white wash)
  const grad = ctx.createRadialGradient(c, c, 8, c, c, c);
  grad.addColorStop(0.0, 'rgba(255, 224, 130, 0.92)');
  grad.addColorStop(0.32, 'rgba(244, 178, 48, 0.68)');
  grad.addColorStop(0.68, 'rgba(182, 102, 26, 0.26)');
  grad.addColorStop(1.0, 'rgba(182, 102, 26, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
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
  grad.addColorStop(0.0, 'rgba(4, 20, 16, 0.62)');
  grad.addColorStop(0.55, 'rgba(4, 20, 16, 0.24)');
  grad.addColorStop(1.0, 'rgba(4, 20, 16, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Build a solid closed circular-sector ExtrudeGeometry with normalized planar cap UVs
 * and clean cylindrical/planar wall UVs so textures NEVER warp or stretch.
 * Rotation X by -PI/2 maps 2D angle -PI/2 straight toward +Z (front camera).
 */
function createSectorLayerGeometry(
  radius: number,
  height: number,
  startAngle: number,
  endAngle: number,
  curveSegments = 56,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(Math.cos(startAngle) * radius, Math.sin(startAngle) * radius);
  shape.absarc(0, 0, radius, startAngle, endAngle, false);
  shape.lineTo(0, 0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments,
  });

  // Normalize UVs smoothly so group 0 (top/bottom caps) maps cleanly onto [0..1] disc
  // and group 1 (outer & cut walls) maps linearly with height V=[0..1]
  const posAttr = geo.getAttribute('position') as THREE.BufferAttribute;
  const uvAttr = geo.getAttribute('uv') as THREE.BufferAttribute;
  const normAttr = geo.getAttribute('normal') as THREE.BufferAttribute;

  for (let i = 0; i < posAttr.count; i += 1) {
    const px = posAttr.getX(i);
    const py = posAttr.getY(i);
    const pz = posAttr.getZ(i);
    const nz = Math.abs(normAttr.getZ(i));

    if (nz > 0.7) {
      // Cap faces (top and bottom): exact centered disc UV so slice matches main cake seamlessly
      uvAttr.setXY(i, 0.5 + px / (radius * 2), 0.5 + py / (radius * 2));
    } else {
      // Side walls (curved exterior + flat cut faces): non-warped uniform UV
      const angle = Math.atan2(py, px);
      const radialDist = Math.hypot(px, py);
      const u = radialDist < radius * 0.96 ? radialDist / radius : (angle + Math.PI) / (Math.PI * 2);
      const v = pz / Math.max(height, 0.001);
      uvAttr.setXY(i, u, v);
    }
  }
  uvAttr.needsUpdate = true;

  // Rotate so extrusion +Z points straight UP (+Y), and 2D angle -PI/2 points straight FRONT (+Z)
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

// Create a solid closed sector geometry using SEPARATE material per outer rim vs cut walls
function createCuttableLayerMesh(
  radius: number,
  height: number,
  startAngle: number,
  endAngle: number,
  capMat: THREE.Material,
  wallMat: THREE.Material,
  curveSegments: number,
): THREE.Mesh {
  const geo = createSectorLayerGeometry(radius, height, startAngle, endAngle, curveSegments);
  const mesh = new THREE.Mesh(geo, [capMat, wallMat]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// Sculpted multi-tier piped Chantilly cream rosette (looks soft & bakery-piped, not a sharp cone)
function createCreamRosette(
  mat: THREE.Material,
  geometries: THREE.BufferGeometry[],
): THREE.Group {
  const group = new THREE.Group();
  const lobeGeo = new THREE.SphereGeometry(0.115, 14, 12);
  lobeGeo.scale(1.0, 0.68, 1.0);
  const topGeo = new THREE.SphereGeometry(0.072, 12, 10);
  topGeo.scale(0.95, 1.15, 0.95);
  geometries.push(lobeGeo, topGeo);

  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2;
    const lobe = new THREE.Mesh(lobeGeo, mat);
    lobe.position.set(Math.cos(ang) * 0.09, 0.072, Math.sin(ang) * 0.09);
    lobe.castShadow = true;
    group.add(lobe);
  }
  const mid = new THREE.Mesh(lobeGeo, mat);
  mid.position.set(0, 0.14, 0);
  mid.scale.setScalar(0.9);
  mid.castShadow = true;
  group.add(mid);

  const tip = new THREE.Mesh(topGeo, mat);
  tip.position.set(0, 0.21, 0);
  tip.rotation.z = 0.22;
  tip.castShadow = true;
  group.add(tip);
  return group;
}

function createRaspberryCluster(
  mat: THREE.Material,
  geometries: THREE.BufferGeometry[],
): THREE.Group {
  const g = new THREE.Group();
  const drupeGeo = new THREE.SphereGeometry(0.044, 10, 8);
  geometries.push(drupeGeo);
  const offsets: Array<[number, number, number]> = [
    [0, 0.09, 0],
    [0.045, 0.048, 0.03],
    [-0.045, 0.048, 0.03],
    [0.04, 0.048, -0.04],
    [-0.04, 0.048, -0.04],
    [0, 0.02, 0.055],
    [0, 0.02, -0.05],
  ];
  offsets.forEach(([x, y, z]) => {
    const d = new THREE.Mesh(drupeGeo, mat);
    d.position.set(x, y, z);
    d.castShadow = true;
    g.add(d);
  });
  return g;
}

function createMintLeafGeometry(): THREE.ShapeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.quadraticCurveTo(0.11, 0.09, 0.28, 0);
  s.quadraticCurveTo(0.11, -0.09, 0, 0);
  const g = new THREE.ShapeGeometry(s, 10);
  g.rotateX(-Math.PI / 2);
  return g;
}

export const CAKE_RADIUS = 1.84;
export const PLATE_TOP_Y = 0.62;
export const SLICE_HALF_ANGLE = 0.44; // ~50.4 deg generous hero wedge
export const SLICE_CENTER_2D = -Math.PI / 2; // Maps to +Z facing front camera after rotateX(-PI/2)

export function buildCheesecakeAssembly(renderer: THREE.WebGLRenderer): CheesecakeAssembly {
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
  root.name = 'mercadoCheesecakeAssembly';

  // Textures
  const basqueTopTex = trackTex(createBasqueTopTexture(maxAniso));
  const creamTex = trackTex(createCreamFillingTexture(maxAniso));
  const crustTex = trackTex(createCrustTexture(maxAniso));
  const basqueSideTex = trackTex(createBasqueSideTexture(maxAniso));
  const plaqueTex = trackTex(createGoldPlaqueTexture(maxAniso));
  const glowTex = trackTex(createPortalGlowTexture());
  const shadowTex = trackTex(createContactShadowTexture());

  // Materials (varied roughness/metalness so light reads rich & physical)
  const standCeramicMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x0b4036,
      roughness: 0.36,
      metalness: 0.06,
      clearcoat: 0.52,
      clearcoatRoughness: 0.24,
    }),
  );

  const plateDeckMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf4efe6,
      roughness: 0.42,
      metalness: 0.04,
    }),
  );

  const brassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe7bb50,
      roughness: 0.22,
      metalness: 0.92,
      clearcoat: 0.22,
    }),
  );

  const bladeSteelMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdce0e2,
      roughness: 0.16,
      metalness: 0.96,
      clearcoat: 0.3,
    }),
  );

  const walnutMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b2112,
      roughness: 0.62,
      metalness: 0.04,
    }),
  );

  const crustCapMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: crustTex,
      roughness: 0.88,
      metalness: 0.02,
    }),
  );

  const creamMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: creamTex,
      color: 0xffffff,
      roughness: 0.72,
      metalness: 0.0,
    }),
  );

  const basqueTopMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: basqueTopTex,
      color: 0xffffff,
      roughness: 0.42,
      metalness: 0.02,
      clearcoat: 0.28,
      clearcoatRoughness: 0.34,
    }),
  );

  const basqueSideMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: basqueSideTex,
      color: 0xffffff,
      roughness: 0.68,
      metalness: 0.02,
    }),
  );

  // Smooth solid caramelized amber lip material (eliminates striped UV seam on rim tube)
  const rimLipMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x7a3d18,
      roughness: 0.52,
      metalness: 0.02,
    }),
  );

  const chantillyMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfbf4e4,
      roughness: 0.78,
      metalness: 0.0,
    }),
  );

  const raspberryMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x8f1830,
      roughness: 0.42,
      metalness: 0.02,
      clearcoat: 0.45,
      clearcoatRoughness: 0.32,
    }),
  );

  const blueberryMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x242852,
      roughness: 0.34,
      metalness: 0.04,
      clearcoat: 0.55,
      clearcoatRoughness: 0.25,
    }),
  );

  const mintMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2e6a40,
      roughness: 0.58,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
  );

  // Crisp non-glare matte dark forest chocolate plaque so MERCADO gold lettering reads clearly
  const plaqueFaceMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: plaqueTex,
      color: 0xffffff,
      roughness: 0.82,
      metalness: 0.05,
    }),
  );

  // Soft contact shadow directly under stand base
  const shadowGeo = trackGeo(new THREE.CircleGeometry(3.3, 48));
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    }),
  );
  const standShadow = new THREE.Mesh(shadowGeo, shadowMat);
  standShadow.rotation.x = -Math.PI / 2;
  standShadow.position.y = 0.01;
  root.add(standShadow);

  // 1. Turned Ceramic Pedestal Cake Stand (base flush at y = 0.02, top deck at y = 0.62)
  const standPoints = [
    new THREE.Vector2(0.0, 0.02),
    new THREE.Vector2(1.22, 0.02),
    new THREE.Vector2(1.26, 0.09),
    new THREE.Vector2(0.88, 0.22),
    new THREE.Vector2(0.56, 0.36),
    new THREE.Vector2(0.76, 0.48),
    new THREE.Vector2(2.15, 0.53),
    new THREE.Vector2(2.58, 0.58),
    new THREE.Vector2(2.64, 0.62),
    new THREE.Vector2(2.60, 0.66),
    new THREE.Vector2(2.48, 0.63),
    new THREE.Vector2(0.0, 0.62),
  ];
  const standGeo = trackGeo(new THREE.LatheGeometry(standPoints, 64));
  const standMesh = new THREE.Mesh(standGeo, standCeramicMat);
  standMesh.castShadow = true;
  standMesh.receiveShadow = true;
  root.add(standMesh);

  // Warm ivory platter inset resting seamlessly at y = 0.625
  const platterGeo = trackGeo(new THREE.CylinderGeometry(2.46, 2.42, 0.04, 64));
  const platterMesh = new THREE.Mesh(platterGeo, plateDeckMat);
  platterMesh.position.y = PLATE_TOP_Y + 0.005;
  platterMesh.receiveShadow = true;
  root.add(platterMesh);

  // Brushed gold rim collars on stand foot & top rim
  const standRimGeo = trackGeo(new THREE.TorusGeometry(2.60, 0.032, 12, 72));
  const standRim = new THREE.Mesh(standRimGeo, brassMat);
  standRim.rotation.x = Math.PI / 2;
  standRim.position.y = PLATE_TOP_Y + 0.02;
  root.add(standRim);

  const footRimGeo = trackGeo(new THREE.TorusGeometry(1.22, 0.026, 12, 56));
  const footRim = new THREE.Mesh(footRimGeo, brassMat);
  footRim.rotation.x = Math.PI / 2;
  footRim.position.y = 0.06;
  root.add(footRim);

  // Soft shadow under cheesecake directly on platter
  const cakeShadowGeo = trackGeo(new THREE.CircleGeometry(CAKE_RADIUS * 1.18, 48));
  const cakeShadow = new THREE.Mesh(cakeShadowGeo, shadowMat);
  cakeShadow.rotation.x = -Math.PI / 2;
  cakeShadow.position.y = PLATE_TOP_Y + 0.028;
  root.add(cakeShadow);

  // 2. Main Cheesecake Body (309.6 deg solid closed 3-layer stack!)
  const wedgeStart = SLICE_CENTER_2D - SLICE_HALF_ANGLE;
  const wedgeEnd = SLICE_CENTER_2D + SLICE_HALF_ANGLE;
  const mainStart = wedgeEnd;
  const mainEnd = wedgeStart + Math.PI * 2;

  const baseY = PLATE_TOP_Y + 0.028;
  const crustH = 0.24;
  const creamH = 0.94;
  const crownH = 0.19;

  const mainCakeGroup = new THREE.Group();
  mainCakeGroup.name = 'mainCheesecakeBody';
  root.add(mainCakeGroup);

  const mainCrust = createCuttableLayerMesh(CAKE_RADIUS, crustH, mainStart, mainEnd, crustCapMat, crustCapMat, 56);
  mainCrust.position.y = baseY;
  geometries.push(mainCrust.geometry);
  mainCakeGroup.add(mainCrust);

  const mainCream = createCuttableLayerMesh(CAKE_RADIUS * 0.996, creamH, mainStart, mainEnd, creamMat, creamMat, 56);
  mainCream.position.y = baseY + crustH;
  geometries.push(mainCream.geometry);
  mainCakeGroup.add(mainCream);

  const mainCrown = createCuttableLayerMesh(CAKE_RADIUS * 1.004, crownH, mainStart, mainEnd, basqueTopMat, basqueSideMat, 56);
  mainCrown.position.y = baseY + crustH + creamH;
  geometries.push(mainCrown.geometry);
  mainCakeGroup.add(mainCrown);

  // Subtle baked outer caramelized lip collar along main cake top edge
  const lipRadius = CAKE_RADIUS * 0.97;
  const topY = baseY + crustH + creamH + crownH;
  const mainLipPoints: THREE.Vector3[] = [];
  for (let i = 0; i <= 36; i += 1) {
    const t = i / 36;
    const ang = mainStart + (mainEnd - mainStart) * t;
    const x = Math.cos(ang) * lipRadius;
    const z = -Math.sin(ang) * lipRadius; // match rotateX(-PI/2) mapping
    const wave = Math.sin(t * Math.PI * 10) * 0.018;
    mainLipPoints.push(new THREE.Vector3(x, topY + 0.025 + wave, z));
  }
  const mainLipGeo = trackGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(mainLipPoints), 48, 0.068, 10, false));
  const mainLip = new THREE.Mesh(mainLipGeo, rimLipMat);
  mainLip.castShadow = true;
  mainCakeGroup.add(mainLip);

  // Garnishes on main cake (sculpted rosettes, drupelet berries, mint, chocolate plaque)
  const mintGeo = trackGeo(createMintLeafGeometry());
  const miniBerryGeo = trackGeo(new THREE.SphereGeometry(0.068, 12, 10));

  const mainRosetteAngles = [0.65, 1.38, 2.08, 2.75, 3.45, 4.18];
  mainRosetteAngles.forEach((ang, idx) => {
    const r = CAKE_RADIUS * 0.72;
    const gx = Math.cos(ang) * r;
    const gz = -Math.sin(ang) * r;

    const rosette = createCreamRosette(chantillyMat, geometries);
    rosette.position.set(gx, topY, gz);
    rosette.scale.setScalar(0.95 + (idx % 2) * 0.14);
    mainCakeGroup.add(rosette);

    // Pair fresh clustered raspberries & glossy blueberries beside rosettes
    const bx = Math.cos(ang + 0.18) * (r + 0.06);
    const bz = -Math.sin(ang + 0.18) * (r + 0.06);
    if (idx % 2 === 0) {
      const rasp = createRaspberryCluster(raspberryMat, geometries);
      rasp.position.set(bx, topY, bz);
      mainCakeGroup.add(rasp);
    } else {
      const blue = new THREE.Mesh(miniBerryGeo, blueberryMat);
      blue.position.set(bx, topY + 0.06, bz);
      blue.castShadow = true;
      mainCakeGroup.add(blue);
    }

    if (idx % 2 === 0) {
      const mLeaf = new THREE.Mesh(mintGeo, mintMat);
      mLeaf.position.set(gx, topY + 0.07, gz);
      mLeaf.rotation.y = ang + 0.6;
      mLeaf.rotation.z = 0.25;
      mainCakeGroup.add(mLeaf);
    }
  });

  // Mercado Gold & Forest Chocolate Plaque perched upright on rear center facing camera (+Z)
  const plaqueGeo = trackGeo(new THREE.BoxGeometry(1.18, 0.44, 0.05));
  const plaqueMesh = new THREE.Mesh(plaqueGeo, [
    brassMat,
    brassMat,
    brassMat,
    brassMat,
    plaqueFaceMat,
    brassMat,
  ]);
  plaqueMesh.position.set(0, topY + 0.26, -0.78);
  plaqueMesh.rotation.x = -0.14;
  plaqueMesh.castShadow = true;
  mainCakeGroup.add(plaqueMesh);

  // Subtle gold dust spheres around platter edge
  const coffeeBeanGeo = trackGeo(new THREE.SphereGeometry(0.085, 10, 8));
  coffeeBeanGeo.scale(1.3, 0.65, 0.92);
  const coffeeBeanMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b1f10,
      roughness: 0.46,
      metalness: 0.05,
    }),
  );
  [
    { x: -2.14, z: 0.72, r: 0.4 },
    { x: -2.02, z: 0.98, r: 1.5 },
    { x: 2.08, z: -0.68, r: 2.1 },
    { x: 1.92, z: -0.94, r: 0.9 },
  ].forEach((b) => {
    const bean = new THREE.Mesh(coffeeBeanGeo, coffeeBeanMat);
    bean.position.set(b.x, PLATE_TOP_Y + 0.065, b.z);
    bean.rotation.y = b.r;
    bean.castShadow = true;
    root.add(bean);
  });

  // 3. Removable Wedge Slice Group (exact matching 3 solid closed layers!)
  const sliceGroup = new THREE.Group();
  sliceGroup.name = 'removableCheesecakeSlice';
  root.add(sliceGroup);

  const sliceCrust = createCuttableLayerMesh(CAKE_RADIUS, crustH, wedgeStart, wedgeEnd, crustCapMat, crustCapMat, 24);
  sliceCrust.position.y = baseY;
  geometries.push(sliceCrust.geometry);
  sliceGroup.add(sliceCrust);

  const sliceCream = createCuttableLayerMesh(CAKE_RADIUS * 0.996, creamH, wedgeStart, wedgeEnd, creamMat, creamMat, 24);
  sliceCream.position.y = baseY + crustH;
  geometries.push(sliceCream.geometry);
  sliceGroup.add(sliceCream);

  const sliceCrown = createCuttableLayerMesh(CAKE_RADIUS * 1.004, crownH, wedgeStart, wedgeEnd, basqueTopMat, basqueSideMat, 24);
  sliceCrown.position.y = baseY + crustH + creamH;
  geometries.push(sliceCrown.geometry);
  sliceGroup.add(sliceCrown);

  // Matching curved baked lip on slice outer edge
  const sliceLipPoints: THREE.Vector3[] = [];
  for (let i = 0; i <= 10; i += 1) {
    const t = i / 10;
    const ang = wedgeStart + (wedgeEnd - wedgeStart) * t;
    const x = Math.cos(ang) * lipRadius;
    const z = -Math.sin(ang) * lipRadius;
    sliceLipPoints.push(new THREE.Vector3(x, topY + 0.025 + Math.sin(t * Math.PI) * 0.015, z));
  }
  const sliceLipGeo = trackGeo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sliceLipPoints), 14, 0.068, 10, false));
  const sliceLip = new THREE.Mesh(sliceLipGeo, rimLipMat);
  sliceLip.castShadow = true;
  sliceGroup.add(sliceLip);

  // Garnish mounted ON the removable slice (moves smoothly with it!)
  const sRosette = createCreamRosette(chantillyMat, geometries);
  sRosette.position.set(0, topY, CAKE_RADIUS * 0.68);
  sRosette.scale.setScalar(1.06);
  sliceGroup.add(sRosette);

  const sBerry1 = createRaspberryCluster(raspberryMat, geometries);
  sBerry1.position.set(-0.22, topY, CAKE_RADIUS * 0.72);
  sliceGroup.add(sBerry1);

  const sBerry2 = new THREE.Mesh(miniBerryGeo, blueberryMat);
  sBerry2.position.set(0.22, topY + 0.06, CAKE_RADIUS * 0.74);
  sliceGroup.add(sBerry2);

  const sMint = new THREE.Mesh(mintGeo, mintMat);
  sMint.position.set(0.06, topY + 0.08, CAKE_RADIUS * 0.66);
  sMint.rotation.y = 0.85;
  sMint.rotation.z = 0.28;
  sliceGroup.add(sMint);

  // Slight hairline visual indicator groove between slice and main cake (sits on top crust surface)
  const sliceHairlineMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x3b1b08,
      transparent: true,
      opacity: 0.48,
    }),
  );
  [-SLICE_HALF_ANGLE, SLICE_HALF_ANGLE].forEach((offset) => {
    const lineGeo = trackGeo(new THREE.BoxGeometry(0.014, 0.01, CAKE_RADIUS * 0.99));
    const lineMesh = new THREE.Mesh(lineGeo, sliceHairlineMat);
    lineMesh.position.set(
      Math.sin(offset) * (CAKE_RADIUS * 0.495),
      topY + 0.006,
      Math.cos(offset) * (CAKE_RADIUS * 0.495),
    );
    lineMesh.rotation.y = offset;
    root.add(lineMesh);
  });

  // 4. Revealed Golden Proposal Portal Core (hidden safely inside apex until slice slides forward!)
  const revealCoreGroup = new THREE.Group();
  revealCoreGroup.position.set(0, baseY + crustH + creamH * 0.52, 0.48);
  root.add(revealCoreGroup);

  const glowDiscGeo = trackGeo(new THREE.PlaneGeometry(1.6, 1.6));
  const glowDiscMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    }),
  );
  const portalGlowDisc = new THREE.Mesh(glowDiscGeo, glowDiscMat);
  portalGlowDisc.position.set(0, 0, -0.04);
  revealCoreGroup.add(portalGlowDisc);

  const portalRings: THREE.Mesh[] = [];
  [
    { radius: 0.28, tube: 0.018, z: 0.08, color: 0xfff5d1 },
    { radius: 0.44, tube: 0.02, z: 0.18, color: 0xffca28 },
    { radius: 0.62, tube: 0.016, z: 0.30, color: 0xe5c6a0 },
  ].forEach((cfg) => {
    const rGeo = trackGeo(new THREE.TorusGeometry(cfg.radius, cfg.tube, 10, 48));
    const rMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: cfg.color,
        emissive: cfg.color,
        emissiveIntensity: 1.0,
        roughness: 0.2,
        metalness: 0.72,
        transparent: true,
        opacity: 0,
      }),
    );
    const ring = new THREE.Mesh(rGeo, rMat);
    ring.position.z = cfg.z;
    revealCoreGroup.add(ring);
    portalRings.push(ring);
  });

  const portalLight = new THREE.PointLight(0xffcb5c, 0.2, 7.5, 1.6);
  portalLight.position.set(0, 0.12, 0.32);
  revealCoreGroup.add(portalLight);

  // Delicate floating golden sugar/light motes emerging from opened slice heart
  const moteGeo = trackGeo(new THREE.SphereGeometry(0.022, 8, 6));
  const motes: CheesecakeAssembly['motes'] = [];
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
    const baseX = (Math.sin(i * 2.1) * 0.42);
    const baseY = -0.3 + (i % 5) * 0.16;
    const baseZ = 0.05 + (i % 4) * 0.26;
    mesh.position.set(baseX, baseY, baseZ);
    revealCoreGroup.add(mesh);
    motes.push({
      mesh,
      baseX,
      baseY,
      baseZ,
      speed: 0.45 + (i % 3) * 0.18,
      phase: i * 0.63,
      baseScale: 0.65 + (i % 3) * 0.35,
    });
  }

  // 5. Hero Brushed Steel & Walnut Pastry Server Knife
  const knifeGroup = new THREE.Group();
  knifeGroup.name = 'cakeServerKnife';
  root.add(knifeGroup);

  // Tapered triangular cake server blade (extruded flat slab, zero warping)
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, -0.02);
  bladeShape.lineTo(-0.22, -1.55);
  bladeShape.lineTo(0, -1.68);
  bladeShape.lineTo(0.22, -1.55);
  bladeShape.closePath();

  const bladeGeo = trackGeo(
    new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.026,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    }),
  );
  bladeGeo.rotateX(Math.PI / 2);
  const bladeMesh = new THREE.Mesh(bladeGeo, bladeSteelMat);
  bladeMesh.castShadow = true;
  knifeGroup.add(bladeMesh);

  // Brass bolster collar
  const bolsterGeo = trackGeo(new THREE.CylinderGeometry(0.068, 0.058, 0.22, 16));
  bolsterGeo.rotateX(Math.PI / 2);
  const bolsterMesh = new THREE.Mesh(bolsterGeo, brassMat);
  bolsterMesh.position.set(0, 0.013, 0.10);
  knifeGroup.add(bolsterMesh);

  // Turned walnut handle
  const handleGeo = trackGeo(new THREE.CylinderGeometry(0.088, 0.068, 1.05, 18));
  handleGeo.rotateX(Math.PI / 2);
  const handleMesh = new THREE.Mesh(handleGeo, walnutMat);
  handleMesh.position.set(0, 0.013, 0.72);
  handleMesh.castShadow = true;
  knifeGroup.add(handleMesh);

  // Brass end pommel
  const pommelGeo = trackGeo(new THREE.SphereGeometry(0.088, 14, 12));
  pommelGeo.scale(1, 0.85, 0.65);
  const pommelMesh = new THREE.Mesh(pommelGeo, brassMat);
  pommelMesh.position.set(0, 0.013, 1.24);
  knifeGroup.add(pommelMesh);

  // Idle resting pose comfortably beside right front of stand (entire handle clearly inside frame)
  knifeGroup.position.set(2.35, 0.09, 2.02);
  knifeGroup.rotation.set(0, 1.02, 0);

  // Simplified invisible collider for click/tap anywhere on cheesecake
  const hitboxGeo = trackGeo(new THREE.CylinderGeometry(2.2, 2.3, 2.4, 14));
  const hitboxMat = trackMat(new THREE.MeshBasicMaterial({ visible: false }));
  const hitbox = new THREE.Mesh(hitboxGeo, hitboxMat);
  hitbox.position.y = 1.2;
  root.add(hitbox);

  return {
    root,
    hitbox,
    sliceGroup,
    knifeGroup,
    revealCoreGroup,
    portalRings,
    portalLight,
    portalGlowDisc,
    motes,
    disposables: {
      geometries,
      materials,
      textures,
    },
  };
}

export function disposeCheesecakeAssembly(assembly: CheesecakeAssembly): void {
  assembly.disposables.geometries.forEach((g) => g.dispose());
  assembly.disposables.materials.forEach((m) => m.dispose());
  assembly.disposables.textures.forEach((t) => t.dispose());
}
