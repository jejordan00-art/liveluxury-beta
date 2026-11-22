/**
 * @file sw.js
 * @description SERVICE WORKER SEGURO — CREATOR MOBILE APP & PWA 27.0 (Fase 46)
 * Gestión de ciclo de vida PWA, caché seguro para estructura visual (App Shell),
 * regla Network-Only estricta para API, finanzas y transmisiones (Zero Data Leak),
 * y recepción de Web Push notifications discretas.
 */

const CACHE_NAME = 'liveluxury-shell-v27.0';
const STATIC_ASSETS = [
  './manifest.json'
];

// 1. INSTALACIÓN
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// 2. ACTIVACIÓN Y PURGA DE CACHÉS OBSOLETAS
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

// 3. FETCH SEGURO CON POLÍTICA ZERO DATA LEAK
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // REGLA CRÍTICA DE PRIVACIDAD: Las peticiones a API, flujos de streaming o autenticación NUNCA se cachean
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.includes('/stream') ||
    url.pathname.includes('/auth') ||
    url.pathname.includes('/payout') ||
    url.pathname.includes('/ledger')
  ) {
    event.respondWith(fetch(event.request));
    return;
  }

  // Network-First para documentos HTML principales
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => caches.match(event.request))
    );
    return;
  }

  // Cache-First con fallback a red para recursos estáticos versionados
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).then((networkResponse) => {
        if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
          return networkResponse;
        }
        // Cachear solo recursos estáticos seguros
        if (event.request.url.match(/\.(css|js|woff2|svg|png|jpg)$/)) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      });
    })
  );
});

// 4. WEB PUSH NOTIFICATIONS DISCRETAS
self.addEventListener('push', (event) => {
  let data = { title: 'LiveLuxury Notificación', body: 'Tienes una nueva actualización en tu cuenta.' };
  try {
    if (event.data) {
      data = event.data.json();
    }
  } catch (e) {
    if (event.data) data.body = event.data.text();
  }

  const options = {
    body: data.body,
    icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="%238B5CF6"/><text x="50" y="65" font-size="50" font-family="sans-serif" text-anchor="middle" fill="white">LL</text></svg>',
    badge: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="%238B5CF6"/></svg>',
    vibrate: [100, 50, 100],
    data: {
      url: data.url || './platform_showcase.html'
    }
  };

  event.waitUntil(self.registration.showNotification(data.title, options));
});

// 5. CLIC EN NOTIFICACIÓN
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data ? event.notification.data.url : './platform_showcase.html';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (let client of windowClients) {
        if (client.url.includes('platform_showcase.html') && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
