const CACHE_NAME = 'titan-app-v2';
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/activation.html',
    '/dashboard.html',
    '/styles/activation.css',
    '/styles/diseño.css',
    '/styles/titan-animations.css',
    '/styles/perfil-styles.css',
    '/scripts/license.js',
    '/scripts/storage.js',
    '/scripts/ui.js',
    '/scripts/notifications.js',
    '/scripts/titan-interactive.js',
    '/scripts/progress-system.js',
    '/assets/icon-192.png',
    '/assets/icon-512.png',
    '/assets/favicon.ico',
    'https://cdnjs.cloudflare.com/ajax/libs/crypto-js/4.1.1/crypto-js.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'
];

// Instalación del SW
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(STATIC_ASSETS))
            .then(() => self.skipWaiting())
    );
});

// Activación y limpieza de caches antiguos
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then(keys => 
            Promise.all(
                keys.map(key => {
                    if (key !== CACHE_NAME) {
                        return caches.delete(key);
                    }
                })
            )
        ).then(() => self.clients.claim())
    );
});

// Estrategia de cache: Network first, falling back to cache
self.addEventListener('fetch', (event) => {
    event.respondWith(
        fetch(event.request)
            .then(response => {
                const responseClone = response.clone();
                caches.open(CACHE_NAME)
                    .then(cache => {
                        if (event.request.method === 'GET') {
                            cache.put(event.request, responseClone);
                        }
                    });
                return response;
            })
            .catch(() => caches.match(event.request))
    );
});