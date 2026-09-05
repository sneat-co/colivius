import { access, cp } from 'node:fs/promises';
import { sep } from 'node:path';

const browser = '../dist/apps/colivius-app/browser';
const dist = './dist';

await access(`${browser}/index.html`).catch(() => {
  throw new Error(`Colivius app build not found at ${browser}/index.html`);
});
await cp(browser, dist, {
  recursive: true,
  force: true,
  filter: (source) => !source.endsWith(`${sep}index.html`),
});
await cp(`${browser}/index.html`, `${dist}/index.app.html`, { force: true });
