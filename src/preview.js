import * as THREE from 'three';

/** Drag the viewed object with the pointer, rather than dragging the camera. */
export function dragOrbitYaw(yaw, deltaX) { return yaw - deltaX * .008; }

/** Orthographic bounds enclose the raised 16 m terrain and its six prototype casters. */
export function configurePreviewShadow(sun, mode) {
  if (mode !== 'field' && mode !== 'single') throw new RangeError('invalid preview mode');
  const field = mode === 'field';
  sun.position.set(field ? -9 : -3, field ? 18 : 9, field ? 8 : 4);
  sun.target.position.set(0, field ? .4 : .5, 0);
  sun.target.updateMatrixWorld();
  const span = field ? 20 : 5;
  Object.assign(sun.shadow.camera, {left:-span,right:span,top:span,bottom:-span,near:.5,far:55});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.needsUpdate=true;
}

/** Soft footprint occlusion at y=0 in each rock's own tangent plane. */
export function createContactPatch(source) {
  const size=64, data=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const r=Math.hypot((x+.5-size/2)/(size/2),(y+.5-size/2)/(size/2));
    const alpha=Math.max(0,1-r*r);
    data.set([255,Math.round(255*alpha*alpha),255,255],(y*size+x)*4);
  }
  const alphaMap=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);
  alphaMap.needsUpdate=true;
  const material=new THREE.MeshBasicMaterial({color:0x1d261c,transparent:true,opacity:.4,alphaMap,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2});
  const geometry=new THREE.PlaneGeometry(1.8,1.55);
  geometry.rotateX(-Math.PI/2);geometry.translate(0,.012,0);
  const patch=new THREE.InstancedMesh(geometry,material,source.isInstancedMesh?source.count:1);
  const matrix=new THREE.Matrix4();
  for(let i=0;i<patch.count;i++){
    if(source.isInstancedMesh)source.getMatrixAt(i,matrix);
    else {source.updateMatrix();matrix.copy(source.matrix);}
    patch.setMatrixAt(i,matrix);
  }
  patch.instanceMatrix.needsUpdate=true;
  patch.computeBoundingSphere();
  patch.userData.dispose=()=>{geometry.dispose();alphaMap.dispose();material.dispose();};
  return patch;
}
