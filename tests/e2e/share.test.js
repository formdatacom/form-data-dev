import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { FORMATS } from '@form-data-dev/catalog';
import { renderShare } from '../../scripts/lib/share.js';
import { browser, DIST, server } from './setup.js';

for (const slug of readdirSync(join(DIST, 'share')))
  test(`share images for ${slug} are complete and legible`, async () => {
    for (const [format, { width, height }] of Object.entries(FORMATS)) {
      const { png, problems } = await renderShare(browser, server.url, slug, format);
      assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [width, height]);
      assert.deepEqual(problems, [], format);
    }
  });
