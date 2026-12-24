import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DIVE_DURATION_SECONDS,
  evaluateDivePose,
  evaluateQuadraticBezier,
  FOV_MAX_DELTA_DEG,
  shouldSkipIntro,
} from './divePose';

test('evaluateDivePose clamps strictly at 0 and 1 boundaries', () => {
  const before = evaluateDivePose(-5);
  assert.equal(before.knifeProgress, 0);
  assert.equal(before.sliceCutProgress, 0);
  assert.equal(before.sliceSlideProgress, 0);
  assert.equal(before.glowIntensity, 0);
  assert.equal(before.cameraBezierT, 0);
  assert.equal(before.veilOpacity, 0);
  assert.equal(before.stage, 'idle');

  const after = evaluateDivePose(DIVE_DURATION_SECONDS * 3);
  assert.equal(after.knifeProgress, 1);
  assert.equal(after.sliceCutProgress, 1);
  assert.equal(after.sliceSlideProgress, 1);
  assert.equal(after.glowIntensity, 1);
  assert.equal(after.cameraBezierT, 1);
  assert.equal(after.veilOpacity, 1);
  assert.equal(after.stage, 'complete');
});

test('cheesecake slices down, wedge slides open, and gentle camera glide stays warp free', () => {
  const slicing = evaluateDivePose(DIVE_DURATION_SECONDS * 0.25);
  assert.equal(slicing.stage, 'slicing');
  assert.ok(slicing.knifeProgress > 0.9, 'expected knife aligned for cut');
  assert.ok(slicing.sliceCutProgress > 0, 'expected knife actively cutting downward');

  const reveal = evaluateDivePose(DIVE_DURATION_SECONDS * 0.52);
  assert.equal(reveal.stage, 'revealing');
  assert.ok(reveal.sliceSlideProgress > 0.3, 'expected slice wedge gliding outward');
  assert.ok(reveal.glowIntensity > 0.3, 'expected golden proposal core glowing');

  const enter = evaluateDivePose(DIVE_DURATION_SECONDS * 0.85);
  assert.equal(enter.stage, 'entering');
  assert.ok(enter.fovDeltaDeg <= FOV_MAX_DELTA_DEG);
  assert.ok(FOV_MAX_DELTA_DEG <= 20, 'expected conservative FOV cap to prevent warping');
});

test('quadratic bezier endpoints match exact start and destination', () => {
  const p0 = { x: 0.12, y: 3.18, z: 7.55 };
  const p1 = { x: -0.08, y: 2.35, z: 4.15 };
  const p2 = { x: 0, y: 1.38, z: 0.92 };
  assert.deepEqual(evaluateQuadraticBezier(p0, p1, p2, 0), p0);
  assert.deepEqual(evaluateQuadraticBezier(p0, p1, p2, 1), p2);
});

test('shouldSkipIntro honors ?autostart=1 and prefers-reduced-motion', () => {
  assert.equal(shouldSkipIntro('?autostart=1', false), true);
  assert.equal(shouldSkipIntro('?foo=bar&autostart=1', false), true);
  assert.equal(shouldSkipIntro('', true), true);
  assert.equal(shouldSkipIntro('', false), false);
  assert.equal(shouldSkipIntro('?autostart=0', false), false);
});
