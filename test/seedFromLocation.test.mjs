// Seeding (src/index.js) proven to be stable, quantized and foundation-backed before any geometry exists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as B from '../src/index.js';

test('seedFromLocation: stable, quantized to 1 cm, neighbors differ, salt mixed in', () => {
  const a = B.seedFromLocation({ x: 1234.567, y: -89.012 });
  assert.equal(a, B.seedFromLocation({ x: 1234.567, y: -89.012 }));
  assert.equal(a, B.seedFromLocation({ x: 1234.5671, y: -89.0121 }), 'below 1 cm: same seed');
  assert.notEqual(a, B.seedFromLocation({ x: 1234.577, y: -89.012 }), '1 cm east: differs');
  assert.equal(a, B.seedFromLocation({ x: 1234.567, z: 89.012 }), 'z is -y');
  assert.notEqual(B.seedFromLocation({ x: 1, y: 2 }, 1), B.seedFromLocation({ x: 1, y: 2 }, 2));
  assert.throws(() => B.seedFromLocation({}), /finite coordinates/);
  // 10k neighbors on a 1 m grid: no collisions
  const s = new Set();
  for (let i = 0; i < 100; i++) for (let j = 0; j < 100; j++) s.add(B.seedFromLocation({ x: i, y: j }));
  assert.equal(s.size, 10000);
});

test('seedFromKey and randomFrom are deterministic', () => {
  assert.equal(B.seedFromKey('granite'), B.seedFromKey('granite'));
  assert.notEqual(B.seedFromKey('granite'), B.seedFromKey('shale'));
  const r1 = B.randomFrom(42), r2 = B.randomFrom(42);
  assert.equal(r1(), r2());
  assert.notEqual(B.randomFrom(42)(), B.randomFrom(43)());
});
