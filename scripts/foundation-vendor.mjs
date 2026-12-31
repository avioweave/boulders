import { cp, readFile, rm, copyFile, mkdtemp } from 'node:fs/promises';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const vendor = join(root, 'docs/vendor/foundation');
const pinnedCommit = '9bd1a7fdb74279a9490aac1a3aab51c7d5684f58';
const pinnedSpec = 'github:avioweave/foundation#9bd1a7f';

export async function assertFoundationPin() {
  const pkg = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
  const lock = JSON.parse(await readFile(join(root, 'package-lock.json'), 'utf8'));
  const installed = JSON.parse(await readFile(join(root, 'node_modules/@avioweave/foundation/package.json'), 'utf8'));
  const entry = lock.packages?.['node_modules/@avioweave/foundation'];
  if (pkg.dependencies?.['@avioweave/foundation'] !== pinnedSpec ||
      lock.packages?.['']?.dependencies?.['@avioweave/foundation'] !== pinnedSpec ||
      !entry?.resolved?.endsWith(`avioweave/foundation.git#${pinnedCommit}`) ||
      installed.name !== '@avioweave/foundation' || installed.version !== entry.version) {
    throw new Error('Foundation pin changed: review the dependency and run npm ci before deliberately updating the vendor');
  }
}

/** Validate the exact checked-in ESM dependency graph used by the import map. */
export async function assertFoundationVendor(directory = vendor) {
  const html = await readFile(join(root, 'docs/index.html'), 'utf8');
  if (!html.includes('"@avioweave/foundation/scatter": "./vendor/foundation/scatter/index.js"'))
    throw new Error('Foundation import map must target the checked-in scatter entry');
  const visited = new Set();
  async function visit(path) {
    if (visited.has(path)) return;
    visited.add(path);
    const content = await readFile(path, 'utf8');
    for (const match of content.matchAll(/(?:\bfrom\s*|^\s*import\s*)['"](\.[^'"]+)['"]/gm)) {
      const target = resolve(dirname(path), match[1]);
      if (isAbsolute(match[1]) || relative(directory, target).startsWith('..') || !target.endsWith('.js'))
        throw new Error(`Foundation ESM import escapes pinned vendor: ${match[1]}`);
      await visit(target);
    }
  }
  await visit(join(directory, 'scatter/index.js'));
  return visited.size;
}

export async function updateFoundationVendor() {
  await assertFoundationPin();
  const source = join(root, 'node_modules/@avioweave/foundation/dist');
  const temporary = await mkdtemp(join(tmpdir(), 'boulders-foundation-vendor-'));
  try {
    const candidate = join(temporary, 'foundation');
    await cp(source, candidate, { recursive: true });
    const count = await assertFoundationVendor(candidate);
    // Only a complete browser graph may replace the reviewed snapshot.
    await rm(vendor, { recursive: true, force: true });
    await cp(candidate, vendor, { recursive: true });
    await copyFile(join(root, 'node_modules/@avioweave/foundation/LICENSE'), join(root, 'docs/vendor/foundation-LICENSE'));
    console.log(`Updated pinned foundation vendor; verified ${count} browser ESM modules. Review and commit the vendor diff.`);
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv[2] !== '--update') throw new Error('Use --update to deliberately refresh checked-in foundation vendor');
  await updateFoundationVendor();
}
