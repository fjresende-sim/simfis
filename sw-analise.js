// O aplicativo "Análise de uma experiência de movimento" mudou para o Expfis (expfis.netlify.app).
// Este service worker substitui o antigo: apaga o que estava guardado, se desinstala
// e leva as janelas abertas do aplicativo para o novo endereço.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k.startsWith('am-')).map(k => caches.delete(k)));
    await self.registration.unregister();
    const janelas = await self.clients.matchAll({type: 'window'});
    janelas.forEach(c => { if(/analise_movimento/.test(c.url)) c.navigate('https://expfis.netlify.app/analise_movimento'); });
  })());
});
