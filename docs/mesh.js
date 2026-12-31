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

/** Closed, faceted rock in local +Y. Its base touches y=0; one unit is about one metre. */
export function createBoulderGeometry({ seed = 1, family = 'block' } = {}) {
  if (!Object.hasOwn(FAMILIES, family) || !Number.isFinite(seed)) throw new RangeError('invalid boulder family or seed');
  const spec = FAMILIES[family], rand = random(seed), sectors = 13;
  const heights = [0, .14, .39, .65, .86, 1];
  const radii = [.64, .92, 1, spec.shoulder * .89, .77, family === 'spire' ? .37 : .53];
  const phase = rand() * TAU, lobes = 3 + Math.floor(rand() * 3);
  const vertices = heights.map((h, ring) => Array.from({ length: sectors }, (_, i) => {
    const theta = TAU * i / sectors;
    const angular = 1 + .09 * Math.sin(theta * lobes + phase) + (rand() - .5) * .13;
    const r = radii[ring] * angular;
    const shift = ring === 0 ? 0 : Math.sin(phase + ring * 1.7) * .055;
    const y = ring === 0 ? 0 : spec.height * (h + (ring === 5 ? 0 : (rand() - .5) * .045));
    return [spec.width * r * Math.cos(theta) + shift, y, spec.depth * r * Math.sin(theta) + shift * .6];
  }));
  const positions = [], normals = [], colors = [], uvs = [];
  const tones = [0x898778, 0x777b72, 0xa09b87, 0x666c68, 0xaaa38e];
  function face(a,b,c, band) {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), vc = new THREE.Vector3(...c);
    const normal = vb.clone().sub(va).cross(vc.clone().sub(va)).normalize();
    const tint = new THREE.Color(tones[(Math.floor(rand() * tones.length) + band) % tones.length]);
    const warmth = .91 + rand() * .17;
    tint.multiplyScalar(warmth);
    for (const v of [va,vb,vc]) {
      positions.push(v.x,v.y,v.z); normals.push(normal.x,normal.y,normal.z);
      colors.push(tint.r,tint.g,tint.b);
      uvs.push(v.x * .44 + .5, v.z * .44 + v.y * .34 + .5);
    }
  }
  const origin = [0,0,0], crown = [0,spec.height * .97,0];
  for (let i=0; i<sectors; i++) {
    const next = (i+1)%sectors;
    face(origin, vertices[0][i], vertices[0][next], 0);
    for (let ring=0; ring<heights.length-1; ring++) {
      const a=vertices[ring][i], b=vertices[ring][next];
      const c=vertices[ring+1][i], d=vertices[ring+1][next];
      face(a,c,b,ring); face(b,c,d,ring);
    }
    face(crown,vertices[5][next],vertices[5][i],5);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geometry.computeBoundingBox(); geometry.computeBoundingSphere();
  return geometry;
}

/** A small procedural mineral-grain albedo, combined with per-face stone tint. */
export function createBoulderMaterial() {
  const size=64, data=new Uint8Array(size*size*4), rand=random(0x673425);
  for (let i=0; i<size*size; i++) {
    const value=Math.round(205 + rand()*48);
    data.set([value,Math.round(value*.99),Math.round(value*.96),255],i*4);
  }
  const map=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);
  map.colorSpace=THREE.SRGBColorSpace;
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.magFilter=THREE.LinearFilter;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  return new THREE.MeshStandardMaterial({map, vertexColors:true, roughness:.96, metalness:0, flatShading:true});
}

/** Make a reusable scene mesh. placement accepts an unchanged planBoulders() record. */
export function createBoulder({seed=1, family='block', placement, scale=1, material} = {}) {
  if (!Number.isFinite(scale) || scale<=0) throw new RangeError('invalid boulder scale');
  const mesh=new THREE.Mesh(createBoulderGeometry({seed,family}),material ?? createBoulderMaterial());
  mesh.name=`boulder:${family}`;
  mesh.castShadow=true; mesh.receiveShadow=true;
  mesh.scale.setScalar(scale);
  if (placement) mesh.position.set(placement.x,placement.y,placement.z);
  return mesh;
}
