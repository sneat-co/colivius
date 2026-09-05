import { isReservedPublicPath, serveWithAppShell } from '@sneat/astro/scripts/worker.mjs';

export function isReservedMarketingPath(pathname) {
  return isReservedPublicPath(pathname, { locales: [], extraPaths: ['/_astro'] });
}

export default {
  async fetch(request, env) {
    return serveWithAppShell(request, env, { isReserved: isReservedMarketingPath });
  },
};
