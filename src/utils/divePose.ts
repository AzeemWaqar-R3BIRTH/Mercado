export interface DivePoseState {
  pitcherApproachProgress: number;
  pitcherTiltProgress: number;
  pitcherExitProgress: number;
  pourDropReach: number;
  pourStreamProgress: number;
  artProgress: number;
  glowIntensity: number;
  interiorLightIntensity: number;
  steamIntensity: number;
  motesIntensity: number;
  cameraOverheadT: number;
  cameraBezierT: number;
  fovDeltaDeg: number;
  veilOpacity: number;
  stage: 'idle' | 'pouring' | 'blooming' | 'diving' | 'complete';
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

export const DIVE_DURATION_SECONDS = 3.6;
// Conservative FOV widening so there is zero fisheye warping during the latte dive
export const FOV_MAX_DELTA_DEG = 14;

export function evaluateDivePose(
  elapsedSeconds: number,
  durationSeconds: number = DIVE_DURATION_SECONDS,
): DivePoseState {
  const safeDuration = durationSeconds > 0 ? durationSeconds : DIVE_DURATION_SECONDS;
  const rawT = clamp01(elapsedSeconds / safeDuration);

  // Phase 1: Pitcher lifts from resting plinth into pour poise (0.00 -> 0.19)
  const pitcherApproachProgress = easeInOutCubic(rawT / 0.19);

  // Pitcher tilts smoothly down to pour (0.09 -> 0.21), tilts upright & exits cleanly right (0.56 -> 0.74)
  const tiltUp = easeInOutCubic((rawT - 0.09) / 0.12);
  const tiltBack = easeInOutCubic((rawT - 0.55) / 0.14);
  const pitcherTiltProgress = clamp01(tiltUp * (1 - tiltBack));
  const pitcherExitProgress = easeInOutCubic((rawT - 0.56) / 0.20);

  // Phase 2: Volumetric milk stream plunges from spout into espresso crema (0.14 -> 0.59)
  const pourDropReach = easeOutCubic((rawT - 0.14) / 0.05);
  const streamRampIn = smoothStep((rawT - 0.14) / 0.05);
  const streamPinchOff = smoothStep((rawT - 0.53) / 0.06);
  const pourStreamProgress = clamp01(streamRampIn * (1 - streamPinchOff));

  // Real-time Rosetta latte art draws smoothly during active pour (0.16 -> 0.58)
  const artProgress = easeInOutCubic((rawT - 0.16) / 0.42);

  // Camera glides smoothly upward to barista POV during pour (0.04 -> 0.46)
  const cameraOverheadT = easeInOutCubic((rawT - 0.04) / 0.42);

  // Phase 3: Warm golden shimmer & motes bloom across completed Rosetta (0.56 -> 0.80)
  const glowIntensity = smoothStep((rawT - 0.56) / 0.22);
  const interiorLightIntensity = 0.25 + glowIntensity * 1.95;
  const steamIntensity = clamp01(1 - smoothStep((rawT - 0.70) / 0.24));
  const motesIntensity = clamp01(
    smoothStep((rawT - 0.54) / 0.20) * (1 - smoothStep((rawT - 0.90) / 0.10) * 0.2),
  );

  // Phase 4: Smooth dive directly into the glowing latte art heart (0.68 -> 1.00)
  const cameraBezierT = easeInOutCubic((rawT - 0.68) / 0.32);
  const fovDeltaDeg = smoothStep((rawT - 0.72) / 0.28) * FOV_MAX_DELTA_DEG;

  // Clean warm ivory crossfade veil into Chapter 01 only in final glide (0.87 -> 1.00)
  const veilOpacity = smoothStep((rawT - 0.87) / 0.13);

  let stage: DivePoseState['stage'] = 'idle';
  if (rawT <= 0) {
    stage = 'idle';
  } else if (rawT < 0.58) {
    stage = 'pouring';
  } else if (rawT < 0.72) {
    stage = 'blooming';
  } else if (rawT < 1) {
    stage = 'diving';
  } else {
    stage = 'complete';
  }

  return {
    pitcherApproachProgress,
    pitcherTiltProgress,
    pitcherExitProgress,
    pourDropReach,
    pourStreamProgress,
    artProgress,
    glowIntensity,
    interiorLightIntensity,
    steamIntensity,
    motesIntensity,
    cameraOverheadT,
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
  if (aspect < 0.65) return 58; // Portrait mobile fits cup + grounded pitcher cleanly
  if (aspect < 1.0) return 46;  // Tablet portrait
  return 38;                    // Desktop landscape natural editorial lens
}
