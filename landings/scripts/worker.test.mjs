import test from 'node:test';
import assert from 'node:assert/strict';
import { isReservedMarketingPath } from '../worker.js';

test('keeps marketing and static paths outside the app shell', () => {
  for (const path of ['/', '/robots.txt', '/favicon.svg', '/sitemap-index.xml', '/_astro/site.css']) {
    assert.equal(isReservedMarketingPath(path), true, path);
  }
});

test('sends Colivius application routes to the root-mounted shell', () => {
  for (const path of ['/home', '/new-household', '/join?invite=abc', '/space/home-1/bills']) {
    assert.equal(isReservedMarketingPath(path.split('?')[0]), false, path);
  }
});
