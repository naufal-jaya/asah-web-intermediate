self.addEventListener("push", (event) => {
  if (!event.data) return;

  const data = event.data.json();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/service-worker.js");
    });
  }

  self.addEventListener("fetch", () => {});

  const title = data.title || "Notifikasi";
  const options = {
    body: data.options?.body || "",
    icon: "/icons/icon-192x192.png",
    badge: "/icons/icon-72x72.png",
    data: {
      storyId: data.options?.storyId,
      url: data.options?.storyId ? `/story/${data.options.storyId}` : "/",
    },
    actions: [
      {
        action: "open",
        title: "Lihat Story",
      },
    ],
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const url = event.notification.data?.url || "/";

  event.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if (client.url.includes(url) && "focus" in client) {
            return client.focus();
          }
        }
        if (clients.openWindow) {
          return clients.openWindow(url);
        }
      })
  );
});

const CACHE_NAME = "app-shell-v1";

const APP_SHELL = [
  "/",
  "/index.html",
  "/public/manifest.json",
  "/styles/styles.css",
  "/scripts/index.js",
];

self.addEventListener("install", (event) => {
  console.log("SW installed");

  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(APP_SHELL);
    })
  );
});

self.addEventListener("activate", (event) => {
  console.log("SW activated");

  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) return caches.delete(key);
        })
      )
    )
  );
});

// self.addEventListener("fetch", (event) => {
//   event.respondWith(
//     caches.match(event.request).then((cached) => {
//       return cached || fetch(event.request);
//     })
//   );

//   const { request } = event;

//   if (request.url.includes("story-api.dicoding.dev")) {
//     event.respondWith(
//       caches.open(API_CACHE).then(async (cache) => {
//         try {
//           const response = await fetch(request);
//           cache.put(request, response.clone());
//           return response;
//         } catch (err) {
//           const cached = await cache.match(request);
//           if (cached) return cached;
//           throw err;
//         }
//       })
//     );
//   }
// });

self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.url.includes("story-api.dicoding.dev")) {
    event.respondWith(
      (async () => {
        const cache = await caches.open("api-cache-v1");

        try {
          const networkResponse = await fetch(request);
          cache.put(request, networkResponse.clone());
          return networkResponse;
        } catch (err) {
          const cachedResponse = await cache.match(request);
          if (cachedResponse) return cachedResponse;

          return new Response(JSON.stringify({ listStory: [] }), {
            headers: { "Content-Type": "application/json" },
          });
        }
      })()
    );
  }
});
