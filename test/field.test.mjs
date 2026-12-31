import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createBoulderField} from '../src/mesh.js';
import {planBoulders} from '../src/index.js';

const terrain=(x,z)=>.3*x+.12*z;
const plan=bounds=>planBoulders({bounds,spacing:1,sampleHeight:terrain});
function records(field){
  const out=new Map(),matrix=new THREE.Matrix4();
  for(const mesh of field.children){
    assert.ok(mesh.isInstancedMesh);
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix);
      const p=mesh.userData.placements[i];
      out.set(`${p.x},${p.z}`,{prototype:mesh.userData.prototypeIndex,matrix:matrix.toArray()});
    }
  }
  return out;
}

test('many placements reuse a bounded set of prototype meshes and materials',()=>{
  const placements=plan({minX:0,maxX:20,minZ:0,maxZ:20});
  const field=createBoulderField({placements,seed:31,prototypes:6,rockType:'basalt',scaleRange:[.55,1.1],sampleHeight:terrain});
  assert.ok(field.isGroup);
  assert.equal([...field.children].reduce((n,m)=>n+m.count,0),placements.length);
  assert.ok(field.children.length<=6 && field.children.length>=3);
  assert.equal(new Set(field.children.map(m=>m.geometry)).size,field.children.length);
  assert.equal(new Set(field.children.map(m=>m.material)).size,1);
  assert.ok(field.children.every(m=>m.castShadow&&m.receiveShadow));
  for(const {matrix} of records(field).values())assert.ok(matrix.every(Number.isFinite));
  assert.throws(()=>createBoulderField({placements,prototypes:0}),RangeError);
});

test('world-coordinate transforms are stable across tile boundaries and input order',()=>{
  const left=plan({minX:0,maxX:5,minZ:0,maxZ:5});
  const right=plan({minX:5,maxX:10,minZ:0,maxZ:5});
  const opts={seed:937,prototypes:5,scaleRange:[.5,1.4],sampleHeight:terrain};
  const joined=records(createBoulderField({placements:[...left,...right],...opts}));
  const tiled=new Map([...records(createBoulderField({placements:right,...opts})),...records(createBoulderField({placements:left,...opts}))]);
  assert.deepEqual(joined,tiled);
  assert.ok(new Set([...joined.values()].map(v=>v.prototype)).size>2);
  assert.ok(new Set([...joined.values()].map(v=>v.matrix.join(','))).size>20);
});

test('hash jitter breaks the visible grid while resampling the surface height',()=>{
  const placements=plan({minX:0,maxX:8,minZ:0,maxZ:8});
  const field=createBoulderField({placements,seed:51,prototypes:6,sampleHeight:terrain,positionJitter:.35});
  const m=new THREE.Matrix4(),p=new THREE.Vector3();let moved=0;
  for(const mesh of field.children)for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,m);p.setFromMatrixPosition(m);
    const original=mesh.userData.placements[i];
    if(Math.hypot(p.x-original.x,p.z-original.z)>.01)moved++;
    assert.ok(Math.abs(p.x-original.x)<=.35 && Math.abs(p.z-original.z)<=.35);
    assert.ok(Math.abs(p.y-terrain(p.x,p.z))<1e-5);
  }
  assert.ok(moved>placements.length*.8);
});

test('instances tilt into a planar slope and their bases contact sampled terrain',()=>{
  const placements=plan({minX:0,maxX:8,minZ:0,maxZ:8});
  const field=createBoulderField({placements,seed:42,prototypes:4,scaleRange:[.6,1.2],sampleHeight:terrain});
  const normal=new THREE.Vector3(-.3,1,-.12).normalize();
  const matrix=new THREE.Matrix4(),up=new THREE.Vector3(),base=new THREE.Vector3();
  for(const mesh of field.children) for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,matrix);
    up.set(0,1,0).transformDirection(matrix);
    assert.ok(up.dot(normal)>.999);
    const pos=mesh.geometry.attributes.position;
    let contacts=0;
    for(let j=0;j<pos.count;j++)if(Math.abs(pos.getY(j))<1e-6){
      base.fromBufferAttribute(pos,j).applyMatrix4(matrix);
      assert.ok(Math.abs(base.y-terrain(base.x,base.z))<.002);
      contacts++;
    }
    assert.ok(contacts>10);
  }
});
