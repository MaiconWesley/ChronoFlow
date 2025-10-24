if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js')
            .then(reg => {
                console.log('Service Worker Registrado!');
            })
            .catch(err => {
                console.error('Falha no Registro do Service Worker:', err);
            });
    });
}