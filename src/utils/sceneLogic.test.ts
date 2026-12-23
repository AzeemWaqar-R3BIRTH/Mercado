import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cursorThemeFromLuminance,
  parseCssColor,
  pickCursorThemeFromStack,
  relativeLuminance,
} from './cursorTheme';
import {
  buildUniqueConduitPairs,
  computeNodeWorldPosition,
  filterServiceNodes,
  isConduitActive,
} from './orbitalGraph';
import { GROWTH_SERVICES } from '../data/proposalData';

test('dynamic cursor luminance classifies light ivory and dark forest correctly', () => {
  const forest = parseCssColor('#093B32');
  const ivory = parseCssColor('#FAF8F4');
  assert.ok(forest && ivory);

  assert.equal(cursorThemeFromLuminance(relativeLuminance(forest)), 'dark');
  assert.equal(cursorThemeFromLuminance(relativeLuminance(ivory)), 'light');

  assert.equal(
    pickCursorThemeFromStack([
      { backgroundColor: 'rgba(0, 0, 0, 0)' },
      { explicitTheme: 'dark', backgroundColor: 'rgb(250, 248, 244)' },
    ]),
    'dark',
  );
  assert.equal(
    pickCursorThemeFromStack([
      { backgroundColor: 'rgb(242, 239, 233)' },
    ]),
    'light',
  );
});

test('orbital graph presets, conduit pairs, and explode radius behave deterministically', () => {
  assert.equal(filterServiceNodes(GROWTH_SERVICES, 'all').length, 8);
  assert.equal(filterServiceNodes(GROWTH_SERVICES, 'demand').length, 3);
  assert.equal(filterServiceNodes(GROWTH_SERVICES, 'trust').length, 3);
  assert.equal(filterServiceNodes(GROWTH_SERVICES, 'conversion').length, 2);

  const pairs = buildUniqueConduitPairs(GROWTH_SERVICES);
  assert.ok(pairs.length >= 8);
  const uniqueKeys = new Set(pairs.map((p) => p.key));
  assert.equal(uniqueKeys.size, pairs.length);

  const visibleAll = new Set(GROWTH_SERVICES.map((s) => s.id));
  assert.equal(isConduitActive(pairs[0], visibleAll, null), true);

  const collapsed = computeNodeWorldPosition(GROWTH_SERVICES[0], 0);
  const expanded = computeNodeWorldPosition(GROWTH_SERVICES[0], 1);
  assert.ok(Math.hypot(expanded.x, expanded.z) > Math.hypot(collapsed.x, collapsed.z));
});
