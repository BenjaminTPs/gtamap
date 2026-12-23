import { precacheAndRoute } from 'workbox-precaching';

// Requis par vite-plugin-pwa en mode injectManifest
precacheAndRoute(self.__WB_MANIFEST || []);

const BASE_PATH = '/gtamap/';
const ICON_URL = `${BASE_PATH}icon_1024.png`;

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  if (!event.data) return;

  let data = {};
  try {
    data = event.data.json();
  } catch {
    data = {
      title: 'Kiwis 🥝',
      body: event.data.text(),
      url: BASE_PATH,
    };
  }

  const title = data.title || 'Kiwis 🥝';
  const targetUrl = data.url || BASE_PATH;

  const options = {
    body: data.body || '',
    icon: ICON_URL,
    badge: ICON_URL,
    tag: data.tag || 'kiwis-event',
    renotify: true,
    data: { url: targetUrl },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const rawUrl = event.notification.data?.url || BASE_PATH;
  const targetUrl = new URL(rawUrl, self.location.origin).href;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.startsWith(self.location.origin + BASE_PATH) && 'focus' in client) {
          return client.focus().then((focusedClient) => {
            if (focusedClient && 'navigate' in focusedClient && focusedClient.url !== targetUrl) {
              return focusedClient.navigate(targetUrl);
            }
            return focusedClient;
          });
        }
      }

      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }

      return undefined;
    })
  );
});