import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {dragOrbitYaw, configurePreviewShadow, createContactPatch} from '../src/preview.js';

test('rightward drag carries a visible surface landmark right in both modes',()=>{
  for(const mode of ['single','field']) {
    const camera=new THREE.PerspectiveCamera(38,1,.1,100);
    const target=new THREE.Vector3(0,0,0), landmark=new THREE.Vector3(1,0,0);
    const screenX=yaw=>{camera.position.set(6*Math.sin(yaw),2,6*Math.cos(yaw));camera.lookAt(target);camera.updateMatrixWorld();return landmark.clone().project(camera).x;};
    const before=screenX(.7),after=screenX(dragOrbitYaw(.7,120,mode));
    assert.ok(after>before,`${mode}: landmark moved opposite drag`);
  }
});

test('shadow frustum covers every terrain corner and raised cast surface in field mode',()=>{
  const sun=new THREE.DirectionalLight();
  configurePreviewShadow(sun,'field');
  sun.updateMatrixWorld();sun.target.updateMatrixWorld();sun.shadow.updateMatrices(sun);
  for(const x of [-8,8]) for(const z of [-8,8]) for(const y of [-3,4]) {
    const p=new THREE.Vector3(x,y,z).applyMatrix4(sun.shadow.camera.matrixWorldInverse).applyMatrix4(sun.shadow.camera.projectionMatrix);
    assert.ok(Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))<=1,`outside shadow frustum: ${x},${y},${z}: ${p.toArray()}`);
  }
  configurePreviewShadow(sun,'single');
  assert.ok(sun.shadow.camera.right-sun.shadow.camera.left<16,'close mode uses a tighter shadow map');
});

test('contact AO follows the actual base transforms and does not cast a second shadow',()=>{
  const source=new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial(),2);
  source.setMatrixAt(0,new THREE.Matrix4().makeTranslation(3,.8,-2));
  source.setMatrixAt(1,new THREE.Matrix4().makeTranslation(-2,1,5));
  const ao=createContactPatch(source);
  assert.equal(ao.count,2);
  for(let i=0;i<2;i++) {
    const a=new THREE.Matrix4(),b=new THREE.Matrix4();source.getMatrixAt(i,a);ao.getMatrixAt(i,b);
    assert.deepEqual(new THREE.Vector3().setFromMatrixPosition(b).toArray(),new THREE.Vector3().setFromMatrixPosition(a).toArray());
  }
  assert.equal(ao.castShadow,false);
  assert.ok(ao.material.alphaMap?.isDataTexture && ao.material.transparent);
});
