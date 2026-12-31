import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createBoulder, createBoulderMaterial, createBoulderGeometry } from '../src/mesh.js';
import { planBoulders } from '../src/index.js';

const signature = g => Array.from(g.attributes.position.array).map(v => v.toFixed(5)).join(',');
const edgeKey = (a,b) => [a,b].sort().join('|');
const vertexKey = (p,i) => [0,1,2].map(k => p.getX ? [p.getX(i),p.getY(i),p.getZ(i)][k].toFixed(5) : '').join(',');

test('seeded geometry is deterministic, finite, closed, and outward-facing', () => {
  for (const family of ['block', 'slab', 'spire']) for (const seed of [0, 7, 123456]) {
    const g = createBoulderGeometry({ seed, family });
    assert.equal(signature(g), signature(createBoulderGeometry({ seed, family })));
    const p = g.attributes.position, n = g.attributes.normal;
    assert.ok(p.count >= 500 && n.count === p.count && g.index);
    const edges = new Map();
    for (let i=0; i<g.index.count; i+=3) {
      const ids=[g.index.getX(i),g.index.getX(i+1),g.index.getX(i+2)];
      const a = new THREE.Vector3().fromBufferAttribute(p,ids[0]), b = new THREE.Vector3().fromBufferAttribute(p,ids[1]), c = new THREE.Vector3().fromBufferAttribute(p,ids[2]);
      const face = new THREE.Vector3().subVectors(b,a).cross(new THREE.Vector3().subVectors(c,a));
      assert.ok(face.length() > 1e-7, `degenerate ${family} ${seed} ${i}`);
      const centroid = a.clone().add(b).add(c).multiplyScalar(1/3);
      if (centroid.y > .01 && centroid.y < g.boundingBox.max.y-.02)
        assert.ok(face.dot(new THREE.Vector3(centroid.x,0,centroid.z)) > 0, `inward side ${family} ${seed} ${i}`);
      if (centroid.y === 0) assert.ok(face.y < 0, 'underside faces down');
      for (let j=0; j<3; j++) {
        const v=ids[j], w=ids[(j+1)%3], k=edgeKey(vertexKey(p,v),vertexKey(p,w));
        edges.set(k,(edges.get(k)||0)+1);
      }
    }
    assert.ok([...edges.values()].every(v => v===2), 'every geometric edge has exactly two faces, including the longitudinal seam');
    for (const a of [p,n,g.attributes.uv]) assert.ok(Array.from(a.array).every(Number.isFinite));
    for (let i=0; i<n.count; i++) assert.ok(Math.abs(new THREE.Vector3().fromBufferAttribute(n,i).length()-1)<1e-5);
    g.computeBoundingBox();
    assert.ok(Math.abs(g.boundingBox.min.y)<1e-5 && g.boundingBox.max.y > 0.3);
    assert.ok(g.boundingBox.min.x > -2 && g.boundingBox.max.x < 2);
  }
});

test('shape families and seeds change silhouette and proportions', () => {
  const geometries = ['block','slab','spire'].map(family => createBoulderGeometry({ seed: 17, family }));
  assert.equal(new Set(geometries.map(signature)).size, 3);
  assert.notEqual(signature(createBoulderGeometry({seed:17})),signature(createBoulderGeometry({seed:18})));
  const aspect = g => { g.computeBoundingBox(); const s = g.boundingBox.getSize(new THREE.Vector3()); return s.y/Math.max(s.x,s.z); };
  assert.ok(aspect(geometries[1]) < aspect(geometries[0]));
  assert.ok(aspect(geometries[2]) > aspect(geometries[0]));
  assert.throws(() => createBoulderGeometry({family:'unknown'}), RangeError);
});

test('rock material has procedural texture, rough stone finish and colors', () => {
  const m=createBoulderMaterial();
  assert.ok(m.isMeshStandardMaterial && !m.vertexColors && m.roughness >= .85 && m.bumpMap);
  assert.ok(m.map?.isDataTexture && m.map.image.data.some(v=>v!==m.map.image.data[0]));
});

test('named stone finishes have distinct actual grain and bedding textures', () => {
  const types=['granite','basalt','sandstone','limestone'];
  const mats=types.map(rockType=>createBoulderMaterial({rockType}));
  const sig=m=>Array.from(m.map.image.data).join(',');
  assert.equal(new Set(mats.map(sig)).size,types.length);
  for(const m of mats) assert.ok(m.isMeshStandardMaterial && m.map.isDataTexture && m.roughness>=.85);
  const avg=m=>{const a=m.map.image.data;let sum=[0,0,0];for(let i=0;i<a.length;i+=4)for(let k=0;k<3;k++)sum[k]+=a[i+k];return sum.map(x=>x/(a.length/4));};
  const [granite,basalt,sandstone,limestone]=mats.map(avg);
  assert.ok(basalt[0]<granite[0]*.65);
  assert.ok(sandstone[0]>sandstone[2]*1.3);
  assert.ok(limestone[0]>basalt[0]*2);
  assert.throws(()=>createBoulderMaterial({rockType:'toString'}),RangeError);
  const mesh=createBoulder({rockType:'sandstone'});
  assert.equal(sig(mesh.material),sig(mats[2]));
});

test('planner outputs instantiate positioned Three meshes without changing planner API', () => {
  const placements=planBoulders({bounds:{minX:0,maxX:12,minZ:0,maxZ:12},spacing:4,sampleHeight:(x,z)=>x*.1+z*.05});
  const mesh=createBoulder({seed:42, family:'block', placement:placements[0], scale:2});
  assert.ok(mesh.isMesh && mesh.geometry.isBufferGeometry);
  assert.deepEqual(mesh.position.toArray(),[placements[0].x,placements[0].y,placements[0].z]);
  assert.deepEqual(mesh.scale.toArray(),[2,2,2]);
  assert.equal(placements.length,9);
});
