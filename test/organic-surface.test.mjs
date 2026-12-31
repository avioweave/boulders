import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createBoulderGeometry, createBoulderMaterial } from '../src/mesh.js';

test('seeded boulder has a dense welded, smooth, grounded organic surface', () => {
  for (const family of ['block', 'slab', 'spire']) {
    const g = createBoulderGeometry({ seed: 17, family });
    const twin = createBoulderGeometry({ seed: 17, family });
    const p = g.getAttribute('position'), n = g.getAttribute('normal');
    assert.deepEqual(Array.from(p.array), Array.from(twin.getAttribute('position').array));
    assert.ok(g.index, 'shared indexed vertices, not duplicated triangle corners');
    assert.ok(p.count > 500, 'resolution supports eroded shoulders and broad lobes');
    assert.ok(g.index.count > 2500);
    assert.ok(!g.getAttribute('color'), 'no independent triangle palette');
    const center = new THREE.Vector3(0, .4, 0), outward = new THREE.Vector3();
    let sides = 0;
    for (let i = 0; i < p.count; i++) {
      const point = new THREE.Vector3().fromBufferAttribute(p, i);
      const normal = new THREE.Vector3().fromBufferAttribute(n, i);
      assert.ok(point.toArray().every(Number.isFinite) && normal.toArray().every(Number.isFinite));
      assert.ok(Math.abs(normal.length() - 1) < 1e-4);
      if (point.y > .08 && point.y < g.boundingBox.max.y - .08) {
        outward.copy(point).sub(center).setY(0);
        assert.ok(normal.dot(outward) > 0, 'side normal points away from center');
        sides++;
      }
    }
    assert.ok(sides > 400);
    assert.ok(Math.abs(g.boundingBox.min.y) < 1e-5, 'flat grounded footing');
    assert.ok(g.boundingBox.max.y > .3);
    const faceNormals = [];
    for (let t = 0; t < g.index.count; t += 3) {
      const a = new THREE.Vector3().fromBufferAttribute(p, g.index.getX(t));
      const b = new THREE.Vector3().fromBufferAttribute(p, g.index.getX(t + 1));
      const c = new THREE.Vector3().fromBufferAttribute(p, g.index.getX(t + 2));
      const face = b.sub(a).cross(c.sub(a)).normalize();
      if (a.y > .15 && a.y < g.boundingBox.max.y - .15) faceNormals.push(face);
    }
    assert.ok(faceNormals.length > 500);
  }
});

test('granite reads as midtone mottled mineral rather than bleached white noise', () => {
  const m = createBoulderMaterial({ rockType: 'granite' });
  const { data, width } = m.map.image;
  const samples = [];
  for (let y = 0; y < width; y += 16) for (let x = 0; x < width; x += 16) {
    let sum = 0;
    for (let dy = 0; dy < 16; dy++) for (let dx = 0; dx < 16; dx++)
      sum += data[((y + dy) * width + x + dx) * 4];
    samples.push(sum / 256);
  }
  const average = samples.reduce((a,b) => a+b, 0) / samples.length;
  assert.ok(average > 125 && average < 185, `granite average ${average}`);
  assert.ok(Math.max(...samples)-Math.min(...samples)>18, 'coherent color variation survives downsampling');
  m.map.dispose(); m.bumpMap.dispose(); m.dispose();
});

test('stone microdetail perturbs surface normals rather than being painted triangles', () => {
  for (const rockType of ['granite', 'basalt', 'sandstone', 'limestone']) {
    const m = createBoulderMaterial({ rockType });
    assert.equal(m.flatShading, false);
    assert.ok(m.bumpMap?.isDataTexture && m.bumpScale > 0);
    assert.equal(m.map.image.width, m.bumpMap.image.width);
    m.map.dispose(); m.bumpMap.dispose(); m.dispose();
  }
});
