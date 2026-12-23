import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DIVE_DURATION_SECONDS,
  evaluateDivePose,
  evaluateQuadraticBezier,
  shouldSkipIntro,
} from './divePose';

test('evaluateDivePose clamps strictly at 0 and 1 boundaries', () => {
  const before = evaluateDivePose(-5);
  assert.equal(before.claspProgress, 0);
  assert.equal(before.lidOpenProgress, 0);
  assert.equal(before.cameraBezierT, 0);
  assert.equal(before.veilOpacity, 0);
  assert.equal(before.stage, 'idle');

  const after = evaluateDivePose(DIVE_DURATION_SECONDS * 3);
  assert.equal(after.claspProgress, 1);
  assert.equal(after.lidOpenProgress, 1);
  assert.equal(after.cameraBezierT, 1);
  assert.equal(after.veilOpacity, 1);
  assert.equal(after.stage, 'complete');
});

test('lid opens past 90 degrees before plunge completes', () => {
  const mid = evaluateDivePose(DIVE_DURATION_SECONDS * 0.56);
  const lidDegrees = (mid.lidAngleRad * 180) / Math.PI;
  assert.ok(lidDegrees > 90, `expected lid open > 90 deg, got ${lidDegrees.toFixed(1)}`);
  assert.ok(mid.fovDeltaDeg > 0, 'expected dynamic FOV widening during plunge');
  assert.equal(mid.stage, 'plunge');
});

test('quadratic bezier endpoints match exact start and destination', () => {
  const p0 = { x: 0, y: 3, z: 7 };
  const p1 = { x: 0.4, y: 6, z: 2.3 };
  const p2 = { x: 0, y: 1.5, z: 0.1 };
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
