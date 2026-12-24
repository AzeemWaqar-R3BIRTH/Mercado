import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Volume2, VolumeX, ArrowDownRight, SkipForward } from 'lucide-react';
import {
  buildLatteCoffeeAssembly,
  detectSoftwareGl,
  disposeLatteCoffeeAssembly,
  LIQUID_Y,
  PITCHER_IDLE_POS,
  PITCHER_POUR_POS,
  scheduleAfterDraw,
} from '../three/latteCoffeeBuilder';
import {
  computeResponsiveIntroFov,
  DIVE_DURATION_SECONDS,
  evaluateDivePose,
  evaluateQuadraticBezier,
} from '../utils/divePose';
import { CLIENT } from '../data/proposalData';

interface IntroPortalProps {
  active: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onStartDiveAudio: () => void;
  onComplete: () => void;
}

const OVERHEAD_CAM_POS = { x: 0.04, y: 4.18, z: 3.05 };
const DIVE_ARC_MID = { x: 0.0, y: 2.95, z: 1.45 };
const DIVE_END_POS = { x: 0.0, y: 1.78, z: 0.08 };

const PITCHER_IDLE_ROT_Y = 0.34;
const PITCHER_EXIT_POS = { x: 4.35, y: 2.65, z: -0.55 };

function computeIdleZ(width: number, height: number): number {
  const aspect = width / Math.max(height, 1);
  if (aspect < 0.7) return 11.9;
  if (aspect < 1.0) return 9.0;
  return 7.75;
}

// Pre-allocated math helpers (zero per-frame GC inside tick loop)
const _spoutWorld = new THREE.Vector3();
const _spoutLocal = new THREE.Vector3();
const _splashLocal = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();

export function IntroPortal({
  active,
  soundEnabled,
  onToggleSound,
  onStartDiveAudio,
  onComplete,
}: IntroPortalProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const divingRef = useRef(false);
  const diveStartMsRef = useRef<number | null>(null);
  const completedRef = useRef(false);
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const veilRef = useRef<HTMLDivElement | null>(null);
  const [phase, setPhase] = useState<'idle' | 'pouring'>('idle');
  const [webglError, setWebglError] = useState(false);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onStartDiveAudioRef = useRef(onStartDiveAudio);
  onStartDiveAudioRef.current = onStartDiveAudio;

  const triggerDive = () => {
    if (divingRef.current || completedRef.current) return;
    divingRef.current = true;
    diveStartMsRef.current = performance.now();
    setPhase('pouring');
    onStartDiveAudioRef.current();
  };

  const triggerSkip = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    divingRef.current = false;
    onCompleteRef.current();
  };

  useEffect(() => {
    if (!active) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        triggerSkip();
      } else if (e.key === 'Enter' || e.key === ' ') {
        const tag = (document.activeElement?.tagName || '').toLowerCase();
        if (tag === 'button') return;
        e.preventDefault();
        triggerDive();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [active]);

  useEffect(() => {
    if (!active || !mountRef.current) return;
    completedRef.current = false;
    divingRef.current = false;
    diveStartMsRef.current = null;
    setPhase('idle');

    const container = mountRef.current;
    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initialW = container.clientWidth || window.innerWidth;
    const initialH = container.clientHeight || window.innerHeight;
    renderer.setSize(initialW, initialH);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x072d26);
    scene.fog = new THREE.FogExp2(0x072d26, 0.044);

    let currentFov = computeResponsiveIntroFov(initialW, initialH);
    let currentIdleZ = computeIdleZ(initialW, initialH);
    const camera = new THREE.PerspectiveCamera(currentFov, initialW / Math.max(initialH, 1), 0.05, 50);
    camera.position.set(0.12, 3.35, currentIdleZ);
    camera.lookAt(0.18, 0.84, 0);

    // Procedural Studio IBL (RoomEnvironment) for crisp stainless pitcher, gold rim & ceramic glaze
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Warm/cool studio three-point lighting
    const hemiLight = new THREE.HemisphereLight(0xe5f0ec, 0x2a1b10, 0.94);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffebd0, 2.25);
    keyLight.position.set(5.2, 8.8, 6.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x88c9b8, 1.15);
    rimLight.position.set(-5.2, 4.6, -5.5);
    scene.add(rimLight);

    const frontFill = new THREE.DirectionalLight(0xffe0b2, 0.36);
    frontFill.position.set(0.5, 2.2, 7.2);
    scene.add(frontFill);

    // Architectural dark-forest stone barista counter plinth (flat top + chamfered collar, zero radial banding)
    const plinthGeo = new THREE.CylinderGeometry(4.6, 5.05, 0.45, 72);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x09342b,
      roughness: 0.88,
      metalness: 0.06,
      flatShading: false,
    });
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.y = -0.23;
    plinth.receiveShadow = true;
    scene.add(plinth);

    const plinthTopGeo = new THREE.CircleGeometry(4.58, 72);
    const plinthTop = new THREE.Mesh(plinthTopGeo, plinthMat);
    plinthTop.rotation.x = -Math.PI / 2;
    plinthTop.position.y = 0.002;
    plinthTop.receiveShadow = true;
    scene.add(plinthTop);

    const plinthRingGeo = new THREE.TorusGeometry(4.6, 0.032, 12, 72);
    const plinthRingMat = new THREE.MeshStandardMaterial({
      color: 0xd4a34a,
      roughness: 0.26,
      metalness: 0.9,
    });
    const plinthRing = new THREE.Mesh(plinthRingGeo, plinthRingMat);
    plinthRing.rotation.x = Math.PI / 2;
    plinthRing.position.y = 0.004;
    scene.add(plinthRing);

    const assembly = buildLatteCoffeeAssembly(renderer);
    scene.add(assembly.root);

    // Simplified click collider
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      pointerTargetRef.current.x = nx;
      pointerTargetRef.current.y = ny;
    };

    const handleCanvasClick = (e: MouseEvent) => {
      if (divingRef.current) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObject(assembly.hitbox, false);
      if (hits.length > 0) {
        triggerDive();
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    renderer.domElement.addEventListener('click', handleCanvasClick);

    const handleContextLost = (event: Event) => {
      event.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      currentFov = computeResponsiveIntroFov(w, h);
      currentIdleZ = computeIdleZ(w, h);
      camera.aspect = w / Math.max(h, 1);
      camera.fov = currentFov;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let pointerTiltX = 0;
    let pointerTiltY = 0;
    let disposed = false;
    let rafId = 0;
    const timerIds: number[] = [];
    const registerTimer = (id: number) => {
      timerIds.push(id);
    };

    const startTimeMs = performance.now();

    const updateSteam = (idleSec: number, steamMult: number) => {
      assembly.steamPuffs.forEach((p) => {
        const cycle = (idleSec * p.speed + p.phase) % 1;
        p.mesh.position.set(
          p.baseX + Math.sin(idleSec * 1.1 + p.phase * 6) * 0.14,
          p.baseY + cycle * 1.35,
          p.baseZ + Math.cos(idleSec * 0.9 + p.phase * 4) * 0.1,
        );
        p.mesh.quaternion.copy(camera.quaternion);
        const s = p.baseScale * (0.65 + cycle * 0.9);
        p.mesh.scale.setScalar(s);
        const alpha = Math.sin(cycle * Math.PI) * 0.24 * steamMult;
        (p.mesh.material as THREE.MeshBasicMaterial).opacity = alpha;
      });
    };

    const tick = () => {
      if (disposed) return;
      const nowMs = performance.now();
      const idleSec = (nowMs - startTimeMs) / 1000;

      if (!divingRef.current) {
        // Gentle idle poise with simmering steam wisps and subtle pointer parallax
        pointerTiltX += (pointerTargetRef.current.x * 0.22 - pointerTiltX) * 0.08;
        pointerTiltY += (pointerTargetRef.current.y * 0.1 - pointerTiltY) * 0.08;

        assembly.root.position.y = Math.sin(idleSec * 1.1) * 0.025;
        assembly.root.rotation.y = pointerTiltX * 0.36 + Math.sin(idleSec * 0.36) * 0.05;
        assembly.root.rotation.x = pointerTiltY * 0.1;

        assembly.pitcherGroup.position.set(
          PITCHER_IDLE_POS.x,
          PITCHER_IDLE_POS.y,
          PITCHER_IDLE_POS.z,
        );
        assembly.pitcherGroup.rotation.set(0, PITCHER_IDLE_ROT_Y, 0);
        assembly.pourStreamMesh.visible = false;

        // Seed subtle microfoam shimmer at rest before the pour begins
        assembly.updateLatteArt({
          artProgress: 0,
          glowIntensity: 0,
          streamActive: false,
          pourXNorm: 0,
          pourYNorm: 0,
          ripplePhase: 0,
        });

        camera.position.set(
          0.42 + pointerTiltX * 0.48,
          3.45 - pointerTiltY * 0.24,
          currentIdleZ,
        );
        camera.fov = currentFov;
        camera.updateProjectionMatrix();
        _lookTarget.set(0.45, 0.80, 0);
        camera.lookAt(_lookTarget);
        updateSteam(idleSec, 1.0);
      } else {
        const diveElapsed = (nowMs - (diveStartMsRef.current ?? nowMs)) / 1000;
        const pose = evaluateDivePose(diveElapsed, DIVE_DURATION_SECONDS);

        assembly.root.position.y *= 0.84;
        assembly.root.rotation.x *= 0.84;
        assembly.root.rotation.y *= 0.84;

        // Barista Rosetta wiggle coordinates on crema surface (bottom +Z -> crown -Z)
        const wiggleX =
          Math.sin(pose.artProgress * Math.PI * 10) *
          0.22 *
          (1 - pose.artProgress * 0.45) *
          (pose.pourStreamProgress > 0.02 ? 1 : 0);
        const sweepZ = THREE.MathUtils.lerp(0.28, -0.34, pose.artProgress);

        // 1. Barista Pitcher lifts from coaster -> tilts & wiggles pouring -> glides clear right
        const baseX = THREE.MathUtils.lerp(
          PITCHER_IDLE_POS.x,
          PITCHER_POUR_POS.x + wiggleX * 0.35,
          pose.pitcherApproachProgress,
        );
        const baseY = THREE.MathUtils.lerp(
          PITCHER_IDLE_POS.y,
          PITCHER_POUR_POS.y,
          pose.pitcherApproachProgress,
        );
        const baseZ = THREE.MathUtils.lerp(
          PITCHER_IDLE_POS.z,
          PITCHER_POUR_POS.z + sweepZ * 0.45,
          pose.pitcherApproachProgress,
        );

        assembly.pitcherGroup.position.set(
          THREE.MathUtils.lerp(baseX, PITCHER_EXIT_POS.x, pose.pitcherExitProgress),
          THREE.MathUtils.lerp(baseY, PITCHER_EXIT_POS.y, pose.pitcherExitProgress),
          THREE.MathUtils.lerp(baseZ, PITCHER_EXIT_POS.z, pose.pitcherExitProgress),
        );
        assembly.pitcherGroup.rotation.set(
          0,
          THREE.MathUtils.lerp(PITCHER_IDLE_ROT_Y, 0.0, pose.pitcherApproachProgress),
          pose.pitcherTiltProgress * 0.72,
        );

        // 2. Closed volumetric curved milk pour stream anchored spout -> crema splash
        if (pose.pourStreamProgress > 0.02) {
          assembly.root.updateMatrixWorld(true);
          assembly.spoutAnchor.getWorldPosition(_spoutWorld);
          _spoutLocal.copy(_spoutWorld);
          assembly.root.worldToLocal(_spoutLocal);
          _splashLocal.set(wiggleX, LIQUID_Y - 0.04, sweepZ);

          assembly.updatePourStream(
            _spoutLocal,
            _splashLocal,
            pose.pourDropReach,
            pose.pourStreamProgress,
          );
          assembly.pourStreamMesh.visible = true;
        } else {
          assembly.pourStreamMesh.visible = false;
        }

        // 3. Live procedural CanvasTexture paints Rosetta & Crown Heart step-by-step on crema
        assembly.updateLatteArt({
          artProgress: pose.artProgress,
          glowIntensity: pose.glowIntensity,
          streamActive: pose.pourStreamProgress > 0.25 && pose.pourDropReach > 0.85,
          pourXNorm: wiggleX / 3.11,
          pourYNorm: sweepZ / 3.11,
          ripplePhase: diveElapsed * 2.2,
        });

        // 4. Warm golden shimmer rings & motes blossom over the finished latte art before dive
        (assembly.portalGlowDisc.material as THREE.MeshBasicMaterial).opacity =
          pose.glowIntensity * 0.42;
        assembly.portalLight.intensity = pose.interiorLightIntensity;

        assembly.portalRings.forEach((ring, idx) => {
          const rMat = ring.material as THREE.MeshStandardMaterial;
          rMat.opacity = pose.glowIntensity * (0.86 - idx * 0.16);
          ring.rotation.z = idleSec * (idx % 2 === 0 ? 0.9 : -1.15);
          ring.scale.setScalar(0.78 + pose.glowIntensity * 0.28);
        });

        assembly.motes.forEach((m) => {
          const cycle = (idleSec * m.speed + m.phase) % 1;
          m.mesh.position.set(
            m.baseX + Math.sin(idleSec * 1.4 + m.phase) * 0.08,
            m.baseY + cycle * 0.72,
            m.baseZ + Math.cos(idleSec * 1.1 + m.phase) * 0.06,
          );
          const s = m.baseScale * (0.6 + Math.sin(cycle * Math.PI) * 0.72);
          m.mesh.scale.setScalar(s);
          (m.mesh.material as THREE.MeshBasicMaterial).opacity =
            pose.motesIntensity * Math.sin(cycle * Math.PI) * 0.86;
        });

        updateSteam(idleSec, pose.steamIntensity);

        // 5. Smooth camera choreography: glide to barista pour POV, then Bezier dive into rosetta heart
        if (pose.cameraBezierT <= 0.001) {
          const cx = THREE.MathUtils.lerp(0.12, OVERHEAD_CAM_POS.x, pose.cameraOverheadT);
          const cy = THREE.MathUtils.lerp(3.35, OVERHEAD_CAM_POS.y, pose.cameraOverheadT);
          const cz = THREE.MathUtils.lerp(currentIdleZ, OVERHEAD_CAM_POS.z, pose.cameraOverheadT);
          camera.position.set(cx, cy, cz);
          _lookTarget.set(
            THREE.MathUtils.lerp(0.18, 0.0, pose.cameraOverheadT),
            THREE.MathUtils.lerp(0.84, LIQUID_Y, pose.cameraOverheadT),
            0,
          );
        } else {
          const camPos = evaluateQuadraticBezier(
            OVERHEAD_CAM_POS,
            DIVE_ARC_MID,
            DIVE_END_POS,
            pose.cameraBezierT,
          );
          camera.position.set(camPos.x, camPos.y, camPos.z);
          _lookTarget.set(0, LIQUID_Y - 0.04, -0.02);
        }

        camera.fov = currentFov + pose.fovDeltaDeg;
        camera.updateProjectionMatrix();
        camera.lookAt(_lookTarget);

        if (veilRef.current) {
          veilRef.current.style.opacity = String(pose.veilOpacity);
        }

        if (pose.stage === 'complete' && !completedRef.current) {
          completedRef.current = true;
          onCompleteRef.current();
          return;
        }
      }

      renderer.render(scene, camera);

      if (disposed) return;
      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, registerTimer);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      timerIds.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('click', handleCanvasClick);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      disposeLatteCoffeeAssembly(assembly);
      plinthGeo.dispose();
      plinthTopGeo.dispose();
      plinthMat.dispose();
      plinthRingGeo.dispose();
      plinthRingMat.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, [active]);

  if (!active) return null;

  return (
    <div
      data-testid="intro-portal"
      data-intro-state={phase}
      data-cursor-theme="dark"
      className="fixed inset-0 z-40 overflow-hidden bg-[#072D26]"
    >
      {/* Isolated WebGL canvas container */}
      <div
        ref={mountRef}
        className="absolute inset-0 h-full w-full"
        aria-label="Interactive 3D latte art pour entrance for Mercado Coffee Bar"
      />

      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#093B32] px-6 text-center text-[#FAF8F4]">
          <div className="max-w-md space-y-5">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#E5C6A0]">
              Rex Media × {CLIENT.name}
            </p>
            <h2 className="font-display text-3xl leading-tight">
              Interactive Commercial Growth Proposal
            </h2>
            <button
              type="button"
              onClick={triggerSkip}
              className="inline-flex items-center gap-2 rounded-sm bg-[#FFCA28] px-6 py-3 text-sm font-semibold text-[#093B32] transition-opacity hover:opacity-90"
            >
              Enter Proposal
            </button>
          </div>
        </div>
      )}

      {/* Top Brand Anchor + Controls */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 px-4 py-4 sm:px-8 sm:py-5">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <img
            src="./assets/brand/rex-media-logo-light.png"
            alt="Rex Media"
            className="h-6 w-auto shrink-0 object-contain sm:h-8"
          />
          <span className="hidden h-5 w-px bg-[#FAF8F4]/30 sm:inline-block" aria-hidden="true" />
          <span className="hidden truncate font-display text-sm tracking-wide text-[#FAF8F4] sm:inline sm:text-base">
            {CLIENT.name}
          </span>
        </div>

        <div className="pointer-events-auto flex shrink-0 items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            className="inline-flex items-center gap-1.5 rounded-sm border border-[#E5C6A0]/35 bg-[#093B32]/90 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#FAF8F4] transition-colors hover:border-[#FFCA28] hover:text-[#FFCA28] sm:px-3 sm:py-2 sm:text-[11px] whitespace-nowrap"
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
            <span className="sm:hidden">{soundEnabled ? 'On' : 'Audio'}</span>
          </button>

          <button
            type="button"
            onClick={triggerSkip}
            aria-label="Skip 3D introduction"
            className="inline-flex items-center gap-1.5 rounded-sm border border-[#FAF8F4]/25 bg-[#093B32]/90 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#FAF8F4] transition-colors hover:border-[#FFCA28] hover:text-[#FFCA28] sm:px-3 sm:py-2 sm:text-[11px] whitespace-nowrap"
          >
            <SkipForward className="h-3.5 w-3.5" />
            <span>Skip Intro</span>
          </button>
        </div>
      </div>

      {/* Compact Non Blocking Bottom Action Dock */}
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-3 px-5 pb-7 transition-opacity duration-300 sm:pb-9 ${
          phase === 'pouring' ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#E5C6A0] text-center">
          Tap the cup or press Enter to pour latte art & enter
        </p>

        <button
          type="button"
          onClick={triggerDive}
          disabled={phase === 'pouring'}
          className="pointer-events-auto inline-flex items-center gap-2.5 rounded-sm bg-[#FFCA28] px-7 py-3.5 text-sm font-semibold tracking-wide text-[#093B32] shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.99] disabled:opacity-75 whitespace-nowrap"
        >
          <span>{phase === 'pouring' ? 'Pouring Latte Art…' : 'Pour Latte Art & Enter Proposal'}</span>
          <ArrowDownRight className="h-4 w-4" />
        </button>

        <p className="text-[11px] tracking-wide text-[#FAF8F4]/70">
          Prepared by Rex Media · Gulistan e Johar, Karachi
        </p>
      </div>

      {/* Warm Crossfade Veil into Chapter 01 */}
      <div
        ref={veilRef}
        className="pointer-events-none fixed inset-0 z-30 bg-[#FAF8F4]"
        style={{ opacity: 0 }}
        aria-hidden="true"
      />
    </div>
  );
}
