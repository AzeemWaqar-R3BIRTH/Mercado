import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Volume2, VolumeX, ArrowDownRight, SkipForward } from 'lucide-react';
import {
  buildCheesecakeAssembly,
  detectSoftwareGl,
  disposeCheesecakeAssembly,
  SLICE_HALF_ANGLE,
  scheduleAfterDraw,
} from '../three/cheesecakeBuilder';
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

const IDLE_CAM_POS = { x: 0.08, y: 3.65, z: 8.6 };
const ARC_MID_POS = { x: -0.04, y: 2.55, z: 4.55 };
const REVEAL_END_POS = { x: 0.0, y: 1.42, z: 1.25 };

// Knife rest pose on right front side of pedestal stand (entire handle inside viewport)
const KNIFE_IDLE_POS = { x: 2.35, y: 0.09, z: 2.02 };
const KNIFE_IDLE_ROT = { x: 0, y: 1.02, z: 0 };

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
  const [phase, setPhase] = useState<'idle' | 'slicing'>('idle');
  const [webglError, setWebglError] = useState(false);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onStartDiveAudioRef = useRef(onStartDiveAudio);
  onStartDiveAudioRef.current = onStartDiveAudio;

  const triggerDive = () => {
    if (divingRef.current || completedRef.current) return;
    divingRef.current = true;
    diveStartMsRef.current = performance.now();
    setPhase('slicing');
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
    renderer.toneMappingExposure = 1.1;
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
    scene.fog = new THREE.FogExp2(0x072d26, 0.048);

    const baseFov = computeResponsiveIntroFov(initialW, initialH);
    const camera = new THREE.PerspectiveCamera(baseFov, initialW / Math.max(initialH, 1), 0.1, 60);
    camera.position.set(IDLE_CAM_POS.x, IDLE_CAM_POS.y, IDLE_CAM_POS.z);
    camera.lookAt(0, 1.15, 0);

    // Procedural Studio IBL (RoomEnvironment) for crisp caramel & brass reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Balanced warm / cool studio three point lighting
    const hemiLight = new THREE.HemisphereLight(0xe5f0ec, 0x2a1b10, 0.92);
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

    const frontFill = new THREE.DirectionalLight(0xffe0b2, 0.32);
    frontFill.position.set(0.5, 2.2, 7.2);
    scene.add(frontFill);

    // Architectural deep forest stone plinth below pedestal cake stand
    const plinthGeo = new THREE.CylinderGeometry(4.4, 4.85, 0.45, 64);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x0b3a31,
      roughness: 0.78,
      metalness: 0.1,
    });
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.y = -0.225;
    plinth.receiveShadow = true;
    scene.add(plinth);

    const plinthRingGeo = new THREE.TorusGeometry(4.4, 0.032, 12, 72);
    const plinthRingMat = new THREE.MeshStandardMaterial({
      color: 0xd4a34a,
      roughness: 0.26,
      metalness: 0.9,
    });
    const plinthRing = new THREE.Mesh(plinthRingGeo, plinthRingMat);
    plinthRing.rotation.x = Math.PI / 2;
    plinthRing.position.y = 0.0;
    scene.add(plinthRing);

    const assembly = buildCheesecakeAssembly(renderer);
    scene.add(assembly.root);

    // Raycaster strictly targeting simplified collider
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

    let currentFov = baseFov;
    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      currentFov = computeResponsiveIntroFov(w, h);
      camera.aspect = w / Math.max(h, 1);
      camera.fov = currentFov;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const lookTarget = new THREE.Vector3(0, 1.15, 0);
    let pointerTiltX = 0;
    let pointerTiltY = 0;
    let disposed = false;
    let rafId = 0;
    const timerIds: number[] = [];
    const registerTimer = (id: number) => {
      timerIds.push(id);
    };

    const startTimeMs = performance.now();

    const tick = () => {
      if (disposed) return;
      const nowMs = performance.now();
      const idleSec = (nowMs - startTimeMs) / 1000;

      if (!divingRef.current) {
        // Gentle idle poise & subtle responsive pointer parallax (zero warping)
        pointerTiltX += (pointerTargetRef.current.x * 0.22 - pointerTiltX) * 0.08;
        pointerTiltY += (pointerTargetRef.current.y * 0.1 - pointerTiltY) * 0.08;

        assembly.root.position.y = Math.sin(idleSec * 1.25) * 0.035;
        assembly.root.rotation.y = pointerTiltX * 0.45 + Math.sin(idleSec * 0.38) * 0.06;
        assembly.root.rotation.x = pointerTiltY * 0.12;

        camera.position.set(
          IDLE_CAM_POS.x + pointerTiltX * 0.55,
          IDLE_CAM_POS.y - pointerTiltY * 0.28,
          IDLE_CAM_POS.z,
        );
        camera.fov = currentFov;
        camera.updateProjectionMatrix();
        lookTarget.set(0, 0.96, 0);
        camera.lookAt(lookTarget);
      } else {
        const diveElapsed = (nowMs - (diveStartMsRef.current ?? nowMs)) / 1000;
        const pose = evaluateDivePose(diveElapsed, DIVE_DURATION_SECONDS);

        assembly.root.position.y *= 0.84;
        assembly.root.rotation.x *= 0.84;
        assembly.root.rotation.y *= 0.84;

        // 1. Pastry server lifts cleanly onto the left cut seam & slices downward
        const cutSeamX = Math.sin(-SLICE_HALF_ANGLE) * 0.92;
        const cutSeamZ = Math.cos(-SLICE_HALF_ANGLE) * 1.05;

        if (pose.sliceSlideProgress < 0.02) {
          const liftY = THREE.MathUtils.lerp(KNIFE_IDLE_POS.y, 2.72, pose.knifeProgress);
          const pressY = THREE.MathUtils.lerp(liftY, 0.86, pose.sliceCutProgress);
          assembly.knifeGroup.position.set(
            THREE.MathUtils.lerp(KNIFE_IDLE_POS.x, cutSeamX, pose.knifeProgress),
            pressY,
            THREE.MathUtils.lerp(KNIFE_IDLE_POS.z, cutSeamZ + 1.05, pose.knifeProgress),
          );
          assembly.knifeGroup.rotation.set(
            THREE.MathUtils.lerp(KNIFE_IDLE_ROT.x, 0.08, pose.knifeProgress),
            THREE.MathUtils.lerp(KNIFE_IDLE_ROT.y, -SLICE_HALF_ANGLE, pose.knifeProgress),
            THREE.MathUtils.lerp(KNIFE_IDLE_ROT.z, Math.PI / 2, pose.knifeProgress),
          );
        } else {
          // Knife glides back politely to the right as the slice opens toward the viewer
          const withdrawT = Math.min(1, pose.sliceSlideProgress * 1.35);
          assembly.knifeGroup.position.set(
            THREE.MathUtils.lerp(cutSeamX, 2.95, withdrawT),
            THREE.MathUtils.lerp(0.86, 0.09, withdrawT),
            THREE.MathUtils.lerp(cutSeamZ + 1.05, 1.85, withdrawT),
          );
          assembly.knifeGroup.rotation.set(
            THREE.MathUtils.lerp(0.08, 0, withdrawT),
            THREE.MathUtils.lerp(-SLICE_HALF_ANGLE, 0.65, withdrawT),
            THREE.MathUtils.lerp(Math.PI / 2, 0, withdrawT),
          );
        }

        // 2. Freshly cut cheesecake wedge slides smoothly forward & aside to reveal glowing heart
        assembly.sliceGroup.position.set(
          pose.sliceSlideProgress * 0.72,
          pose.sliceSlideProgress * 0.14,
          pose.sliceSlideProgress * 2.25,
        );
        assembly.sliceGroup.rotation.y = pose.sliceSlideProgress * 0.28;

        // 3. Warm golden-amber proposal portal illuminates inside the exposed wedge aperture
        (assembly.portalGlowDisc.material as THREE.MeshBasicMaterial).opacity =
          pose.glowIntensity * 0.52;
        assembly.portalLight.intensity = pose.interiorLightIntensity;

        assembly.portalRings.forEach((ring, idx) => {
          const rMat = ring.material as THREE.MeshStandardMaterial;
          rMat.opacity = pose.glowIntensity * (0.9 - idx * 0.14);
          ring.rotation.z = idleSec * (idx % 2 === 0 ? 1.1 : -1.35);
          const pulse = 1 + Math.sin(idleSec * 2.8 + idx) * 0.04;
          ring.scale.setScalar((0.72 + pose.glowIntensity * 0.34) * pulse);
        });

        assembly.motes.forEach((m) => {
          const cycle = (idleSec * m.speed + m.phase) % 1;
          m.mesh.position.set(
            m.baseX + Math.sin(idleSec * 1.4 + m.phase) * 0.08,
            m.baseY + cycle * 0.65,
            m.baseZ + cycle * 0.35,
          );
          const s = m.baseScale * (0.6 + Math.sin(cycle * Math.PI) * 0.75);
          m.mesh.scale.setScalar(s);
          (m.mesh.material as THREE.MeshBasicMaterial).opacity =
            pose.motesIntensity * Math.sin(cycle * Math.PI) * 0.88;
        });

        // 4. Natural straight-in glide camera into the revealed golden slice aperture (zero warp!)
        const camPos = evaluateQuadraticBezier(
          IDLE_CAM_POS,
          ARC_MID_POS,
          REVEAL_END_POS,
          pose.cameraBezierT,
        );
        camera.position.set(camPos.x, camPos.y, camPos.z);
        camera.fov = currentFov + pose.fovDeltaDeg;
        camera.updateProjectionMatrix();

        lookTarget.set(0, 1.24 + (1 - pose.cameraBezierT) * -0.18, 0.35);
        camera.lookAt(lookTarget);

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
      disposeCheesecakeAssembly(assembly);
      plinthGeo.dispose();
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
        aria-label="Interactive 3D artisan Basque cheesecake entrance for Mercado Coffee Bar"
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
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-5 sm:px-8">
        <div className="flex items-center gap-3">
          <img
            src="./assets/brand/rex-media-logo-light.png"
            alt="Rex Media"
            className="h-7 w-auto object-contain sm:h-8"
          />
          <span className="h-5 w-px bg-[#FAF8F4]/30" aria-hidden="true" />
          <span className="font-display text-sm tracking-wide text-[#FAF8F4] sm:text-base whitespace-nowrap">
            {CLIENT.name}
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            className="inline-flex items-center gap-1.5 rounded-sm border border-[#E5C6A0]/35 bg-[#093B32]/90 px-3 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#FAF8F4] transition-colors hover:border-[#FFCA28] hover:text-[#FFCA28] whitespace-nowrap"
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span>{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
          </button>

          <button
            type="button"
            onClick={triggerSkip}
            aria-label="Skip 3D introduction"
            className="inline-flex items-center gap-1.5 rounded-sm border border-[#FAF8F4]/25 bg-[#093B32]/90 px-3 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#FAF8F4] transition-colors hover:border-[#FFCA28] hover:text-[#FFCA28] whitespace-nowrap"
          >
            <SkipForward className="h-3.5 w-3.5" />
            <span>Skip Intro</span>
          </button>
        </div>
      </div>

      {/* Compact Non Blocking Bottom Action Dock */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-3 px-5 pb-7 sm:pb-9">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#E5C6A0] text-center">
          Tap the cheesecake or press Enter to slice open the proposal
        </p>

        <button
          type="button"
          onClick={triggerDive}
          disabled={phase === 'slicing'}
          className="pointer-events-auto inline-flex items-center gap-2.5 rounded-sm bg-[#FFCA28] px-7 py-3.5 text-sm font-semibold tracking-wide text-[#093B32] shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.99] disabled:opacity-75 whitespace-nowrap"
        >
          <span>{phase === 'slicing' ? 'Slicing Open Proposal…' : 'Slice Cheesecake & Enter Proposal'}</span>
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
