import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { createSitemapConfig } from '@sneat/astro/scripts/sitemap.mjs';

const SITE_URL = process.env.PUBLIC_SITE_URL || 'https://colivius.com';

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  outDir: './dist',
  integrations: [
    sitemap(createSitemapConfig({ site: SITE_URL, locales: ['en'], defaultLocale: 'en' })),
  ],
});
