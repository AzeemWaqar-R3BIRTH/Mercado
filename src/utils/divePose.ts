export interface DivePoseState {
  claspProgress: number;
  lidOpenProgress: number;
  lidAngleRad: number;
  steamIntensity: number;
  vortexIntensity: number;
  interiorLightIntensity: number;
  cameraBezierT: number;
  fovDeltaDeg: number;
  veilOpacity: number;
  stage: 'idle' | 'unlatch' | 'open' | 'plunge' | 'complete';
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

export const DIVE_DURATION_SECONDS = 2.45;
// Lid opens ~118 degrees (strictly > 90 degrees) before camera plunge finishes
export const LID_MAX_OPEN_RAD = (118 * Math.PI) / 180;
export const FOV_MAX_DELTA_DEG = 34;

export function evaluateDivePose(
  elapsedSeconds: number,
  durationSeconds: number = DIVE_DURATION_SECONDS,
): DivePoseState {
  const safeDuration = durationSeconds > 0 ? durationSeconds : DIVE_DURATION_SECONDS;
  const rawT = clamp01(elapsedSeconds / safeDuration);

  // Phase 1: Sculpted front brass clasp rotates open (0.00 to 0.22)
  const claspProgress = easeOutCubic(rawT / 0.22);

  // Phase 2: Rear hinged lid lifts and swings open past 90 deg (0.14 to 0.54)
  const lidOpenProgress = easeInOutCubic((rawT - 0.14) / 0.40);
  const lidAngleRad = lidOpenProgress * LID_MAX_OPEN_RAD;

  // Steam wisps & interior glow ramp as lid clears rim (0.20 to 0.65)
  const steamIntensity = clamp01(smoothStep((rawT - 0.18) / 0.38) * (1 - smoothStep((rawT - 0.86) / 0.14) * 0.35));
  const vortexIntensity = smoothStep((rawT - 0.22) / 0.42);
  const interiorLightIntensity = 1.6 + vortexIntensity * 5.2;

  // Phase 3: Camera arcs smoothly overhead along quadratic Bezier and plunges (0.38 to 1.00)
  const cameraBezierT = easeInOutCubic((rawT - 0.38) / 0.62);
  const fovDeltaDeg = smoothStep((rawT - 0.46) / 0.54) * FOV_MAX_DELTA_DEG;

  // Warm veil crossfades cleanly into Chapter 01 at the end of the plunge (0.76 to 1.00)
  const veilOpacity = smoothStep((rawT - 0.76) / 0.24);

  let stage: DivePoseState['stage'] = 'idle';
  if (rawT <= 0) {
    stage = 'idle';
  } else if (rawT < 0.22) {
    stage = 'unlatch';
  } else if (rawT < 0.50) {
    stage = 'open';
  } else if (rawT < 1) {
    stage = 'plunge';
  } else {
    stage = 'complete';
  }

  return {
    claspProgress,
    lidOpenProgress,
    lidAngleRad,
    steamIntensity,
    vortexIntensity,
    interiorLightIntensity,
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
  if (aspect < 0.65) return 56; // Portrait mobile
  if (aspect < 1.0) return 48;  // Tablet portrait
  return 40;                    // Desktop landscape
}
