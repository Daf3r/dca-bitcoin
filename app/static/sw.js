// Service worker del Libro DCA: SOLO recibe avisos push. No intercepta peticiones ni guarda nada en caché
// (no hay evento `fetch` a propósito: así nunca puede servir JS viejo).
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = {}; }
  e.waitUntil(notificar(d));
});

async function notificar(d) {
  // El navegador exige una notificación visible por cada push. Con visitas,
  // hasta un recordatorio se reduce al nombre de la app, sin acciones ni detalle.
  const ventanas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  const invitado = ventanas.some((v) => new URL(v.url).pathname === '/visita');
  const ambiente = ventanas.some((v) => new URL(v.url).pathname === '/ambiente');
  if (invitado || ambiente || ventanas.some((v) => new URL(v.url).hash === '#discreto')) {
    await self.registration.showNotification('Libro DCA', {
      tag: 'visitas', icon: '/icon-192.png', silent: true, data: { url: invitado ? '/visita' : ambiente ? '/ambiente' : '/#discreto' },
    });
    return;
  }
  const titulo = typeof d.titulo === 'string' && d.titulo ? d.titulo : 'Libro DCA';
  // El recordatorio de compra enciende el punto del icono (idea 41); la app lo quita al abrirse si ya compraste.
  const insignia = d.etiqueta === 'recordatorio' && typeof self.navigator?.setAppBadge === 'function'
    ? self.navigator.setAppBadge(1).catch(() => {}) : null;
  await Promise.all([insignia, self.registration.showNotification(titulo, {
    body: typeof d.cuerpo === 'string' ? d.cuerpo : '',
    tag: typeof d.etiqueta === 'string' ? d.etiqueta : undefined, // la misma etiqueta reemplaza el aviso anterior
    icon: '/icon-192.png',
    badge: '/icon-insignia.png',
    data: { url: '/' },
    // El recordatorio trae «Anotar compra» (Android y computadora; iPhone no muestra botones en las notificaciones).
    actions: Array.isArray(d.acciones) && d.acciones.includes('anotar') ? [{ action: 'anotar', title: 'Anotar compra' }] : [],
  })]);
}

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const anotar = e.action === 'anotar';
  e.waitUntil((async () => {
    const abiertas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const invitado = abiertas.find((c) => new URL(c.url).pathname === '/visita');
    if (invitado) return invitado.focus();
    if (e.notification.data?.url === '/visita') return self.clients.openWindow('/visita');
    const visitas = abiertas.find((c) => new URL(c.url).pathname === '/ambiente');
    if (visitas) return visitas.focus();
    if (e.notification.data?.url === '/ambiente') return self.clients.openWindow('/ambiente');
    const cubierto = abiertas.find((c) => new URL(c.url).hash === '#discreto');
    if (cubierto) return cubierto.focus();
    if (e.notification.data?.url === '/#discreto') return self.clients.openWindow('/#discreto');
    for (const c of abiertas) {
      if (!('focus' in c)) continue;
      const w = await c.focus();
      if (anotar) (w ?? c).postMessage({ tipo: 'anotar' }); // la app ya está abierta: le pedimos la hoja
      return w;
    }
    return self.clients.openWindow(anotar ? '/#anotar' : '/');
  })());
});
