const CACHE_NAME = 'chronoflow-cache-v1';
const urlsToCache = [
    '/',
    '/index.html',
    '/style.css',
    '/app.js',
    '/manifest.json',
    // Adicionar caminho para ícones quando existirem
];

// Instalação: armazena os assets estáticos no cache
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                return cache.addAll(urlsToCache);
            })
    );
});

// Busca: serve o conteúdo a partir do cache (Cache-first strategy)
self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                // Se houver no cache, retorna a resposta
                if (response) {
                    return response;
                }
                // Caso contrário, faz a requisição de rede
                return fetch(event.request);
            }
        )
    );
});