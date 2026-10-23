import { access, cp, rename } from 'node:fs/promises';

const browser = '../dist/apps/colivius-app/browser';
const dist = './dist';

await access(`${browser}/index.html`).catch(() => {
  throw new Error(`Colivius app build not found at ${browser}/index.html`);
});
// The Astro landing home becomes dist/landing.html (public/_redirects serves it
// at `/`); the Angular app shell takes dist/index.html, the SPA fallback.
await rename(`${dist}/index.html`, `${dist}/landing.html`);
await cp(browser, dist, { recursive: true, force: true });
