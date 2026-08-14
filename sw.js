// Kill switch, replacing the 2017 offline-plugin service worker.
//
// That worker cached "/" and served it back offline-first, so anyone who
// visited this site years ago would keep getting the old React boilerplate
// instead of the page that is actually here now. A service worker can only be
// evicted by a newer worker at the same URL, so this file exists to take over
// and then delete itself.
//
// Deliberately no fetch handler: every request goes straight to the network
// while this worker is briefly in control.

self.addEventListener('install', () => {
  // Don't wait for the old worker's clients to close.
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.map((name) => caches.delete(name)));

    await self.registration.unregister();

    // Reload anything still showing the stale cached page.
    const clients = await self.clients.matchAll({ type: 'window' });
    for (const client of clients) {
      if ('navigate' in client) client.navigate(client.url);
    }
  })());
});
