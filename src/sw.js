import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';

self.skipWaiting();

const appShell = new URL('index.html', self.registration.scope).href;

registerRoute(new NavigationRoute(async (options) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 1800);
  try {
    const response = await fetch(options.request, { cache: 'no-cache', signal: controller.signal });
    if (response.ok || response.status < 500) return response;
  } catch {
    // Offline or stalled network: use the installed shell.
  } finally {
    clearTimeout(timeout);
  }
  return createHandlerBoundToURL(appShell)(options);
}));

precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();
