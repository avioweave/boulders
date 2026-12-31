import { copyFile, mkdir } from 'node:fs/promises';
const docs = new URL('../docs/', import.meta.url);
await mkdir(new URL('vendor/',docs), { recursive: true });
await Promise.all([
  ['src/index.js','boulders.js'], ['src/mesh.js','mesh.js'], ['icon.svg','icon.svg'],
  ['node_modules/three/build/three.core.js','vendor/three.core.js'],
  ['node_modules/three/build/three.module.js','vendor/three.module.js'],
  ['node_modules/three/LICENSE','vendor/three-LICENSE'],
].map(([from,to]) => copyFile(new URL('../'+from,import.meta.url),new URL(to,docs))));
