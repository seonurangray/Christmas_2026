import test from 'node:test';
import assert from 'node:assert/strict';
import { createTreePoints } from '../src/geometry.js';

test('the tree is made of finite, printable ASCII characters in three dimensions', () => {
  const points = createTreePoints(2026);
  assert.ok(points.length > 1000, 'tree should contain a detailed field of characters');
  for (const point of points) {
    assert.ok([point.x, point.y, point.z, point.phase].every(Number.isFinite));
    assert.match(point.glyph, /^[\x21-\x7e]$/);
  }
  const needles = points.filter((point) => point.kind === 'needle');
  assert.ok(Math.max(...needles.map((p) => p.z)) > 0.5);
  assert.ok(Math.min(...needles.map((p) => p.z)) < -0.5);
  const upper = needles.filter((p) => p.y > 1.5);
  const lower = needles.filter((p) => p.y < -0.5);
  assert.ok(Math.max(...upper.map((p) => Math.abs(p.x))) < Math.max(...lower.map((p) => Math.abs(p.x))));
});

test('the crown, garland, ornaments and trunk are present for every seed', () => {
  for (const seed of [0, 1, 2026]) {
    const points = createTreePoints(seed);
    for (const kind of ['star', 'garland', 'ornament', 'trunk']) {
      assert.ok(points.some((point) => point.kind === kind), `${kind} missing for seed ${seed}`);
    }
  }
});
