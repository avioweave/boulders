import { copyFile, cp, mkdir } from 'node:fs/promises';
const docs = new URL('../docs/', import.meta.url);
await mkdir(new URL('vendor/', docs), { recursive: true });
await Promise.all([
  ['src/index.js', 'boulders.js'], ['src/mesh.js', 'mesh.js'], ['icon.svg', 'icon.svg'],
  ['node_modules/three/build/three.core.js', 'vendor/three.core.js'],
  ['node_modules/three/build/three.module.js', 'vendor/three.module.js'],
  ['node_modules/three/LICENSE', 'vendor/three-LICENSE'],
  ['node_modules/@avioweave/foundation/LICENSE', 'vendor/foundation-LICENSE'],
].map(([from, to]) => copyFile(new URL('../' + from, import.meta.url), new URL(to, docs))));
// Browser demo has no bundler and cannot resolve the bare '@avioweave/foundation/scatter'
// specifier, so vendor the built ESM dist (and its relative chunk imports) verbatim and
// resolve it through index.html's importmap instead.
await cp(
  new URL('../node_modules/@avioweave/foundation/dist/', import.meta.url),
  new URL('vendor/foundation/', docs),
  { recursive: true }
);
