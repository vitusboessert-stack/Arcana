import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';

// Keep the current build’s lazy chunks available until its last client exits.
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));
precacheAndRoute(self.__WB_MANIFEST, { ignoreURLParametersMatching: [/^utm_/, /^fbclid$/, /^launchVersion$/, /^v$/] });

const appShell = new URL('index.html', self.registration.scope).href;

// Serve the installed build immediately. Worker updates refresh the shell and
// its hashed scripts together without blocking launch on a network request.
// The isolated launch test must never receive React's cached index.html.
registerRoute(new NavigationRoute(createHandlerBoundToURL(appShell), {
  denylist: [/\/launch-test\//],
}));

cleanupOutdatedCaches();
