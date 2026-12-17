import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import * as t from '../src/texts.js';
import { Store } from '../src/store.js';

test('yo\'riqnoma Telegram chegarasiga sig\'adi (4096)', () => {
  for (const g of [t.guide('OchiqAlifbo.zip'), t.guide('OchiqAlifbo.exe')]) {
    assert.ok(g.length < 4096, `uzunligi ${g.length}`);
    assert.match(g, /Ctrl\+Shift\+Y/);
    assert.match(g, /Backspace/);
  }
  assert.match(t.guide('OchiqAlifbo.zip'), /Extract All/);
  assert.doesNotMatch(t.guide('OchiqAlifbo.exe'), /Extract All/);
});

test('fayl izohi 1024 belgidan oshmaydi va HTML xavfsiz', () => {
  const c = t.fileCaption({ fileSize: 63 * 1024 * 1024, note: 'Versiya <0.2> & yangi' });
  assert.ok(c.length < 1024);
  assert.match(c, /&lt;0\.2&gt; &amp;/);
  assert.match(c, /63\.0 MB/);
});

test('ombor saqlaydi va qayta o\'qiydi', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'alifbo-bot-'));
  try {
    const s = await new Store(dir).load();
    await s.setApp({ fileId: 'ABC', fileName: 'OchiqAlifbo.zip', fileSize: 10, note: 'v0.1' });
    await s.touchUser({ id: 1 });
    await s.touchUser({ id: 1 });
    await s.countDownload();
    const s2 = await new Store(dir).load();
    assert.equal(s2.app.fileId, 'ABC');
    assert.deepEqual({ ...s2.stats(), app: undefined }, { users: 1, downloads: 1, app: undefined });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
