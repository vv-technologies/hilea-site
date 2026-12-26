// Site-ul vechi păstra copii ale paginilor la vizitatori. Fișierul acesta îi ia locul, le șterge și se oprește.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const nume of await caches.keys()) await caches.delete(nume);
  await self.registration.unregister();
  for (const pagina of await self.clients.matchAll({ type: 'window' })) pagina.navigate(pagina.url);
})()));
