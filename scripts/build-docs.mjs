import { copyFile, mkdir } from 'node:fs/promises';
const docs = new URL('../docs/', import.meta.url);
await mkdir(docs, { recursive: true });
await Promise.all([
  copyFile(new URL('../src/index.js', import.meta.url), new URL('boulders.js', docs)),
  copyFile(new URL('../icon.svg', import.meta.url), new URL('icon.svg', docs)),
]);
