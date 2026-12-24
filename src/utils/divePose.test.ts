import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  DIVE_DURATION_SECONDS,
  evaluateDivePose,
  evaluateQuadraticBezier,
  FOV_MAX_DELTA_DEG,
  shouldSkipIntro,
} from './divePose';
import {
  buildClosedCupProfile,
  buildClosedPitcherProfile,
  buildClosedSaucerProfile,
} from '../three/latteCoffeeBuilder';

test('evaluateDivePose clamps strictly at 0 and 1 boundaries', () => {
  const before = evaluateDivePose(-5);
  assert.equal(before.pitcherApproachProgress, 0);
  assert.equal(before.pitcherTiltProgress, 0);
  assert.equal(before.pourStreamProgress, 0);
  assert.equal(before.artProgress, 0);
  assert.equal(before.glowIntensity, 0);
  assert.equal(before.cameraBezierT, 0);
  assert.equal(before.veilOpacity, 0);
  assert.equal(before.stage, 'idle');

  const after = evaluateDivePose(DIVE_DURATION_SECONDS * 3);
  assert.equal(after.pitcherApproachProgress, 1);
  assert.equal(after.pitcherExitProgress, 1);
  assert.equal(after.artProgress, 1);
  assert.equal(after.glowIntensity, 1);
  assert.equal(after.cameraBezierT, 1);
  assert.equal(after.veilOpacity, 1);
  assert.equal(after.stage, 'complete');
});

test('pitcher pours continuous stream, draws rosetta latte art, and camera dives cleanly without warp', () => {
  const pouring = evaluateDivePose(DIVE_DURATION_SECONDS * 0.36);
  assert.equal(pouring.stage, 'pouring');
  assert.ok(pouring.pitcherApproachProgress > 0.9, 'expected pitcher positioned over cup');
  assert.ok(pouring.pitcherTiltProgress > 0.9, 'expected pitcher tilted to pour');
  assert.ok(pouring.pourStreamProgress > 0.8, 'expected milk pour stream flowing');
  assert.ok(pouring.artProgress > 0.25 && pouring.artProgress < 0.80, 'expected rosetta actively drawing');

  const blooming = evaluateDivePose(DIVE_DURATION_SECONDS * 0.65);
  assert.equal(blooming.stage, 'blooming');
  assert.equal(blooming.artProgress, 1, 'expected finished rosetta before dive');
  assert.ok(blooming.pitcherExitProgress > 0.2, 'expected pitcher clearing camera dive path');
  assert.ok(blooming.glowIntensity > 0.1, 'expected golden shimmer across latte art');

  const diving = evaluateDivePose(DIVE_DURATION_SECONDS * 0.85);
  assert.equal(diving.stage, 'diving');
  assert.ok(diving.cameraBezierT > 0.4, 'expected camera descending smoothly into latte heart');
  assert.ok(diving.fovDeltaDeg <= FOV_MAX_DELTA_DEG);
  assert.ok(FOV_MAX_DELTA_DEG <= 20, 'expected conservative FOV cap to prevent warping');
});

test('closed lathe profiles produce valid outward normals without invisible shells', () => {
  const profiles = [
    { name: 'cup', pts: buildClosedCupProfile() },
    { name: 'saucer', pts: buildClosedSaucerProfile() },
    { name: 'pitcher', pts: buildClosedPitcherProfile() },
  ];

  profiles.forEach(({ name, pts }) => {
    // Profiles must start and end cleanly on symmetry axis r=0 (closed manifold)
    assert.equal(pts[0].x, 0, `${name} must start closed on axis`);
    assert.equal(pts[pts.length - 1].x, 0, `${name} must close back to axis`);

    const geo = new THREE.LatheGeometry(pts, 24);
    const norm = geo.getAttribute('normal') as THREE.BufferAttribute;
    assert.ok(norm.count > 0);
    for (let i = 0; i < norm.count; i += 1) {
      const nx = norm.getX(i);
      const ny = norm.getY(i);
      const nz = norm.getZ(i);
      assert.ok(Number.isFinite(nx) && Number.isFinite(ny) && Number.isFinite(nz), `${name} normals must be finite`);
      const len = Math.hypot(nx, ny, nz);
      assert.ok(len > 0.9, `${name} normal length must be unit`);
    }
    geo.dispose();
  });
});

test('quadratic bezier endpoints match exact start and destination', () => {
  const p0 = { x: 0.04, y: 4.18, z: 3.05 };
  const p1 = { x: 0.0, y: 2.95, z: 1.45 };
  const p2 = { x: 0.0, y: 1.78, z: 0.08 };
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
