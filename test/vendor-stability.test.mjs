import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cp, copyFile, mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const root = new URL('../', import.meta.url);

test('normal docs builds preserve pinned browser vendor despite rebuilt dependency chunks', async () => {
  const fixture = await mkdtemp(join(tmpdir(), 'boulders-vendor-'));
  try {
    for (const dir of ['docs', 'src', 'scripts']) await cp(new URL(dir, root), join(fixture, dir), { recursive: true });
    for (const file of ['package.json', 'package-lock.json', 'icon.svg'])
      await copyFile(new URL(file, root), join(fixture, file));
    const modules = join(fixture, 'node_modules');
    await mkdir(join(modules, 'three', 'build'), { recursive: true });
    await mkdir(join(modules, '@avioweave', 'foundation'), { recursive: true });
    for (const file of ['three.core.js', 'three.module.js'])
      await copyFile(new URL(`node_modules/three/build/${file}`, root), join(modules, 'three', 'build', file));
    await copyFile(new URL('node_modules/three/LICENSE', root), join(modules, 'three', 'LICENSE'));
    await copyFile(new URL('node_modules/@avioweave/foundation/LICENSE', root), join(modules, '@avioweave', 'foundation', 'LICENSE'));
    await copyFile(new URL('node_modules/@avioweave/foundation/package.json', root), join(modules, '@avioweave', 'foundation', 'package.json'));
    await cp(new URL('node_modules/@avioweave/foundation/dist', root), join(modules, '@avioweave', 'foundation', 'dist'), { recursive: true });
    const vendor = join(fixture, 'docs', 'vendor', 'foundation', 'index.js');
    const original = await readFile(vendor);
    const dist = join(modules, '@avioweave', 'foundation', 'dist', 'index.js');
    const contents = await readFile(dist, 'utf8');
    // Stand in for a second Git-dependency prepare with a different chunk identifier.
    const changed = contents.replace(/(from "\.\/chunk-)[^"]+(\.js")/, '$1MUTATED00$2');
    assert.notEqual(changed, contents, 'the fixture must exercise a changed installed dist');
    await writeFile(dist, changed);
    for (let run = 0; run < 2; run++) {
      execFileSync(process.execPath, ['scripts/build-docs.mjs'], { cwd: fixture });
      assert.deepEqual(await readFile(vendor), original, `normal build ${run+1} must not update reviewed vendor`);
    }
    const scatter = join(modules, '@avioweave', 'foundation', 'dist', 'scatter', 'index.js');
    await writeFile(scatter, (await readFile(scatter, 'utf8')).replace('chunk-CKH35RCX.js', 'chunk-MISSING00.js'));
    assert.throws(() => execFileSync(process.execPath, ['scripts/foundation-vendor.mjs', '--update'], { cwd: fixture, stdio: 'pipe' }),
      'explicit update rejects an incomplete newly built ESM graph');
    assert.deepEqual(await readFile(vendor), original, 'failed vendor update leaves reviewed graph intact');
    const lock = join(fixture, 'package-lock.json');
    const locked = await readFile(lock, 'utf8');
    await writeFile(lock, locked.replace('9bd1a7fdb74279a9490aac1a3aab51c7d5684f58', '0000000000000000000000000000000000000000'));
    assert.throws(() => execFileSync(process.execPath, ['scripts/build-docs.mjs'], { cwd: fixture, stdio: 'pipe' }),
      'build rejects a changed foundation lock pin');
  } finally {
    await rm(fixture, { recursive: true, force: true });
  }
});
