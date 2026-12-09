import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';

self.skipWaiting();

const appShell = new URL('index.html', self.registration.scope).href;

registerRoute(new NavigationRoute(async (options) => {
  try {
    const response = await fetch(options.request, { cache: 'no-cache' });
    if (response.ok || response.status < 500) return response;
  } catch {
    // When offline, use the app shell installed with this worker.
  }
  return createHandlerBoundToURL(appShell)(options);
}));

precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();
