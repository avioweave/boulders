import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

const root = new URL('../', import.meta.url);
test('Pages demo includes the exact library source and icon', async () => {
  for (const [source, published] of [['src/index.js', 'docs/boulders.js'], ['icon.svg', 'docs/icon.svg']]) {
    assert.deepEqual(await readFile(new URL(published, root)), await readFile(new URL(source, root)));
  }
  const html = await readFile(new URL('docs/index.html', root), 'utf8');
  assert.match(html, /\.\/boulders\.js/);
  assert.match(html, /\.\/icon\.svg/);
});

test('Pages demos an instanced field on a 3D slope and a single-asset close view', async () => {
  const html=await readFile(new URL('docs/index.html',root),'utf8');
  assert.match(html,/createBoulderField\(/);
  assert.match(html,/PlaneGeometry\(/);
  assert.match(html,/setY\(/);
  assert.match(html,/id="rockType"/);
  assert.match(html,/data-mode="field"/);
  assert.match(html,/data-mode="single"/);
  assert.match(html,/data-view="quarter"/);
  assert.match(html,/data-view="side"/);
  assert.match(html,/data-view="top"/);
});

test('checked-in foundation browser ESM graph resolves and plans a slope field', async () => {
  const { planScatter } = await import('../docs/vendor/foundation/scatter/index.js');
  const placements = planScatter({
    bounds: { minX: 0, maxX: 2, minZ: 0, maxZ: 2 }, spacing: 1,
    sampleHeight: () => 1, seed: 0, rotationJitter: false,
  });
  assert.equal(placements.length, 4);
});

test('Pages publishes exact mesh source and pinned MIT Three module', async () => {
  for (const [source, published] of [
    ['src/mesh.js','docs/mesh.js'],
    ['node_modules/three/build/three.core.js','docs/vendor/three.core.js'],
    ['node_modules/three/build/three.module.js','docs/vendor/three.module.js'],
    ['node_modules/three/LICENSE','docs/vendor/three-LICENSE'],
  ]) assert.deepEqual(await readFile(new URL(published, root)),await readFile(new URL(source, root)),published);
  const pkg = require('../node_modules/three/package.json');
  assert.equal(pkg.version, '0.180.0'); assert.equal(pkg.license, 'MIT');
  const html = await readFile(new URL('docs/index.html',root),'utf8');
  assert.match(html,/"three": "\.\/vendor\/three\.module\.js"/);
  assert.match(html,/THREE\.WebGLRenderer/);
  assert.match(html,/createBoulder\(/);
  assert.match(html,/planBoulders\(/);
  assert.match(html,/pointerdown|mousedown/);
});
