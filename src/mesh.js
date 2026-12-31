import * as THREE from 'three';

const FAMILIES = Object.freeze({
  block: { width: 1, depth: .85, height: 1, shoulder: 1 },
  slab: { width: 1.28, depth: 1, height: .48, shoulder: .92 },
  spire: { width: .62, depth: .66, height: 1.48, shoulder: .86 },
});
const TAU = Math.PI * 2;
function random(seed) {
  let s = (Number(seed) >>> 0) || 0x9e3779b9;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
}

/** Closed, eroded rock in local +Y, with a flat terrain-contacting underside. */
export function createBoulderGeometry({ seed = 1, family = 'block' } = {}) {
  if (!Object.hasOwn(FAMILIES, family) || !Number.isFinite(seed)) throw new RangeError('invalid boulder family or seed');
  const spec = FAMILIES[family], rand = random(seed), sectors = 48, rings = 25;
  const phase = rand() * TAU, phase2 = rand() * TAU, phase3 = rand() * TAU;
  const positions = [], uvs = [], indices = [];
  const profile = [ .66, .79, .91, .99, 1, .98, .93 * spec.shoulder,
    .84 * spec.shoulder, .72, .57, .39, .19, 0 ];
  function add(x,y,z) {
    positions.push(x,y,z);
    uvs.push(x * .65 + .5, y * 1.7 + .1);
    return positions.length / 3 - 1;
  }
  for (let j = 0; j < rings; j++) {
    const t = j / rings, scaled = t * (profile.length - 1);
    const k = Math.floor(scaled), blend = scaled - k;
    const r0 = profile[k] * (1-blend) + profile[k+1] * blend;
    for (let i = 0; i < sectors; i++) {
      const theta = TAU * i / sectors;
      // Broad irregular strata, offset lobes, and smaller rounded erosion: no vertex white noise.
      const lobes = .11 * Math.sin(3*theta + phase + .7*t)
        + .065 * Math.sin(5*theta - .8*t + phase2)
        + .027 * Math.sin(9*theta + 4*t + phase3)
        + .045 * Math.sin(2*theta + 8*t + phase2);
      const radius = r0 * (1 + lobes);
      const shiftX = .10 * Math.sin(phase2 + 2.7*t) * Math.sin(Math.PI*t);
      const shiftZ = .085 * Math.cos(phase + 3.1*t) * Math.sin(Math.PI*t);
      const y = spec.height * (t + (j === 0 ? 0 : .018 * Math.sin(4*theta + phase + 5*t) * Math.sin(Math.PI*t)));
      add(spec.width * radius * Math.cos(theta) + shiftX, y,
        spec.depth * radius * Math.sin(theta) + shiftZ);
    }
  }
  const crown = add(0, spec.height, 0);
  for (let j = 0; j < rings - 1; j++) for (let i = 0; i < sectors; i++) {
    const next = (i+1)%sectors, a=j*sectors+i, b=j*sectors+next;
    const c=(j+1)*sectors+i, d=(j+1)*sectors+next;
    indices.push(a,c,b,b,c,d);
  }
  for (let i = 0; i < sectors; i++) indices.push((rings-1)*sectors+i,crown,(rings-1)*sectors+(i+1)%sectors);
  // Separate underside rim keeps its normals downward while the side seam remains welded.
  const bottom = add(0,0,0), rim=[];
  for (let i=0;i<sectors;i++) rim.push(add(...positions.slice(i*3,i*3+3)));
  for (let i=0;i<sectors;i++) indices.push(bottom,rim[i],rim[(i+1)%sectors]);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox(); geometry.computeBoundingSphere();
  return geometry;
}

export const ROCK_TYPES = Object.freeze(['granite','basalt','sandstone','limestone']);

/** Mineral-grain albedo and fine relief over the continuous eroded surface. */
export function createBoulderMaterial({rockType='granite'} = {}) {
  if(!ROCK_TYPES.includes(rockType)) throw new RangeError('invalid rock type');
  const size=128, data=new Uint8Array(size*size*4), relief=new Uint8Array(size*size*4), rand=random(0x673425);
  for (let y=0; y<size; y++) for(let x=0; x<size; x++) {
    const i=y*size+x, grain=rand(), fine=rand(), band=Math.sin(y*TAU/8)*.5+.5;
    let rgb;
    switch(rockType){
      case 'basalt': { const pore=grain>.97 ? -25 : 0; rgb=[82+fine*17+pore,88+fine*15+pore,89+fine*13+pore]; break; }
      case 'sandstone': { const v=band*24+fine*18; rgb=[225+v,164+v*.65,100+v*.43]; break; }
      case 'limestone': { const v=band*16+fine*13; rgb=[214+v,207+v,181+v]; break; }
      default: {
        const mottling = 17*Math.sin(x*.095 + 1.6*Math.sin(y*.075))
          + 12*Math.sin(y*.11 - x*.045) + 7*Math.sin((x+y)*.19);
        const fleck=grain>.90 ? 25 : grain<.075 ? -25 : 0;
        rgb=[151+mottling+fine*14+fleck,153+mottling+fine*13+fleck,149+mottling*.85+fine*13+fleck];
      }
    }
    data.set([...rgb.map(v=>Math.max(0,Math.min(255,Math.round(v)))),255],i*4);
    const height = Math.round(85 + fine*65 + (rockType==='sandstone' || rockType==='limestone' ? band*45 : grain*35));
    relief.set([height,height,height,255],i*4);
  }
  const map=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);
  const bumpMap=new THREE.DataTexture(relief,size,size,THREE.RGBAFormat);
  bumpMap.wrapS=bumpMap.wrapT=THREE.RepeatWrapping;
  bumpMap.magFilter=THREE.LinearFilter;
  bumpMap.minFilter=THREE.LinearMipmapLinearFilter;
  bumpMap.generateMipmaps=true;
  bumpMap.needsUpdate=true;
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.magFilter=THREE.LinearFilter;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  return new THREE.MeshStandardMaterial({map, bumpMap, bumpScale: rockType==='sandstone' ? .027 : .019, roughness:.96, metalness:0});
}

/** Make a reusable scene mesh. placement accepts an unchanged planBoulders() record. */
export function createBoulder({seed=1, family='block', placement, scale=1, rockType='granite', material} = {}) {
  if (!Number.isFinite(scale) || scale<=0) throw new RangeError('invalid boulder scale');
  const mesh=new THREE.Mesh(createBoulderGeometry({seed,family}),material ?? createBoulderMaterial({rockType}));
  mesh.name=`boulder:${family}`;
  mesh.castShadow=true; mesh.receiveShadow=true;
  mesh.scale.setScalar(scale);
  if (placement) mesh.position.set(placement.x,placement.y,placement.z);
  return mesh;
}

function coordinateHash(x,z,seed,salt=0){
  let h=Math.imul(Math.round(x*100),0x27d4eb2d)^Math.imul(Math.round(z*100),0x165667b1)^(seed>>>0)^salt;
  h=Math.imul(h^(h>>>16),0x85ebca6b);
  h=Math.imul(h^(h>>>13),0xc2b2ae35);
  return (h^(h>>>16))>>>0;
}

/**
 * Batch world-anchored planner records into at most `prototypes` InstancedMeshes.
 * The same (x,z,seed) yields the same prototype, yaw and anisotropic scale
 * regardless of input order or tile split. sampleHeight supplies a central-
 * difference terrain normal; otherwise instances stand upright. Optional
 * positionJitter (world units; default .25 with a sampler) resamples height
 * at a stable offset from each grid center. Local bottom faces are flat at
 * y=0 and rotate onto the tangent plane at each placement.
 * Dispose returned geometry, material, material.map and material.bumpMap when removing the field.
 */
export function createBoulderField({placements,seed=1,prototypes=6,rockType='granite',scaleRange=[.5,1.2],sampleHeight,sampleNormal,positionJitter=sampleHeight ? .25 : 0}={}){
  if(!Array.isArray(placements)||!Number.isFinite(seed)||!Number.isInteger(prototypes)||prototypes<1||prototypes>24||
    !Array.isArray(scaleRange)||scaleRange.length!==2||!scaleRange.every(Number.isFinite)||scaleRange[0]<=0||scaleRange[1]<scaleRange[0]||
    !Number.isFinite(positionJitter)||positionJitter<0||(positionJitter>0&&!sampleHeight)||
    (sampleHeight!==undefined&&typeof sampleHeight!=='function')||(sampleNormal!==undefined&&typeof sampleNormal!=='function')||
    !ROCK_TYPES.includes(rockType)||placements.some(p=>![p?.x,p?.y,p?.z].every(Number.isFinite)))
    throw new RangeError('invalid boulder field options or placements');
  const group=new THREE.Group();group.name='boulder-field';
  if(!placements.length)return group;
  const buckets=Array.from({length:prototypes},()=>[]);
  for(const p of placements){
    const h=coordinateHash(p.x,p.z,seed);
    buckets[h%prototypes].push({placement:p,hash:h});
  }
  const material=createBoulderMaterial({rockType});
  const up=new THREE.Vector3(0,1,0),normal=new THREE.Vector3(),position=new THREE.Vector3(),scale=new THREE.Vector3();
  const align=new THREE.Quaternion(),yaw=new THREE.Quaternion(),rotation=new THREE.Quaternion(),matrix=new THREE.Matrix4();
  for(let k=0;k<prototypes;k++){
    const bucket=buckets[k];if(!bucket.length)continue;
    const family=Object.keys(FAMILIES)[k%3];
    const geometry=createBoulderGeometry({seed:coordinateHash(k,seed,seed,0x59ab34),family});
    const mesh=new THREE.InstancedMesh(geometry,material,bucket.length);
    mesh.name=`field:${family}:${k}`;mesh.userData.prototypeIndex=k;
    mesh.userData.placements=bucket.map(b=>b.placement);
    mesh.castShadow=true;mesh.receiveShadow=true;
    for(let i=0;i<bucket.length;i++){
      const {placement:p,hash:h}=bucket[i];
      const px=p.x+positionJitter*(2*coordinateHash(p.x,p.z,seed,0x137a19)/4294967296-1);
      const pz=p.z+positionJitter*(2*coordinateHash(p.x,p.z,seed,0x982dd4)/4294967296-1);
      const py=positionJitter ? sampleHeight(px,pz) : p.y;
      if(!Number.isFinite(py))throw new RangeError('invalid terrain height');
      if(sampleNormal){normal.copy(sampleNormal(px,pz));}
      else if(sampleHeight){
        const step=.15;
        normal.set((sampleHeight(px-step,pz)-sampleHeight(px+step,pz))/(2*step),1,
          (sampleHeight(px,pz-step)-sampleHeight(px,pz+step))/(2*step));
      } else normal.copy(up);
      if(![normal.x,normal.y,normal.z].every(Number.isFinite)||normal.lengthSq()<1e-10||normal.y<=0)
        throw new RangeError('invalid terrain normal');
      normal.normalize();align.setFromUnitVectors(up,normal);
      yaw.setFromAxisAngle(up,(coordinateHash(p.x,p.z,seed,0x749e9a)/4294967296)*TAU);
      rotation.copy(align).multiply(yaw);
      const base=scaleRange[0]+(scaleRange[1]-scaleRange[0])*(coordinateHash(p.x,p.z,seed,0x8a2657)/4294967296);
      scale.set(base*(.8+.4*((h&1023)/1023)),base*(.76+.38*(((h>>>10)&1023)/1023)),base*(.8+.4*(((h>>>20)&1023)/1023)));
      position.set(px,py,pz);matrix.compose(position,rotation,scale);
      mesh.setMatrixAt(i,matrix);
    }
    mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingBox();mesh.computeBoundingSphere();
    group.add(mesh);
  }
  group.userData.dispose=()=>{for(const mesh of group.children)mesh.geometry.dispose();material.map.dispose();material.bumpMap.dispose();material.dispose();};
  return group;
}
