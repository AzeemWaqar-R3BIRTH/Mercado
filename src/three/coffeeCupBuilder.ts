import * as THREE from 'three';

export interface CoffeeCupAssembly {
  root: THREE.Group;
  cupHitbox: THREE.Mesh;
  lidPivot: THREE.Group;
  claspPivot: THREE.Group;
  vortexDisc: THREE.Mesh;
  vortexRings: THREE.Mesh[];
  interiorLight: THREE.PointLight;
  steamGroup: THREE.Group;
  steamPuffs: Array<{
    mesh: THREE.Mesh;
    baseX: number;
    baseZ: number;
    speed: number;
    phase: number;
    baseScale: number;
  }>;
  beansMesh: THREE.InstancedMesh;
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

function createBotanicalCeramicTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Deep forest ceramic glaze gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#0D4A3F');
  grad.addColorStop(0.5, '#093B32');
  grad.addColorStop(1, '#062620');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle ceramic speckle grain
  for (let i = 0; i < 1600; i += 1) {
    const x = Math.random() * 1024;
    const y = Math.random() * 512;
    const r = Math.random() * 1.4;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(229, 198, 160, 0.05)' : 'rgba(4, 24, 20, 0.14)';
    ctx.fillRect(x, y, r, r);
  }

  // Aged gold band stripes near top & bottom
  ctx.strokeStyle = 'rgba(255, 202, 40, 0.72)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 56);
  ctx.lineTo(1024, 56);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(229, 198, 160, 0.52)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 68);
  ctx.lineTo(1024, 68);
  ctx.moveTo(0, 444);
  ctx.lineTo(1024, 444);
  ctx.stroke();

  // Botanical coffee branch line art around circumference
  const drawBranch = (originX: number, originY: number, dir: number, scale: number) => {
    ctx.save();
    ctx.translate(originX, originY);
    ctx.scale(dir * scale, scale);
    ctx.strokeStyle = 'rgba(229, 198, 160, 0.65)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, 140);
    ctx.bezierCurveTo(18, 80, -10, 10, 26, -75);
    ctx.stroke();

    const leafPositions = [
      { x: 6, y: 80, a: -0.65 },
      { x: 10, y: 55, a: 0.72 },
      { x: 3, y: 20, a: -0.8 },
      { x: 12, y: -15, a: 0.65 },
      { x: 18, y: -48, a: -0.58 },
    ];
    leafPositions.forEach((lp) => {
      ctx.save();
      ctx.translate(lp.x, lp.y);
      ctx.rotate(lp.a);
      ctx.fillStyle = 'rgba(229, 198, 160, 0.22)';
      ctx.strokeStyle = 'rgba(229, 198, 160, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(22, -16, 48, 0);
      ctx.quadraticCurveTo(22, 16, 0, 0);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // Golden coffee cherries
    ctx.fillStyle = '#FFCA28';
    [
      [14, 42],
      [10, -8],
      [22, -62],
    ].forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  };

  [120, 380, 640, 895].forEach((x, idx) => {
    drawBranch(x, 260, idx % 2 === 0 ? 1 : -1, 0.92 + (idx % 2) * 0.12);
  });

  // Subtle front emblem medallion text
  ctx.save();
  ctx.translate(512, 248);
  ctx.strokeStyle = 'rgba(255, 202, 40, 0.85)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 64, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#FAF8F4';
  ctx.font = '600 28px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MERCADO', 0, -8);

  ctx.fillStyle = '#FFCA28';
  ctx.font = '500 12px sans-serif';
  ctx.fillText('COFFEE BAR · KHI', 0, 20);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createLatteVortexTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  const base = ctx.createRadialGradient(c, c, 12, c, c, c);
  base.addColorStop(0, '#FFF8E1');
  base.addColorStop(0.28, '#FFCA28');
  base.addColorStop(0.55, '#9A5B2A');
  base.addColorStop(0.82, '#4E2A14');
  base.addColorStop(1, '#261209');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  // Swirling latte art rosetta petals
  ctx.save();
  ctx.translate(c, c);
  for (let i = 0; i < 12; i += 1) {
    ctx.rotate((Math.PI * 2) / 12);
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.bezierCurveTo(60, -70, 120, -135, 16, -210);
    ctx.bezierCurveTo(-18, -145, -38, -78, 0, -18);
    const petalGrad = ctx.createLinearGradient(0, -18, 0, -210);
    petalGrad.addColorStop(0, 'rgba(255, 250, 232, 0.92)');
    petalGrad.addColorStop(0.55, 'rgba(229, 198, 160, 0.72)');
    petalGrad.addColorStop(1, 'rgba(255, 202, 40, 0.08)');
    ctx.fillStyle = petalGrad;
    ctx.fill();
  }

  // Luminous golden spiral ring core
  for (let r = 36; r <= 192; r += 38) {
    ctx.strokeStyle = 'rgba(255, 232, 160, 0.52)';
    ctx.lineWidth = r === 36 ? 4 : 2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createSteamTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(250, 244, 228, 0.65)');
  grad.addColorStop(0.45, 'rgba(229, 198, 160, 0.25)');
  grad.addColorStop(1, 'rgba(229, 198, 160, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(5, 22, 18, 0.62)');
  grad.addColorStop(0.58, 'rgba(5, 22, 18, 0.24)');
  grad.addColorStop(1, 'rgba(5, 22, 18, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createBrushedBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const shade = 116 + Math.floor(Math.random() * 24);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function buildCoffeeCupAssembly(
  renderer: THREE.WebGLRenderer,
  options?: { openLidByDefault?: boolean },
): CoffeeCupAssembly {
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
  root.name = 'mercadoCoffeeCupAssembly';

  // Procedural textures
  const ceramicTex = trackTex(createBotanicalCeramicTexture(maxAniso));
  const vortexTex = trackTex(createLatteVortexTexture(maxAniso));
  const steamTex = trackTex(createSteamTexture());
  const shadowTex = trackTex(createContactShadowTexture());
  const brushedBump = trackTex(createBrushedBumpTexture());

  // Materials (varied roughness/metalness per Three.js directives)
  const matteSaucerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf2efe9,
      roughness: 0.72,
      metalness: 0.04,
    }),
  );

  const cupOuterMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: ceramicTex,
      color: 0xffffff,
      roughness: 0.36,
      metalness: 0.08,
      clearcoat: 0.55,
      clearcoatRoughness: 0.22,
    }),
  );

  const cupInnerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e130c,
      roughness: 0.82,
      metalness: 0.05,
      side: THREE.DoubleSide,
    }),
  );

  const brassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe6b84c,
      roughness: 0.22,
      metalness: 0.92,
      bumpMap: brushedBump,
      bumpScale: 0.006,
      clearcoat: 0.25,
    }),
  );

  const lidCeramicMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x0b4238,
      roughness: 0.34,
      metalness: 0.08,
      clearcoat: 0.62,
      clearcoatRoughness: 0.18,
    }),
  );

  const vortexMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: vortexTex,
      color: 0xffffff,
      emissive: 0xffa726,
      emissiveMap: vortexTex,
      emissiveIntensity: 0.85,
      roughness: 0.28,
      metalness: 0.05,
    }),
  );

  // Soft radial contact shadow plane resting at y = 0.005
  const shadowGeo = trackGeo(new THREE.CircleGeometry(3.35, 48));
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    }),
  );
  const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.01;
  root.add(contactShadow);

  // 1. Carved Saucer (bottom sits flush at y = 0.02)
  const saucerPoints = [
    new THREE.Vector2(0.0, 0.02),
    new THREE.Vector2(1.05, 0.02),
    new THREE.Vector2(1.32, 0.08),
    new THREE.Vector2(2.05, 0.26),
    new THREE.Vector2(2.26, 0.36),
    new THREE.Vector2(2.28, 0.42),
    new THREE.Vector2(2.14, 0.43),
    new THREE.Vector2(1.88, 0.29),
    new THREE.Vector2(1.12, 0.16),
    new THREE.Vector2(0.0, 0.14),
  ];
  const saucerGeo = trackGeo(new THREE.LatheGeometry(saucerPoints, 48));
  const saucerMesh = new THREE.Mesh(saucerGeo, matteSaucerMat);
  saucerMesh.castShadow = true;
  saucerMesh.receiveShadow = true;
  root.add(saucerMesh);

  // Brass inlay ring on saucer rim
  const saucerTrimGeo = trackGeo(new THREE.TorusGeometry(2.21, 0.028, 12, 64));
  const saucerTrim = new THREE.Mesh(saucerTrimGeo, brassMat);
  saucerTrim.rotation.x = Math.PI / 2;
  saucerTrim.position.y = 0.42;
  root.add(saucerTrim);

  // 2. Botanical Ceramic Cup Body (outer shell seated on saucer well at y = 0.16)
  const cupOuterPoints = [
    new THREE.Vector2(0.01, 0.16),
    new THREE.Vector2(0.84, 0.16),
    new THREE.Vector2(0.95, 0.28),
    new THREE.Vector2(1.12, 0.85),
    new THREE.Vector2(1.24, 1.56),
    new THREE.Vector2(1.27, 2.02),
  ];
  const cupOuterGeo = trackGeo(new THREE.LatheGeometry(cupOuterPoints, 48));
  const cupOuterMesh = new THREE.Mesh(cupOuterGeo, cupOuterMat);
  // LatheGeometry puts u=0.5 at -Z, so rotate PI to face the +Z camera cleanly
  cupOuterMesh.rotation.y = Math.PI;
  cupOuterMesh.castShadow = true;
  cupOuterMesh.receiveShadow = true;
  root.add(cupOuterMesh);

  // Cup hollow inner chamber
  const cupInnerPoints = [
    new THREE.Vector2(1.18, 2.02),
    new THREE.Vector2(1.12, 1.48),
    new THREE.Vector2(0.98, 0.86),
    new THREE.Vector2(0.84, 0.34),
    new THREE.Vector2(0.01, 0.32),
  ];
  const cupInnerGeo = trackGeo(new THREE.LatheGeometry(cupInnerPoints, 40));
  const cupInnerMesh = new THREE.Mesh(cupInnerGeo, cupInnerMat);
  root.add(cupInnerMesh);

  // Foot brass ring
  const footRingGeo = trackGeo(new THREE.TorusGeometry(0.90, 0.032, 12, 48));
  const footRing = new THREE.Mesh(footRingGeo, brassMat);
  footRing.rotation.x = Math.PI / 2;
  footRing.position.y = 0.20;
  root.add(footRing);

  // Top brushed brass rim collar
  const rimCollarGeo = trackGeo(new THREE.TorusGeometry(1.23, 0.058, 16, 64));
  const rimCollar = new THREE.Mesh(rimCollarGeo, brassMat);
  rimCollar.rotation.x = Math.PI / 2;
  rimCollar.position.y = 2.02;
  root.add(rimCollar);

  // 3. Ergonomic Curved Cup Handle
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.20, 1.66, 0),
    new THREE.Vector3(1.78, 1.60, 0),
    new THREE.Vector3(1.86, 1.08, 0),
    new THREE.Vector3(1.52, 0.68, 0),
    new THREE.Vector3(1.03, 0.56, 0),
  ]);
  const handleGeo = trackGeo(new THREE.TubeGeometry(handleCurve, 28, 0.095, 12, false));
  const handleMesh = new THREE.Mesh(handleGeo, lidCeramicMat);
  handleMesh.castShadow = true;
  root.add(handleMesh);

  // Brass handle collars
  const handleAccentGeo = trackGeo(new THREE.TorusGeometry(0.105, 0.022, 10, 20));
  const accentTop = new THREE.Mesh(handleAccentGeo, brassMat);
  accentTop.position.set(1.26, 1.65, 0);
  accentTop.rotation.y = Math.PI / 2;
  root.add(accentTop);

  const accentBot = new THREE.Mesh(handleAccentGeo, brassMat);
  accentBot.position.set(1.09, 0.58, 0);
  accentBot.rotation.y = Math.PI / 2;
  root.add(accentBot);

  // 4. Inside Chamber: Spinning Latte Art Rosetta Vortex + 4 Concentric Glowing Parallax Rings
  const vortexGeo = trackGeo(new THREE.CircleGeometry(1.08, 48));
  const vortexDisc = new THREE.Mesh(vortexGeo, vortexMat);
  vortexDisc.rotation.x = -Math.PI / 2;
  vortexDisc.position.y = 1.44;
  root.add(vortexDisc);

  const vortexRings: THREE.Mesh[] = [];
  const ringConfigs = [
    { radius: 0.96, y: 1.54, color: 0xffca28, tube: 0.024 },
    { radius: 0.78, y: 1.66, color: 0xe5c6a0, tube: 0.020 },
    { radius: 0.58, y: 1.76, color: 0xffb300, tube: 0.018 },
    { radius: 0.36, y: 1.84, color: 0xfff3c4, tube: 0.014 },
  ];
  ringConfigs.forEach((cfg) => {
    const rGeo = trackGeo(new THREE.TorusGeometry(cfg.radius, cfg.tube, 12, 56));
    const rMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: cfg.color,
        emissive: cfg.color,
        emissiveIntensity: 0.9,
        roughness: 0.25,
        metalness: 0.65,
        transparent: true,
        opacity: 0.15,
      }),
    );
    const ring = new THREE.Mesh(rGeo, rMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = cfg.y;
    root.add(ring);
    vortexRings.push(ring);
  });

  // Interior warm PointLight that illuminates vortex when lid opens
  const interiorLight = new THREE.PointLight(0xffcb5c, 1.6, 8, 1.8);
  interiorLight.position.set(0, 1.92, 0);
  root.add(interiorLight);

  // 5. Rear Brass Hinge Knuckle & Hinged Domed Lid (pivots cleanly past 90 deg)
  const hingeGeo = trackGeo(new THREE.CylinderGeometry(0.085, 0.085, 0.44, 16));
  const hingeMesh = new THREE.Mesh(hingeGeo, brassMat);
  hingeMesh.rotation.z = Math.PI / 2;
  hingeMesh.position.set(0, 2.04, -1.24);
  root.add(hingeMesh);

  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 2.04, -1.24);
  root.add(lidPivot);

  const lidDomePoints = [
    new THREE.Vector2(1.27, 0.0),
    new THREE.Vector2(1.26, 0.09),
    new THREE.Vector2(1.12, 0.24),
    new THREE.Vector2(0.76, 0.38),
    new THREE.Vector2(0.28, 0.46),
    new THREE.Vector2(0.0, 0.48),
  ];
  const lidDomeGeo = trackGeo(new THREE.LatheGeometry(lidDomePoints, 48));
  const lidDome = new THREE.Mesh(lidDomeGeo, lidCeramicMat);
  lidDome.position.set(0, 0.02, 1.24);
  lidDome.castShadow = true;
  lidPivot.add(lidDome);

  const lidBandGeo = trackGeo(new THREE.TorusGeometry(1.255, 0.036, 12, 56));
  const lidBand = new THREE.Mesh(lidBandGeo, brassMat);
  lidBand.rotation.x = Math.PI / 2;
  lidBand.position.set(0, 0.04, 1.24);
  lidPivot.add(lidBand);

  // Sculpted brass finial knob atop lid
  const finialStemGeo = trackGeo(new THREE.CylinderGeometry(0.09, 0.14, 0.16, 18));
  const finialStem = new THREE.Mesh(finialStemGeo, brassMat);
  finialStem.position.set(0, 0.52, 1.24);
  lidPivot.add(finialStem);

  const finialTopGeo = trackGeo(new THREE.SphereGeometry(0.16, 20, 16));
  const finialTop = new THREE.Mesh(finialTopGeo, brassMat);
  finialTop.scale.set(1.15, 0.78, 1.15);
  finialTop.position.set(0, 0.63, 1.24);
  lidPivot.add(finialTop);

  // 6. Sculpted Front Brass Clasp (unlatches forward)
  const claspPivot = new THREE.Group();
  claspPivot.position.set(0, 1.98, 1.27);
  root.add(claspPivot);

  const claspPlateGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.34, 0.06));
  const claspPlate = new THREE.Mesh(claspPlateGeo, brassMat);
  claspPlate.position.set(0, 0.02, 0.03);
  claspPivot.add(claspPlate);

  const claspBarGeo = trackGeo(new THREE.TorusGeometry(0.09, 0.022, 10, 20));
  const claspBar = new THREE.Mesh(claspBarGeo, brassMat);
  claspBar.position.set(0, -0.14, 0.05);
  claspPivot.add(claspBar);

  if (options?.openLidByDefault) {
    lidPivot.rotation.x = -((108 * Math.PI) / 180);
    claspPivot.rotation.x = 1.05;
    vortexRings.forEach((ring) => {
      (ring.material as THREE.MeshStandardMaterial).opacity = 0.85;
    });
    interiorLight.intensity = 4.2;
  }

  // 7. Instanced Dark Roasted Coffee Beans around saucer perimeter (setColorAt with setHex)
  const beanGeo = trackGeo(new THREE.SphereGeometry(0.115, 12, 10));
  beanGeo.scale(1.38, 0.68, 0.96);
  const beanMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.48,
      metalness: 0.06,
    }),
  );
  const beanCount = 34;
  const beansMesh = new THREE.InstancedMesh(beanGeo, beanMat, beanCount);
  const dummy = new THREE.Object3D();
  const beanColor = new THREE.Color();
  const beanHexPalette = [0x2a160c, 0x3b1f10, 0x4d2914, 0x5c3318, 0x221008];

  for (let i = 0; i < beanCount; i += 1) {
    const angle = (i / beanCount) * Math.PI * 2 + (i % 3) * 0.14;
    const isOuter = i % 3 !== 0;
    const radius = isOuter ? 2.52 + (i % 5) * 0.16 : 1.72 + (i % 3) * 0.11;
    const y = isOuter ? 0.08 : 0.28;
    const scale = 0.85 + ((i * 37) % 100) / 300;

    dummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    dummy.rotation.set(
      (i % 4) * 0.18,
      angle + (i % 7) * 0.45,
      ((i * 19) % 10) * 0.08,
    );
    dummy.scale.set(scale, scale, scale);
    dummy.updateMatrix();
    beansMesh.setMatrixAt(i, dummy.matrix);

    beanColor.setHex(beanHexPalette[i % beanHexPalette.length]);
    beansMesh.setColorAt(i, beanColor);
  }
  beansMesh.instanceMatrix.needsUpdate = true;
  if (beansMesh.instanceColor) beansMesh.instanceColor.needsUpdate = true;
  beansMesh.computeBoundingSphere();
  root.add(beansMesh);

  // 8. Feathered Crema Steam Wisps
  const steamGroup = new THREE.Group();
  root.add(steamGroup);
  const steamGeo = trackGeo(new THREE.PlaneGeometry(1.1, 1.1));
  const steamPuffs: CoffeeCupAssembly['steamPuffs'] = [];
  for (let i = 0; i < 8; i += 1) {
    const pMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: steamTex,
        transparent: true,
        opacity: options?.openLidByDefault ? 0.28 : 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    const puff = new THREE.Mesh(steamGeo, pMat);
    const baseX = Math.cos(i * 1.1) * 0.34;
    const baseZ = Math.sin(i * 1.1) * 0.34;
    puff.position.set(baseX, 2.0 + i * 0.22, baseZ);
    steamGroup.add(puff);
    steamPuffs.push({
      mesh: puff,
      baseX,
      baseZ,
      speed: 0.38 + (i % 3) * 0.12,
      phase: i * 0.85,
      baseScale: 0.85 + (i % 4) * 0.24,
    });
  }

  // Simplified invisible raycast collider for responsive click/tap
  const hitboxGeo = trackGeo(new THREE.CylinderGeometry(2.1, 2.2, 2.8, 12));
  const hitboxMat = trackMat(
    new THREE.MeshBasicMaterial({
      visible: false,
    }),
  );
  const cupHitbox = new THREE.Mesh(hitboxGeo, hitboxMat);
  cupHitbox.position.y = 1.4;
  root.add(cupHitbox);

  return {
    root,
    cupHitbox,
    lidPivot,
    claspPivot,
    vortexDisc,
    vortexRings,
    interiorLight,
    steamGroup,
    steamPuffs,
    beansMesh,
    disposables: {
      geometries,
      materials,
      textures,
    },
  };
}

export function disposeCoffeeCupAssembly(assembly: CoffeeCupAssembly): void {
  assembly.disposables.geometries.forEach((g) => g.dispose());
  assembly.disposables.materials.forEach((m) => m.dispose());
  assembly.disposables.textures.forEach((t) => t.dispose());
}
