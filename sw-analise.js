// Service worker do aplicativo "Análise de uma experiência de movimento".
// Guarda só os arquivos do aplicativo, para ele abrir sem internet; o resto do SimFis passa direto pela rede.
const VERSAO = 'am-v1';
const ARQUIVOS = ['./analise_movimento.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('am-') && k !== VERSAO).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if(req.method !== 'GET' || url.origin !== location.origin) return;
  let nome = url.pathname.split('/').pop();
  if(nome === 'analise_movimento') nome = 'analise_movimento.html';        // endereço sem a extensão
  if(!ARQUIVOS.some(a => a.endsWith('/' + nome))) return;                   // não é do aplicativo: rede normal
  const chave = new Request(new URL('./' + nome, self.registration.scope).href);
  // entrega o que está guardado na hora e atualiza em segundo plano (vale na próxima abertura)
  e.respondWith(caches.match(chave).then(guardado => {
    const rede = fetch(chave).then(r => {
      if(r && r.ok){ const copia = r.clone(); caches.open(VERSAO).then(c => c.put(chave, copia)); }
      return r;
    }).catch(() => guardado);
    return guardado || rede;
  }));
});
