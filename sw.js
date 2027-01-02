/**
 * @file sw.js
 * @description SERVICE WORKER SEGURO — LIVELUXURY MOBILE & PWA 28.0
 * Caché estrictamente para recursos estáticos públicos (App Shell).
 * Política Network-Only estricta para API, auth, finanzas, privacidad y descargas APK (Zero Data Leak).
 */

const CACHE_NAME = 'liveluxury-shell-v28.0';
const STATIC_ASSETS = [
  './manifest.json',
  '/assets/icons/favicon.svg',
  '/assets/icons/icon-192x192.png',
  '/assets/icons/icon-512x512.png',
];

const NEVER_CACHE_PATTERNS = [
  '/api/',
  '/stream',
  '/auth',
  '/payout',
  '/ledger',
  '/wallet',
  '/payments',
  '/admin',
  '/governance',
  '/privacy',
  '/moderation',
  '/media-vault',
  '/downloads/',
];

// 1. INSTALACIÓN
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    }).then(() => self.skipWaiting()),
  );
});

// 2. ACTIVACIÓN Y PURGA DE CACHÉS OBSOLETAS
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)),
      );
    }).then(() => self.clients.claim()),
  );
});

// 3. FETCH SEGURO CON POLÍTICA ZERO DATA LEAK
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') {
    return;
  }
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  // REGLA CRÍTICA: API, auth, finanzas, admin, moderación, streaming y APK NUNCA se cachean
  if (NEVER_CACHE_PATTERNS.some((pattern) => url.pathname.includes(pattern))) {
    event.respondWith(fetch(event.request));
    return;
  }

  // Network-First para navegación HTML
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => caches.match(event.request)),
    );
    return;
  }

  // Cache-First solo para recursos estáticos seguros
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).then((networkResponse) => {
        if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
          return networkResponse;
        }
        if (url.pathname.match(/\.(css|js|woff2|svg|png|jpg|webp|ico)$/)) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      });
    }),
  );
});

// 4. WEB PUSH NOTIFICATIONS DISCRETAS
self.addEventListener('push', (event) => {
  let data = { title: 'LiveLuxury', body: 'Tienes una nueva actualización en tu cuenta.' };
  try {
    if (event.data) {
      data = event.data.json();
    }
  } catch (e) {
    if (event.data) data.body = event.data.text();
  }

  const options = {
    body: data.body,
    icon: '/assets/icons/icon-192x192.png',
    badge: '/assets/icons/favicon-48x48.png',
    vibrate: [100, 50, 100],
    data: {
      url: data.url || './platform_showcase.html',
    },
  };

  event.waitUntil(self.registration.showNotification(data.title, options));
});

// 5. CLIC EN NOTIFICACIÓN
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data ? event.notification.data.url : './platform_showcase.html';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.includes('platform_showcase.html') && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
      return undefined;
    }),
  );
});
