import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Volume2, VolumeX, ArrowDownRight, SkipForward } from 'lucide-react';
import {
  buildCoffeeCupAssembly,
  detectSoftwareGl,
  disposeCoffeeCupAssembly,
  scheduleAfterDraw,
} from '../three/coffeeCupBuilder';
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

const IDLE_CAM_POS = { x: 0, y: 3.55, z: 8.95 };
const ARC_MID_POS = { x: 0.35, y: 6.3, z: 2.5 };
const PLUNGE_END_POS = { x: 0, y: 1.55, z: 0.08 };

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
  const [phase, setPhase] = useState<'idle' | 'diving'>('idle');
  const [webglError, setWebglError] = useState(false);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onStartDiveAudioRef = useRef(onStartDiveAudio);
  onStartDiveAudioRef.current = onStartDiveAudio;

  const triggerDive = () => {
    if (divingRef.current || completedRef.current) return;
    divingRef.current = true;
    diveStartMsRef.current = performance.now();
    setPhase('diving');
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
    scene.fog = new THREE.FogExp2(0x072d26, 0.055);

    const baseFov = computeResponsiveIntroFov(initialW, initialH);
    const camera = new THREE.PerspectiveCamera(baseFov, initialW / Math.max(initialH, 1), 0.1, 60);
    camera.position.set(IDLE_CAM_POS.x, IDLE_CAM_POS.y, IDLE_CAM_POS.z);
    camera.lookAt(0, 1.15, 0);

    // Procedural Studio IBL (RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Three point studio lighting with warm / cool contrast
    const hemiLight = new THREE.HemisphereLight(0xcfe4df, 0x261a12, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe7ba, 2.35);
    keyLight.position.set(5.5, 8.2, 6.0);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7fc9b8, 1.25);
    rimLight.position.set(-5.0, 4.5, -5.5);
    scene.add(rimLight);

    // Warm stone architectural pedestal plane below cup
    const plinthGeo = new THREE.CylinderGeometry(4.2, 4.65, 0.45, 56);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x0b3a31,
      roughness: 0.78,
      metalness: 0.12,
    });
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.y = -0.225;
    plinth.receiveShadow = true;
    scene.add(plinth);

    const plinthRingGeo = new THREE.TorusGeometry(4.2, 0.032, 12, 72);
    const plinthRingMat = new THREE.MeshStandardMaterial({
      color: 0xd4a34a,
      roughness: 0.28,
      metalness: 0.88,
    });
    const plinthRing = new THREE.Mesh(plinthRingGeo, plinthRingMat);
    plinthRing.rotation.x = Math.PI / 2;
    plinthRing.position.y = 0.0;
    scene.add(plinthRing);

    const assembly = buildCoffeeCupAssembly(renderer);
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
      const hits = raycaster.intersectObject(assembly.cupHitbox, false);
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

    // Pre allocated look vector to keep loop allocation free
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
        // Gentle idle float & responsive pointer parallax tilt
        pointerTiltX += (pointerTargetRef.current.x * 0.22 - pointerTiltX) * 0.08;
        pointerTiltY += (pointerTargetRef.current.y * 0.12 - pointerTiltY) * 0.08;

        assembly.root.position.y = Math.sin(idleSec * 1.4) * 0.06;
        assembly.root.rotation.y = pointerTiltX * 0.65 + Math.sin(idleSec * 0.45) * 0.08;
        assembly.root.rotation.x = pointerTiltY * 0.25;

        camera.position.set(
          IDLE_CAM_POS.x + pointerTiltX * 0.6,
          IDLE_CAM_POS.y - pointerTiltY * 0.35,
          IDLE_CAM_POS.z,
        );
        camera.fov = currentFov;
        camera.updateProjectionMatrix();
        lookTarget.set(0, 0.72, 0);
        camera.lookAt(lookTarget);
      } else {
        const diveElapsed = (nowMs - (diveStartMsRef.current ?? nowMs)) / 1000;
        const pose = evaluateDivePose(diveElapsed, DIVE_DURATION_SECONDS);

        assembly.root.position.y *= 0.85;
        assembly.root.rotation.x *= 0.85;
        assembly.root.rotation.y *= 0.85;

        // Front brass clasp flips outward
        assembly.claspPivot.rotation.x = pose.claspProgress * 1.38;
        // Rear hinged lid swings open past 90 degrees (~118 deg)
        assembly.lidPivot.rotation.x = -pose.lidAngleRad;

        // Vortex disc & concentric glowing rings illuminate and spin
        assembly.vortexDisc.rotation.z = idleSec * (1.2 + pose.vortexIntensity * 3.8);
        (assembly.vortexDisc.material as THREE.MeshStandardMaterial).emissiveIntensity =
          0.6 + pose.vortexIntensity * 1.65;
        assembly.interiorLight.intensity = pose.interiorLightIntensity;

        assembly.vortexRings.forEach((ring, idx) => {
          const rMat = ring.material as THREE.MeshStandardMaterial;
          rMat.opacity = 0.12 + pose.vortexIntensity * 0.82;
          ring.position.y = 1.54 + idx * 0.11 + pose.vortexIntensity * idx * 0.04;
          ring.rotation.z = idleSec * (idx % 2 === 0 ? 1.5 : -1.8);
        });

        // Rising feathered crema steam wisps
        assembly.steamPuffs.forEach((puff) => {
          const cycle = (idleSec * puff.speed + puff.phase) % 1;
          puff.mesh.position.set(
            puff.baseX + Math.sin(idleSec * 1.5 + puff.phase) * 0.18,
            2.05 + cycle * 2.2,
            puff.baseZ + Math.cos(idleSec * 1.2 + puff.phase) * 0.18,
          );
          const s = puff.baseScale * (0.75 + cycle * 1.15);
          puff.mesh.scale.set(s, s, s);
          puff.mesh.lookAt(camera.position);
          const fade = Math.sin(cycle * Math.PI);
          (puff.mesh.material as THREE.MeshBasicMaterial).opacity =
            pose.steamIntensity * fade * 0.44;
        });

        // Camera glides smoothly along quadratic Bezier arc and widens FOV
        const camPos = evaluateQuadraticBezier(
          IDLE_CAM_POS,
          ARC_MID_POS,
          PLUNGE_END_POS,
          pose.cameraBezierT,
        );
        camera.position.set(camPos.x, camPos.y, camPos.z);
        camera.fov = currentFov + pose.fovDeltaDeg;
        camera.updateProjectionMatrix();

        lookTarget.set(0, 1.25 - pose.cameraBezierT * 0.4, -0.05 * pose.cameraBezierT);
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
      disposeCoffeeCupAssembly(assembly);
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
        aria-label="Interactive 3D botanical coffee cup entrance for Mercado Coffee Bar"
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

      {/* Top Brand Anchor + Controls (solid / translucent rgba without backdrop-filter over WebGL) */}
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
          Tap the cup or press Enter to step inside
        </p>

        <button
          type="button"
          onClick={triggerDive}
          disabled={phase === 'diving'}
          className="pointer-events-auto inline-flex items-center gap-2.5 rounded-sm bg-[#FFCA28] px-7 py-3.5 text-sm font-semibold tracking-wide text-[#093B32] shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.99] disabled:opacity-75 whitespace-nowrap"
        >
          <span>{phase === 'diving' ? 'Opening Proposal…' : 'Open Coffee Cup & Enter Proposal'}</span>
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
