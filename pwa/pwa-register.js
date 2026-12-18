/** Mantém o jogo jogável sem service worker; HTTPS ou localhost habilita offline. */
if ('serviceWorker' in navigator && window.isSecureContext && /^https?:$/.test(location.protocol)) {
  const state = document.querySelector('#offline-state');
  navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready)
    .then(() => { state.textContent = 'Pronto para jogar offline neste navegador.'; })
    .catch(() => { state.textContent = 'Jogo online disponível; cache offline não preparado.'; });
}
