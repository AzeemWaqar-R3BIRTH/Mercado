export interface DivePoseState {
  knifeProgress: number;
  sliceCutProgress: number;
  sliceSlideProgress: number;
  glowIntensity: number;
  interiorLightIntensity: number;
  motesIntensity: number;
  cameraBezierT: number;
  fovDeltaDeg: number;
  veilOpacity: number;
  stage: 'idle' | 'slicing' | 'revealing' | 'entering' | 'complete';
}

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

export function smoothStep(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

export function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - (1 - x) * (1 - x) * (1 - x);
}

export function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export const DIVE_DURATION_SECONDS = 2.65;
// Conservative FOV widening so there is zero fisheye warping during the slice glide
export const FOV_MAX_DELTA_DEG = 16;

export function evaluateDivePose(
  elapsedSeconds: number,
  durationSeconds: number = DIVE_DURATION_SECONDS,
): DivePoseState {
  const safeDuration = durationSeconds > 0 ? durationSeconds : DIVE_DURATION_SECONDS;
  const rawT = clamp01(elapsedSeconds / safeDuration);

  // Phase 1: Cake server rises and aligns along slice seam (0.00 to 0.24)
  const knifeProgress = easeInOutCubic(rawT / 0.24);

  // Phase 2: Server slices cleanly downward through the cheesecake layers (0.16 to 0.42)
  const sliceCutProgress = easeInOutCubic((rawT - 0.16) / 0.26);

  // Phase 3: Freshly cut wedge slides smoothly forward and slightly aside (0.34 to 0.72)
  const sliceSlideProgress = easeInOutCubic((rawT - 0.34) / 0.38);

  // Warm golden glow & sugar motes bloom steadily as wedge reveals interior core
  const glowIntensity = smoothStep((rawT - 0.34) / 0.36);
  const interiorLightIntensity = 0.2 + glowIntensity * 2.2;
  const motesIntensity = clamp01(smoothStep((rawT - 0.32) / 0.34) * (1 - smoothStep((rawT - 0.88) / 0.12) * 0.25));

  // Phase 4: Camera glides straight toward the revealed golden aperture (0.52 to 1.00)
  const cameraBezierT = easeInOutCubic((rawT - 0.52) / 0.48);
  const fovDeltaDeg = smoothStep((rawT - 0.60) / 0.40) * FOV_MAX_DELTA_DEG;

  // Clean warm ivory crossfade veil into Chapter 01 (0.85 to 1.00)
  const veilOpacity = smoothStep((rawT - 0.85) / 0.15);

  let stage: DivePoseState['stage'] = 'idle';
  if (rawT <= 0) {
    stage = 'idle';
  } else if (rawT < 0.34) {
    stage = 'slicing';
  } else if (rawT < 0.56) {
    stage = 'revealing';
  } else if (rawT < 1) {
    stage = 'entering';
  } else {
    stage = 'complete';
  }

  return {
    knifeProgress,
    sliceCutProgress,
    sliceSlideProgress,
    glowIntensity,
    interiorLightIntensity,
    motesIntensity,
    cameraBezierT,
    fovDeltaDeg,
    veilOpacity,
    stage,
  };
}

export function shouldSkipIntro(
  searchString: string,
  prefersReducedMotion: boolean,
): boolean {
  if (prefersReducedMotion) return true;
  if (!searchString) return false;
  try {
    const normalized = searchString.startsWith('?') ? searchString : `?${searchString}`;
    const params = new URLSearchParams(normalized);
    return params.get('autostart') === '1';
  } catch {
    return false;
  }
}

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export function evaluateQuadraticBezier(
  p0: Vec3Tuple,
  p1: Vec3Tuple,
  p2: Vec3Tuple,
  t: number,
): Vec3Tuple {
  const u = clamp01(t);
  const inv = 1 - u;
  return {
    x: inv * inv * p0.x + 2 * inv * u * p1.x + u * u * p2.x,
    y: inv * inv * p0.y + 2 * inv * u * p1.y + u * u * p2.y,
    z: inv * inv * p0.z + 2 * inv * u * p1.z + u * u * p2.z,
  };
}

export function computeResponsiveIntroFov(width: number, height: number): number {
  const safeH = Math.max(height, 1);
  const aspect = width / safeH;
  if (aspect < 0.65) return 50; // Portrait mobile (balanced, zero warp)
  if (aspect < 1.0) return 44;  // Tablet portrait
  return 38;                    // Desktop landscape (natural editorial lens)
}
