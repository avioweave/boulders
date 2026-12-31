import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planBoulders } from '../src/index.js';

test('places boulders only within an elevation band and slope range', () => {
  const rocks = planBoulders({
    bounds: { minX: 0, maxX: 4, minZ: 0, maxZ: 4 },
    spacing: 2,
    sampleHeight: (x, z) => x + z / 2,
    elevationBand: [2, 4],
    slopeRange: [1, 1.2],
  });
  assert.deepEqual(rocks, [
    { x: 1, y: 1.5, z: 1, slope: Math.hypot(1, 0.5) },
    { x: 3, y: 3.5, z: 1, slope: Math.hypot(1, 0.5) },
    { x: 1, y: 2.5, z: 3, slope: Math.hypot(1, 0.5) },
  ].filter(rock => rock.y >= 2));
});

test('adjacent tile plans preserve world-grid placements', () => {
  const sampleHeight = (x, z) => x * 0.2 + z;
  const options = { spacing: 2, sampleHeight, elevationBand: [-10, 10] };
  const whole = planBoulders({ ...options, bounds: { minX: -4, maxX: 4, minZ: -2, maxZ: 2 } });
  const left = planBoulders({ ...options, bounds: { minX: -4, maxX: 0, minZ: -2, maxZ: 2 } });
  const right = planBoulders({ ...options, bounds: { minX: 0, maxX: 4, minZ: -2, maxZ: 2 } });
  assert.deepEqual([...left, ...right].sort((a, b) => a.z - b.z || a.x - b.x), whole);
});

test('rejects invalid configuration and skips missing height samples', () => {
  const bounds = { minX: 0, maxX: 2, minZ: 0, maxZ: 2 };
  assert.throws(() => planBoulders({ bounds, spacing: 0, sampleHeight: () => 1 }), RangeError);
  assert.throws(() => planBoulders({ bounds, spacing: 2, sampleHeight: () => 1, slopeRange: [2, 1] }), RangeError);
  assert.deepEqual(planBoulders({ bounds, spacing: 2, sampleHeight: (x) => x > 1 ? NaN : 1 }), []);
});
