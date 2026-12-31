import { copyFile, mkdir } from 'node:fs/promises';
import { assertFoundationPin, assertFoundationVendor } from './foundation-vendor.mjs';
// Build authored files, but never replace the reviewed foundation ESM graph with
// a Git dependency prepare build whose chunk names/order can change on npm ci.
await assertFoundationPin();
await assertFoundationVendor();
const docs = new URL('../docs/', import.meta.url);
await mkdir(new URL('vendor/', docs), { recursive: true });
await Promise.all([
  ['src/index.js', 'boulders.js'], ['src/mesh.js', 'mesh.js'], ['src/preview.js', 'preview.js'], ['icon.svg', 'icon.svg'],
  ['node_modules/three/build/three.core.js', 'vendor/three.core.js'],
  ['node_modules/three/build/three.module.js', 'vendor/three.module.js'],
  ['node_modules/three/LICENSE', 'vendor/three-LICENSE'],
].map(([from, to]) => copyFile(new URL('../' + from, import.meta.url), new URL(to, docs))));
