/**
 * Service Worker - PWA
 * Sistema de Acervo Fotográfico - SEDUC Ararendá/CE
 */

const CACHE_NAME = 'seduc-acervo-v1.0.0';
const STATIC_CACHE = 'seduc-static-v1';
const DYNAMIC_CACHE = 'seduc-dynamic-v1';

// Arquivos para cache inicial
const STATIC_FILES = [
    '/',
    '/index.html',
    '/demo.html',
    '/assets/css/styles.css',
    '/assets/js/config.js',
    '/assets/js/auth.js',
    '/assets/js/storage.js',
    '/assets/js/upload.js',
    '/assets/js/acervo.js',
    '/assets/js/eventos.js',
    '/assets/js/utils.js',
    '/assets/js/components.js',
    '/assets/js/app.js',
    '/assets/js/cache.js',
    '/assets/js/mobile.js',
    '/js/dados-iniciais.js',
    'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'
];

// URLs que devem sempre buscar da rede
const NETWORK_FIRST = [
    'https://apis.google.com',
    'https://accounts.google.com',
    'https://www.googleapis.com'
];

// Instalar Service Worker
self.addEventListener('install', (event) => {
    console.log('Service Worker: Installing...');
    
    event.waitUntil(
        caches.open(STATIC_CACHE)
            .then(cache => {
                console.log('Service Worker: Caching static files');
                return cache.addAll(STATIC_FILES);
            })
            .then(() => {
                console.log('Service Worker: Installation complete');
                return self.skipWaiting();
            })
            .catch(error => {
                console.error('Service Worker: Installation failed', error);
            })
    );
});

// Ativar Service Worker
self.addEventListener('activate', (event) => {
    console.log('Service Worker: Activating...');
    
    event.waitUntil(
        caches.keys()
            .then(cacheNames => {
                return Promise.all(
                    cacheNames.map(cache => {
                        if (cache !== STATIC_CACHE && cache !== DYNAMIC_CACHE) {
                            console.log('Service Worker: Clearing old cache', cache);
                            return caches.delete(cache);
                        }
                    })
                );
            })
            .then(() => {
                console.log('Service Worker: Activation complete');
                return self.clients.claim();
            })
    );
});

// Interceptar requisições
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Pular requisições não-GET
    if (request.method !== 'GET') {
        return;
    }

    // APIs do Google - sempre da rede
    if (NETWORK_FIRST.some(pattern => url.href.includes(pattern))) {
        event.respondWith(networkFirst(request));
        return;
    }

    // Arquivos estáticos - cache first
    if (STATIC_FILES.some(file => url.pathname === file || url.href.endsWith(file))) {
        event.respondWith(cacheFirst(request));
        return;
    }

    // Outras requisições - network first com fallback
    event.respondWith(networkFirst(request));
});

/**
 * Estratégia Cache First
 */
async function cacheFirst(request) {
    try {
        const cached = await caches.match(request);
        if (cached) {
            return cached;
        }

        const response = await fetch(request);
        
        if (response.status === 200) {
            const cache = await caches.open(STATIC_CACHE);
            cache.put(request, response.clone());
        }
        
        return response;
    } catch (error) {
        console.error('Cache First failed:', error);
        return new Response('Offline', { status: 503 });
    }
}

/**
 * Estratégia Network First
 */
async function networkFirst(request) {
    try {
        const response = await fetch(request);
        
        if (response.status === 200 && request.url.includes(self.location.origin)) {
            const cache = await caches.open(DYNAMIC_CACHE);
            cache.put(request, response.clone());
        }
        
        return response;
    } catch (error) {
        const cached = await caches.match(request);
        if (cached) {
            return cached;
        }

        // Fallback para páginas offline
        if (request.destination === 'document') {
            return caches.match('/index.html');
        }

        return new Response('Offline', { 
            status: 503,
            statusText: 'Service Unavailable'
        });
    }
}

// Push Notifications
self.addEventListener('push', (event) => {
    console.log('Push notification received');
    
    const options = {
        body: event.data ? event.data.text() : 'Nova notificação do Acervo SEDUC',
        icon: '/assets/images/icon-192.png',
        badge: '/assets/images/badge-72.png',
        vibrate: [200, 100, 200],
        tag: 'seduc-notification',
        actions: [
            {
                action: 'view',
                title: 'Ver',
                icon: '/assets/images/view-icon.png'
            },
            {
                action: 'close',
                title: 'Fechar',
                icon: '/assets/images/close-icon.png'
            }
        ]
    };

    event.waitUntil(
        self.registration.showNotification('Acervo SEDUC', options)
    );
});

// Clique em notificações
self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    if (event.action === 'view') {
        event.waitUntil(
            clients.openWindow('/')
        );
    }
});

// Sync em background
self.addEventListener('sync', (event) => {
    console.log('Background Sync:', event.tag);
    
    if (event.tag === 'upload-sync') {
        event.waitUntil(syncUploads());
    }
    
    if (event.tag === 'cache-cleanup') {
        event.waitUntil(cleanupCache());
    }
});

/**
 * Sincronizar uploads pendentes
 */
async function syncUploads() {
    try {
        const pendingUploads = await getPendingUploads();
        
        for (const upload of pendingUploads) {
            try {
                await processUpload(upload);
                await removePendingUpload(upload.id);
            } catch (error) {
                console.error('Failed to sync upload:', upload.id, error);
            }
        }
    } catch (error) {
        console.error('Sync uploads failed:', error);
    }
}

/**
 * Limpeza do cache
 */
async function cleanupCache() {
    try {
        const cache = await caches.open(DYNAMIC_CACHE);
        const requests = await cache.keys();
        
        // Remover itens antigos (7 dias)
        const oneWeekAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
        
        for (const request of requests) {
            const response = await cache.match(request);
            const headers = response.headers;
            const dateHeader = headers.get('date');
            
            if (dateHeader) {
                const responseDate = new Date(dateHeader).getTime();
                if (responseDate < oneWeekAgo) {
                    await cache.delete(request);
                }
            }
        }
        
        console.log('Cache cleanup completed');
    } catch (error) {
        console.error('Cache cleanup failed:', error);
    }
}

// Utilitários para IndexedDB
async function getPendingUploads() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('seducAcervoCache', 1);
        
        request.onsuccess = (event) => {
            const db = event.target.result;
            const transaction = db.transaction(['pending_uploads'], 'readonly');
            const store = transaction.objectStore('pending_uploads');
            const getAll = store.getAll();
            
            getAll.onsuccess = () => resolve(getAll.result || []);
            getAll.onerror = () => reject(getAll.error);
        };
        
        request.onerror = () => reject(request.error);
    });
}

async function removePendingUpload(uploadId) {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('seducAcervoCache', 1);
        
        request.onsuccess = (event) => {
            const db = event.target.result;
            const transaction = db.transaction(['pending_uploads'], 'readwrite');
            const store = transaction.objectStore('pending_uploads');
            const deleteRequest = store.delete(uploadId);
            
            deleteRequest.onsuccess = () => resolve();
            deleteRequest.onerror = () => reject(deleteRequest.error);
        };
        
        request.onerror = () => reject(request.error);
    });
}

async function processUpload(upload) {
    // Implementar lógica de upload
    const formData = new FormData();
    formData.append('file', upload.file);
    formData.append('metadata', JSON.stringify(upload.metadata));
    
    const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
    });
    
    if (!response.ok) {
        throw new Error('Upload failed');
    }
    
    return response.json();
}

// Mensagens do cliente
self.addEventListener('message', (event) => {
    const { type, payload } = event.data;
    
    switch (type) {
        case 'CACHE_URLS':
            cacheUrls(payload.urls);
            break;
            
        case 'CLEAR_CACHE':
            clearAllCaches();
            break;
            
        case 'GET_CACHE_SIZE':
            getCacheSize().then(size => {
                event.ports[0].postMessage({ size });
            });
            break;
    }
});

async function cacheUrls(urls) {
    const cache = await caches.open(DYNAMIC_CACHE);
    return cache.addAll(urls);
}

async function clearAllCaches() {
    const cacheNames = await caches.keys();
    return Promise.all(
        cacheNames.map(name => caches.delete(name))
    );
}

async function getCacheSize() {
    const cacheNames = await caches.keys();
    let totalSize = 0;
    
    for (const cacheName of cacheNames) {
        const cache = await caches.open(cacheName);
        const requests = await cache.keys();
        
        for (const request of requests) {
            const response = await cache.match(request);
            const blob = await response.blob();
            totalSize += blob.size;
        }
    }
    
    return totalSize;
}