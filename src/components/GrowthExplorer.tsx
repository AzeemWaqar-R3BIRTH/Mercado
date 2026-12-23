import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RotateCcw, Volume2, VolumeX, ArrowRight } from 'lucide-react';
import {
  buildCoffeeCupAssembly,
  detectSoftwareGl,
  disposeCoffeeCupAssembly,
  scheduleAfterDraw,
} from '../three/coffeeCupBuilder';
import {
  GROWTH_SERVICES,
  SERVICE_PRESETS,
  type GrowthServiceNode,
  type ServicePresetId,
} from '../data/proposalData';
import {
  buildUniqueConduitPairs,
  computeNodeWorldPosition,
  filterServiceNodes,
  isConduitActive,
} from '../utils/orbitalGraph';

interface GrowthExplorerProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onNodeChime: (freqs: number[]) => void;
}

const DEFAULT_CAM_POS = new THREE.Vector3(0, 6.2, 11.4);
const DEFAULT_TARGET = new THREE.Vector3(0, 1.15, 0);

export function GrowthExplorer({
  soundEnabled,
  onToggleSound,
  onNodeChime,
}: GrowthExplorerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [preset, setPreset] = useState<ServicePresetId>('all');
  const [selectedId, setSelectedId] = useState<string>(GROWTH_SERVICES[0].id);
  const [explode, setExplode] = useState<number>(0.18);

  const presetRef = useRef<ServicePresetId>(preset);
  const selectedIdRef = useRef<string>(selectedId);
  const explodeRef = useRef<number>(explode);
  const onNodeChimeRef = useRef(onNodeChime);
  const focusGoalRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const triggerRenderRef = useRef<() => void>(() => undefined);

  onNodeChimeRef.current = onNodeChime;

  useEffect(() => {
    presetRef.current = preset;
    triggerRenderRef.current();
  }, [preset]);

  useEffect(() => {
    selectedIdRef.current = selectedId;
    triggerRenderRef.current();
  }, [selectedId]);

  useEffect(() => {
    explodeRef.current = explode;
    triggerRenderRef.current();
  }, [explode]);

  const visibleServices = filterServiceNodes(GROWTH_SERVICES, preset);
  const activeService: GrowthServiceNode =
    GROWTH_SERVICES.find((s) => s.id === selectedId) || GROWTH_SERVICES[0];

  const handleSelectService = (service: GrowthServiceNode) => {
    setSelectedId(service.id);
    onNodeChimeRef.current(service.chordFreqs);
    const nodePos = computeNodeWorldPosition(service, explodeRef.current);
    const dirLen = Math.hypot(nodePos.x, nodePos.z) || 1;
    const camX = nodePos.x + (nodePos.x / dirLen) * 4.4;
    const camZ = nodePos.z + (nodePos.z / dirLen) * 4.4;
    focusGoalRef.current = {
      pos: new THREE.Vector3(camX, nodePos.y + 2.35, camZ),
      target: new THREE.Vector3(nodePos.x * 0.45, nodePos.y * 0.75, nodePos.z * 0.45),
    };
    triggerRenderRef.current();
  };

  const handleResetView = () => {
    setExplode(0.18);
    setPreset('all');
    focusGoalRef.current = {
      pos: DEFAULT_CAM_POS.clone(),
      target: DEFAULT_TARGET.clone(),
    };
    triggerRenderRef.current();
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const w = container.clientWidth || 800;
    const h = container.clientHeight || 520;
    renderer.setSize(w, h);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x093b32);
    scene.fog = new THREE.FogExp2(0x093b32, 0.032);

    const camera = new THREE.PerspectiveCamera(42, w / Math.max(h, 1), 0.1, 80);
    camera.position.copy(DEFAULT_CAM_POS);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(DEFAULT_TARGET);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 5.2;
    controls.maxDistance = 17.5;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.update();

    // Cancel camera focus animation immediately when user manually drags
    controls.addEventListener('start', () => {
      focusGoalRef.current = null;
    });

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const hemi = new THREE.HemisphereLight(0xd7ebe6, 0x261a10, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffe7ba, 2.15);
    keyLight.position.set(7, 11, 8);
    keyLight.castShadow = !isSoftwareGl;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7ac7b5, 1.1);
    rimLight.position.set(-7, 5, -7);
    scene.add(rimLight);

    // Architectural concentric floor rings
    const floorGeo = new THREE.CircleGeometry(10.5, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x073028,
      roughness: 0.85,
      metalness: 0.08,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.02;
    floor.receiveShadow = true;
    scene.add(floor);

    const orbitRingGeo = new THREE.TorusGeometry(4.5, 0.02, 10, 96);
    const orbitRingMat = new THREE.MeshStandardMaterial({
      color: 0xe5c6a0,
      roughness: 0.35,
      metalness: 0.72,
      transparent: true,
      opacity: 0.45,
    });
    const orbitRing = new THREE.Mesh(orbitRingGeo, orbitRingMat);
    orbitRing.rotation.x = Math.PI / 2;
    orbitRing.position.y = 0.03;
    scene.add(orbitRing);

    const outerRingGeo = new THREE.TorusGeometry(6.4, 0.014, 10, 96);
    const outerRingMat = new THREE.MeshStandardMaterial({
      color: 0xffca28,
      roughness: 0.35,
      metalness: 0.7,
      transparent: true,
      opacity: 0.25,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.x = Math.PI / 2;
    outerRing.position.y = 0.02;
    scene.add(outerRing);

    // Central hero coffee cup vessel (lid resting open, glowing vortex)
    const cupAssembly = buildCoffeeCupAssembly(renderer, { openLidByDefault: true });
    cupAssembly.root.scale.setScalar(0.86);
    scene.add(cupAssembly.root);

    // Orbital service station nodes (composite 3 part groups)
    const nodeGroups = new Map<string, {
      group: THREE.Group;
      core: THREE.Mesh;
      halo: THREE.Mesh;
      base: THREE.Mesh;
      hit: THREE.Mesh;
    }>();
    const hitTargets: THREE.Mesh[] = [];
    const stationDisposables: { geos: THREE.BufferGeometry[]; mats: THREE.Material[] } = {
      geos: [],
      mats: [],
    };

    const baseGeo = new THREE.CylinderGeometry(0.46, 0.56, 0.16, 24);
    const coreGeo = new THREE.OctahedronGeometry(0.32, 0);
    const haloGeo = new THREE.TorusGeometry(0.54, 0.032, 12, 36);
    const hitGeo = new THREE.SphereGeometry(0.72, 10, 8);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    stationDisposables.geos.push(baseGeo, coreGeo, haloGeo, hitGeo);
    stationDisposables.mats.push(hitMat);

    GROWTH_SERVICES.forEach((service) => {
      const group = new THREE.Group();
      group.userData.serviceId = service.id;

      const baseMat = new THREE.MeshStandardMaterial({
        color: 0x0e4c41,
        roughness: 0.55,
        metalness: 0.25,
      });
      const coreMat = new THREE.MeshPhysicalMaterial({
        color: service.accentHex,
        emissive: service.accentHex,
        emissiveIntensity: 0.28,
        roughness: 0.22,
        metalness: 0.65,
        clearcoat: 0.7,
      });
      const haloMat = new THREE.MeshStandardMaterial({
        color: 0xe5c6a0,
        emissive: 0xffca28,
        emissiveIntensity: 0.2,
        roughness: 0.25,
        metalness: 0.85,
        transparent: true,
        opacity: 0.78,
      });
      stationDisposables.mats.push(baseMat, coreMat, haloMat);

      const base = new THREE.Mesh(baseGeo, baseMat);
      base.position.y = -0.35;
      group.add(base);

      const core = new THREE.Mesh(coreGeo, coreMat);
      core.position.y = 0.08;
      group.add(core);

      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 0.08;
      group.add(halo);

      const hit = new THREE.Mesh(hitGeo, hitMat);
      hit.userData.serviceId = service.id;
      group.add(hit);
      hitTargets.push(hit);

      const pos = computeNodeWorldPosition(service, explodeRef.current);
      group.position.set(pos.x, pos.y, pos.z);
      scene.add(group);
      nodeGroups.set(service.id, { group, core, halo, base, hit });
    });

    // Conduit arc lines between connected stations
    const conduitPairs = buildUniqueConduitPairs(GROWTH_SERVICES);
    const conduitLines = conduitPairs.map((pair) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(17 * 3), 3));
      const mat = new THREE.LineBasicMaterial({
        color: 0xffca28,
        transparent: true,
        opacity: 0.35,
      });
      const line = new THREE.Line(geo, mat);
      scene.add(line);
      stationDisposables.geos.push(geo);
      stationDisposables.mats.push(mat);
      return { pair, line, geo, mat };
    });

    // Hub radial lines from center cup to each station
    const spokeLines = GROWTH_SERVICES.map((service) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(2 * 3), 3));
      const mat = new THREE.LineBasicMaterial({
        color: 0xe5c6a0,
        transparent: true,
        opacity: 0.22,
      });
      const line = new THREE.Line(geo, mat);
      scene.add(line);
      stationDisposables.geos.push(geo);
      stationDisposables.mats.push(mat);
      return { service, geo, mat };
    });

    // Raycast click to select orbital nodes
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const handleCanvasClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitTargets, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.serviceId as string | undefined;
        const found = GROWTH_SERVICES.find((s) => s.id === hitId);
        if (found) {
          handleSelectService(found);
        }
      }
    };
    renderer.domElement.addEventListener('click', handleCanvasClick);

    const handleResize = () => {
      const nw = container.clientWidth || 800;
      const nh = container.clientHeight || 520;
      camera.aspect = nw / Math.max(nh, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      requestRender();
    };
    window.addEventListener('resize', handleResize);

    // Coalesced on demand rendering with software WebGL fence sync
    let currentExplode = explodeRef.current;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let frameId = 0;
    const timerIds: number[] = [];
    const registerTimer = (id: number) => {
      timerIds.push(id);
    };

    const tempMid = new THREE.Vector3();

    const syncScene = () => {
      const activePreset = presetRef.current;
      const activeSelected = selectedIdRef.current;
      const visibleList = filterServiceNodes(GROWTH_SERVICES, activePreset);
      const visibleIds = new Set(visibleList.map((s) => s.id));

      // Smoothly interpolate explode factor toward target
      const diff = explodeRef.current - currentExplode;
      currentExplode += diff * 0.16;
      if (Math.abs(diff) < 0.002) {
        currentExplode = explodeRef.current;
      }

      // Gently scale ring radius with explode
      const ringScale = (4.5 + currentExplode * 1.9) / 4.5;
      orbitRing.scale.set(ringScale, ringScale, 1);

      // Update nodes
      const posMap = new Map<string, { x: number; y: number; z: number }>();
      GROWTH_SERVICES.forEach((service) => {
        const entry = nodeGroups.get(service.id);
        if (!entry) return;
        const p = computeNodeWorldPosition(service, currentExplode);
        posMap.set(service.id, p);
        entry.group.position.set(p.x, p.y, p.z);

        const isVisible = visibleIds.has(service.id);
        const isSelected = service.id === activeSelected;

        const coreMat = entry.core.material as THREE.MeshPhysicalMaterial;
        const haloMat = entry.halo.material as THREE.MeshStandardMaterial;
        const baseMat = entry.base.material as THREE.MeshStandardMaterial;

        entry.core.scale.setScalar(isSelected ? 1.38 : isVisible ? 1.0 : 0.72);
        entry.halo.scale.setScalar(isSelected ? 1.32 : isVisible ? 1.0 : 0.78);

        coreMat.emissiveIntensity = isSelected ? 1.15 : isVisible ? 0.35 : 0.05;
        coreMat.opacity = isVisible ? 1 : 0.25;
        coreMat.transparent = !isVisible;
        haloMat.opacity = isSelected ? 1 : isVisible ? 0.65 : 0.15;
        baseMat.opacity = isVisible ? 1 : 0.3;
        baseMat.transparent = !isVisible;
      });

      // Update curved conduit arcs
      conduitLines.forEach(({ pair, geo, mat }) => {
        const a = posMap.get(pair.fromId);
        const b = posMap.get(pair.toId);
        if (!a || !b) return;
        tempMid.set((a.x + b.x) * 0.5, Math.max(a.y, b.y) + 0.95 + currentExplode * 0.45, (a.z + b.z) * 0.5);
        const attr = geo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i <= 16; i += 1) {
          const t = i / 16;
          const inv = 1 - t;
          const x = inv * inv * a.x + 2 * inv * t * tempMid.x + t * t * b.x;
          const y = inv * inv * a.y + 2 * inv * t * tempMid.y + t * t * b.y;
          const z = inv * inv * a.z + 2 * inv * t * tempMid.z + t * t * b.z;
          attr.setXYZ(i, x, y, z);
        }
        attr.needsUpdate = true;

        const highlighted = isConduitActive(pair, visibleIds, activeSelected);
        mat.opacity = highlighted ? 0.85 : 0.1;
        mat.color.setHex(highlighted ? 0xffca28 : 0xe5c6a0);
      });

      // Update hub spokes
      spokeLines.forEach(({ service, geo, mat }) => {
        const p = posMap.get(service.id);
        if (!p) return;
        const attr = geo.getAttribute('position') as THREE.BufferAttribute;
        attr.setXYZ(0, 0, 1.35, 0);
        attr.setXYZ(1, p.x, p.y, p.z);
        attr.needsUpdate = true;
        mat.opacity = service.id === activeSelected ? 0.72 : visibleIds.has(service.id) ? 0.2 : 0.05;
      });

      // Smooth focus camera transition
      let needsAnotherFrame = Math.abs(explodeRef.current - currentExplode) > 0.002;
      if (focusGoalRef.current) {
        camera.position.lerp(focusGoalRef.current.pos, 0.12);
        controls.target.lerp(focusGoalRef.current.target, 0.12);
        const dist = camera.position.distanceTo(focusGoalRef.current.pos);
        if (dist < 0.04) {
          focusGoalRef.current = null;
        } else {
          needsAnotherFrame = true;
        }
      }

      controls.update();
      return needsAnotherFrame;
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const keepGoing = syncScene();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || keepGoing)) {
            requestRender();
          }
        };
        if (isSoftwareGl) {
          scheduleAfterDraw(renderer, done, registerTimer);
        } else {
          done();
        }
      });
    };

    triggerRenderRef.current = requestRender;
    controls.addEventListener('change', requestRender);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      timerIds.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('click', handleCanvasClick);
      controls.dispose();
      disposeCoffeeCupAssembly(cupAssembly);
      floorGeo.dispose();
      floorMat.dispose();
      orbitRingGeo.dispose();
      orbitRingMat.dispose();
      outerRingGeo.dispose();
      outerRingMat.dispose();
      stationDisposables.geos.forEach((g) => g.dispose());
      stationDisposables.mats.forEach((m) => m.dispose());
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Interactive 3D Stage */}
        <div
          data-cursor-theme="dark"
          className="relative flex flex-col overflow-hidden rounded-sm border border-[#093B32]/20 bg-[#093B32] lg:col-span-8"
        >
          <div
            ref={mountRef}
            data-testid="explorer-canvas-container"
            className="h-[390px] w-full lg:h-[430px]"
            aria-label="Interactive 3D Core Growth Architecture orbital explorer"
          />

          {/* Quiet top label */}
          <div className="pointer-events-none absolute left-4 top-4 right-4 flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#E5C6A0]">
              Drag to orbit · Click any station node
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#FAF8F4]/80">
              {visibleServices.length} of 8 Active
            </span>
          </div>

          {/* Unified Bottom Control Dock inside stage (NO backdrop-filter over WebGL) */}
          <div className="border-t border-[#FAF8F4]/15 bg-[#062822] px-4 py-3.5 text-[#FAF8F4]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Filter presets */}
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Service architecture filters">
                {SERVICE_PRESETS.map((item) => {
                  const active = preset === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setPreset(item.id);
                        const match = filterServiceNodes(GROWTH_SERVICES, item.id);
                        if (match.length > 0 && !match.some((s) => s.id === selectedId)) {
                          handleSelectService(match[0]);
                        }
                      }}
                      className={`rounded-sm px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#FFCA28] font-semibold text-[#093B32]'
                          : 'border border-[#FAF8F4]/20 text-[#FAF8F4]/85 hover:border-[#E5C6A0] hover:text-[#FFCA28]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {/* Layer / Explode slider + Reset + Audio */}
              <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#E5C6A0]">
                  <span className="whitespace-nowrap">Layer Expand</span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={explode}
                    onChange={(e) => setExplode(Number(e.target.value))}
                    className="rex-slider w-24"
                    aria-label="Expand orbital service layers"
                  />
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetView}
                    aria-label="Reset 3D camera view"
                    className="inline-flex items-center gap-1 rounded-sm border border-[#FAF8F4]/25 px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[#FAF8F4] hover:border-[#FFCA28] hover:text-[#FFCA28] whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset View</span>
                  </button>

                  <button
                    type="button"
                    onClick={onToggleSound}
                    aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
                    className="inline-flex items-center gap-1 rounded-sm border border-[#FAF8F4]/25 px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[#FAF8F4] hover:border-[#FFCA28] hover:text-[#FFCA28] whitespace-nowrap"
                  >
                    {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                    <span>{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Structured Inspector Panel (Zero pricing in Chapter 04) */}
        <aside className="flex flex-col justify-between rounded-sm border border-[#093B32]/15 bg-[#FAF8F4] p-6 sm:p-7 lg:col-span-4">
          <div className="space-y-5">
            <div className="flex items-baseline justify-between border-b border-[#093B32]/12 pb-3">
              <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#7A522C]">
                Station {activeService.number} · {activeService.classification}
              </span>
            </div>

            <h3 className="font-display text-2xl leading-snug text-[#093B32]">
              {activeService.title}
            </h3>

            <dl className="space-y-4 text-sm leading-relaxed">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#9A3412]">
                  Problem Solved
                </dt>
                <dd className="mt-1 text-[#093B32]/85">{activeService.problemSolved}</dd>
              </div>
              <div className="border-t border-[#093B32]/10 pt-3">
                <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A522C]">
                  Execution
                </dt>
                <dd className="mt-1 text-[#093B32]/85">{activeService.execution}</dd>
              </div>
              <div className="border-t border-[#093B32]/10 pt-3">
                <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#093B32]">
                  Commercial Outcome
                </dt>
                <dd className="mt-1 font-medium text-[#093B32]">
                  {activeService.commercialOutcome}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 border-t border-[#093B32]/12 pt-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7A522C]">
              Connected Stations
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {activeService.connections.map((connId) => {
                const target = GROWTH_SERVICES.find((s) => s.id === connId);
                if (!target) return null;
                return (
                  <button
                    key={connId}
                    type="button"
                    onClick={() => handleSelectService(target)}
                    className="inline-flex items-center gap-1 rounded-sm border border-[#093B32]/20 px-2.5 py-1 text-xs font-medium text-[#093B32] transition-colors hover:border-[#093B32] hover:bg-[#093B32] hover:text-[#FAF8F4]"
                  >
                    <span>
                      {target.number} · {target.shortLabel}
                    </span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {/* Accessible Station Selector Rail below stage (ensures keyboard/mobile taps work seamlessly) */}
      <div
        className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8"
        role="tablist"
        aria-label="Select core growth service station"
      >
        {GROWTH_SERVICES.map((service) => {
          const isSelected = service.id === selectedId;
          const isFilteredOut = preset !== 'all' && service.category !== preset;
          return (
            <button
              key={service.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleSelectService(service)}
              className={`flex flex-col items-start rounded-sm border px-3 py-2.5 text-left transition-colors ${
                isSelected
                  ? 'border-[#093B32] bg-[#093B32] text-[#FAF8F4]'
                  : isFilteredOut
                    ? 'border-[#093B32]/10 bg-[#FAF8F4]/50 text-[#093B32]/45 hover:border-[#093B32]/30'
                    : 'border-[#093B32]/15 bg-[#FAF8F4] text-[#093B32] hover:border-[#093B32]/50'
              }`}
            >
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  isSelected ? 'text-[#FFCA28]' : 'text-[#7A522C]'
                }`}
              >
                {service.number}
              </span>
              <span className="mt-0.5 text-xs font-semibold leading-tight">
                {service.shortLabel}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
