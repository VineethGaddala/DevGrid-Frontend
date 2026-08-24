self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { title: 'DevGrid', body: event.data?.text() || 'You have a new peer update.' };
  }

  const title = payload.title || 'DevGrid';
  const options = {
    body: payload.body || 'You have a new peer update.',
    icon: '/favicon.svg',
    badge: '/favicon.svg',
    tag: payload.tag || 'devgrid-peer-update',
    data: { url: payload.url || '/notifications', notificationId: payload.notificationId },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = new URL(event.notification.data?.url || '/notifications', self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      return self.clients.openWindow(targetUrl);
    }),
  );
});

