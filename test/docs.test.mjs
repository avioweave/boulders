import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
test('Pages demo includes the exact library source and icon', async () => {
  for (const [source, published] of [['src/index.js', 'docs/boulders.js'], ['icon.svg', 'docs/icon.svg']]) {
    assert.deepEqual(await readFile(new URL(published, root)), await readFile(new URL(source, root)));
  }
  const html = await readFile(new URL('docs/index.html', root), 'utf8');
  assert.match(html, /\.\/boulders\.js/);
  assert.match(html, /\.\/icon\.svg/);
});
