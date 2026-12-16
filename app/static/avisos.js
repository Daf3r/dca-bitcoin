// Avisos push en este dispositivo: activar, desactivar y elegir qué categorías llegan.
// El service worker (`/sw.js`) solo se registra cuando la persona activa los avisos y se quita al desactivarlos.
const $ = (id) => document.getElementById(id);

const soporta = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const esIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const instalada = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

/** La clave VAPID llega en base64url; el navegador la pide como bytes. */
const aBytes = (s) => {
  const b = atob((s + '='.repeat((4 - (s.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(b, (c) => c.charCodeAt(0));
};

const igual = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
// Se pregunta una sola vez por dispositivo (después, siempre se puede en «Tu cuenta»).
const CLAVE_PREGUNTADO = 'libro.avisos.preguntado';
const yaPreguntado = () => { try { return localStorage.getItem(CLAVE_PREGUNTADO) === '1'; } catch { return false; } };
const marcarPreguntado = () => { try { localStorage.setItem(CLAVE_PREGUNTADO, '1'); } catch { /* sin almacenamiento: se vuelve a preguntar */ } };
const TEXTO_OFERTA = {
  admin: 'Te recordamos comprar unos días antes de que venza tu semana o quincena, y te avisamos si un TXID se confirma, si falla el respaldo o si BTC tiene una gran caída. No suenan de noche. Puedes cambiarlo cuando quieras en «Tu cuenta».',
  lector: 'Te avisamos cuando se anote una compra, una venta o un gasto. No suenan de noche. Puedes cambiarlo cuando quieras en «Tu cuenta».',
};

/** El fallo del navegador al suscribirse llega en inglés y sin pistas: se cambia por algo que se pueda resolver. */
async function explicarFallo() {
  let brave = false;
  try { brave = !!(navigator.brave && await navigator.brave.isBrave()); } catch { /* no es Brave */ }
  return brave
    ? 'Brave trae desactivados los avisos. Actívalos en brave://settings/privacy, opción «Usar servicios de Google para mensajes push» (en inglés, «Use Google services for push messaging»), reinicia Brave e inténtalo otra vez.'
    : 'Tu navegador no pudo conectarse con su servicio de avisos. Revisa la conexión e inténtalo otra vez en un rato.';
}

const registroActual = () => navigator.serviceWorker.getRegistration('/');
async function suscripcionActual() {
  const r = await registroActual();
  return r ? r.pushManager.getSubscription() : null;
}

/** Con qué mensaje se explica que aquí no se pueden activar (o null si sí se puede). */
export function motivoNoDisponible() {
  if (soporta()) return Notification.permission === 'denied'
    ? 'Los avisos están bloqueados para esta página. Actívalos en los ajustes del navegador o del teléfono y vuelve aquí.'
    : null;
  return esIOS() && !instalada()
    ? 'En iPhone los avisos funcionan desde la app instalada: toca Compartir, «Añadir a pantalla de inicio», ábrela desde ahí y vuelve a esta pantalla.'
    : 'Este navegador no permite avisos.';
}

/**
 * Conecta la vista «Avisos» de «Tu cuenta». `api` es el único punto de salida de la app (`app.js`).
 * Devuelve `refrescar()`, que se llama cada vez que se abre la vista.
 */
export function montarAvisos(api) {
  let sub = null; // la suscripción de este dispositivo, si existe

  const error = (txt = '') => { $('av-error').textContent = txt; };

  function pintarCategorias(categorias) {
    const caja = $('av-lista');
    caja.replaceChildren();
    for (const c of categorias) {
      const fila = document.createElement('label');
      fila.className = 'av-fila';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.defaultChecked = c.activo;
      cb.dataset.cat = c.id;
      const txt = document.createElement('span');
      const b = document.createElement('b');
      b.textContent = c.nombre;
      const s = document.createElement('small');
      s.textContent = c.ayuda;
      txt.append(b, s);
      fila.append(cb, txt);
      caja.append(fila);
    }
    caja.hidden = !categorias.length;
  }

  // Horario de este dispositivo: desde qué hora, hasta cuál y (solo admin) a qué hora llega el recordatorio. Lo valida el servidor.
  function llenar(sel, desde, hasta) {
    sel.replaceChildren(...Array.from({ length: hasta - desde + 1 }, (_, i) => {
      const o = document.createElement('option');
      o.value = String(desde + i);
      o.textContent = `${o.value}:00`;
      if (desde + i === 24) o.setAttribute('aria-label', '24:00, medianoche');
      return o;
    }));
  }
  let horario = null;
  function pintarHorario(h, conRecordatorio) {
    horario = h;
    if (!$('av-desde').options.length) { llenar($('av-desde'), 0, 22); llenar($('av-hasta'), 1, 24); llenar($('av-rec'), 0, 23); }
    $('av-horario').hidden = !h;
    if (!h) return;
    $('av-desde').value = String(h.desde);
    $('av-hasta').value = String(h.hasta);
    $('av-rec').value = String(h.recordatorio);
    $('av-rec-l').hidden = !conRecordatorio;
  }

  // «Retirar a tu wallet» (idea 146): el monto de este dispositivo; solo se muestra con esa categoría encendida (solo la tiene el admin).
  let umbral = 0;
  const conComas = (n) => (n > 0 ? n.toLocaleString('en-US') : '');
  function mostrarImporte() {
    $('av-wallet').hidden = !$('av-lista').querySelector('input[data-cat="wallet"]:checked');
  }
  function pintarWallet(estado, activo) {
    mostrarImporte();
    if (!activo || !estado.categorias.some(c => c.id === 'wallet')) return;
    umbral = estado.umbral_wallet ?? 0;
    $('av-w-monto').value = conComas(umbral);
    $('av-w-ayuda').textContent = umbral > 0 ? `Te aviso cuando el exchange pase de ${conComas(umbral)} sats.` : 'Elige un monto para que el aviso funcione.';
  }

  // El orden de las peticiones debe coincidir con el de los toques.
  // Se puede volver a tocar mientras llega una confirmación anterior.
  let cola = Promise.resolve();
  const pendientes = new WeakMap();
  function preferencia(control, cambio) {
    const cuerpo = { endpoint: sub.endpoint, ...cambio };
    const envio = cola.then(() => api('/api/push/prefs', { metodo: 'PUT', cuerpo }));
    cola = envio.then(() => {}, () => {});
    control.setAttribute('aria-busy', 'true');
    pendientes.set(control, envio);
    return envio;
  }
  function terminar(control, envio) {
    if (pendientes.get(control) !== envio) return;
    pendientes.delete(control);
    control.removeAttribute('aria-busy');
  }

  let consulta = 0;
  async function refrescar() {
    const n = ++consulta;
    error();
    const motivo = motivoNoDisponible();
    $('av-motivo').textContent = motivo ?? '';
    $('av-motivo').hidden = !motivo;
    sub = null;
    pintarCategorias([]);
    pintarHorario(null, false);
    mostrarImporte();
    let estado = null;
    if (soporta()) {
      try {
        await cola;
        const actual = await suscripcionActual();
        if (n !== consulta) return;
        sub = actual;
        if (sub) estado = await api('/api/push/estado', { metodo: 'POST', cuerpo: { endpoint: sub.endpoint } });
      } catch { /* sin red: se muestra como apagado */ }
    }
    if (n !== consulta) return;
    const activo = !!estado?.suscrito;
    $('av-interruptor').hidden = !soporta() || Notification.permission === 'denied';
    $('av-interruptor').textContent = activo ? 'Desactivar los avisos en este dispositivo' : 'Activar los avisos en este dispositivo';
    $('av-interruptor').dataset.activo = activo ? '1' : '0';
    $('av-estado').textContent = activo ? 'Los avisos están activados en este dispositivo.' : 'Los avisos están apagados en este dispositivo.';
    pintarCategorias(activo ? estado.categorias : []);
    pintarHorario(activo ? estado.horario : null, activo && estado.categorias.some((c) => c.id === 'recordatorio'));
    pintarWallet(estado, activo);
    $('av-prueba').hidden = !activo;
    $('av-prueba-res').textContent = '';
  }

  async function activar() {
    const permiso = await Notification.requestPermission();
    if (permiso !== 'granted') throw new Error('No diste permiso para los avisos.');
    const { clave } = await api('/api/push/clave');
    let reg = await registroActual();
    reg ??= await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    await navigator.serviceWorker.ready;
    const clave_b = aBytes(clave);
    let s = await reg.pushManager.getSubscription();
    // Una suscripción hecha con otra clave del servidor ya no sirve: se renueva.
    const vieja = s?.options?.applicationServerKey;
    if (s && vieja && !igual(new Uint8Array(vieja), clave_b)) { await s.unsubscribe(); s = null; }
    try {
      s ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: clave_b });
    } catch {
      throw new Error(await explicarFallo());
    }
    await api('/api/push/suscribir', { metodo: 'POST', cuerpo: { suscripcion: s.toJSON() } });
  }

  async function desactivar() {
    const s = sub ?? await suscripcionActual();
    if (s) {
      await api('/api/push/baja', { metodo: 'POST', cuerpo: { endpoint: s.endpoint } });
      await s.unsubscribe();
    }
    const reg = await registroActual();
    await reg?.unregister();
  }

  /**
   * Pregunta, una sola vez por dispositivo, si quiere avisos. El permiso se pide en el toque de «Activar avisos»:
   * iPhone y Safari no dejan pedirlo solos al entrar. Devuelve true si quedaron activados; false si no se preguntó
   * (sin soporte, ya decidido o ya activados) o dijo que no.
   */
  async function ofrecer(rol) {
    if (!soporta() || Notification.permission !== 'default' || yaPreguntado()) return false;
    try { if (await suscripcionActual()) return false; } catch { return false; }
    const d = $('d-avisos');
    $('da-texto').textContent = TEXTO_OFERTA[rol] ?? TEXTO_OFERTA.lector;
    $('da-error').textContent = '';
    return new Promise((res) => {
      let activado = false;
      d.addEventListener('close', () => { marcarPreguntado(); res(activado); }, { once: true });
      $('da-no').onclick = () => d.close();
      $('da-si').onclick = async () => {
        $('da-si').disabled = true;
        try { await activar(); activado = true; d.close(); } catch (err) { $('da-error').textContent = err.message || 'No se pudo activar.'; }
        $('da-si').disabled = false;
      };
      d.showModal();
    });
  }

  $('av-interruptor').addEventListener('click', async (e) => {
    const b = e.currentTarget;
    b.disabled = true;
    error();
    try {
      if (b.dataset.activo === '1') await desactivar(); else await activar();
    } catch (err) {
      error(err.message || 'No se pudo cambiar.');
    }
    b.disabled = false;
    await refrescar();
  });

  $('av-lista').addEventListener('change', async (e) => {
    const cb = e.target.closest('input[data-cat]');
    if (!cb || !sub) return;
    error();
    const cat = cb.dataset.cat, valor = cb.checked;
    if (cat === 'wallet') mostrarImporte();
    const envio = preferencia(cb, { prefs: { [cat]: valor } });
    try {
      const r = await envio;
      // defaultChecked conserva la última decisión aceptada. Modificarla
      // no mueve la casilla que el usuario ya ha vuelto a pulsar.
      cb.defaultChecked = r.categorias.find(c => c.id === cat)?.activo ?? valor;
    } catch (err) {
      if (!cb.isConnected || pendientes.get(cb) !== envio) return;
      cb.checked = cb.defaultChecked;
      if (cat === 'wallet') mostrarImporte();
      error(err.message || 'No se pudo guardar.');
    } finally {
      terminar(cb, envio);
    }
  });

  $('av-w-monto').addEventListener('change', async () => {
    if (!sub) return;
    error();
    const texto = $('av-w-monto').value.replace(/[,\s]/g, '');
    const n = texto === '' ? 0 : Number(texto);
    if (!/^\d*$/.test(texto) || !Number.isSafeInteger(n)) { $('av-w-monto').value = conComas(umbral); error('Escribe solo números (sats), por ejemplo 1,000,000.'); return; }
    const campo = $('av-w-monto'), vista = consulta;
    const envio = preferencia(campo, { umbral_wallet: n });
    try {
      const r = await envio;
      if (consulta !== vista) return;
      umbral = r.umbral_wallet ?? 0;
      if (pendientes.get(campo) === envio) pintarWallet(r, true);
    } catch (err) {
      if (consulta !== vista || pendientes.get(campo) !== envio) return;
      campo.value = conComas(umbral);
      error(err.message || 'No se pudo guardar el monto.');
    } finally {
      terminar(campo, envio);
    }
  });

  // Aviso de prueba (idea 143): llega solo a este dispositivo y dice, en palabras, qué falló si no llega.
  $('av-prueba-btn').addEventListener('click', async (e) => {
    const b = e.currentTarget;
    if (!sub) return;
    b.disabled = true;
    error();
    $('av-prueba-res').textContent = 'Enviando…';
    try {
      const r = await api('/api/push/prueba', { metodo: 'POST', cuerpo: { endpoint: sub.endpoint } });
      $('av-prueba-res').textContent = r.mensaje;
      if (!r.ok) await refrescar().then(() => { $('av-prueba-res').textContent = r.mensaje; });
    } catch (err) {
      $('av-prueba-res').textContent = err.message || 'No se pudo enviar la prueba.';
    }
    b.disabled = false;
  });

  const grupoHorario = $('av-horario');
  grupoHorario.addEventListener('change', async () => {
    if (!sub || !horario) return;
    error();
    const nuevo = { desde: Number($('av-desde').value), hasta: Number($('av-hasta').value), recordatorio: Number($('av-rec').value) };
    // Si el recordatorio se queda fuera de la ventana nueva, se acomoda solo dentro de ella.
    if (nuevo.recordatorio < nuevo.desde) nuevo.recordatorio = nuevo.desde;
    if (nuevo.recordatorio >= nuevo.hasta) nuevo.recordatorio = Math.max(nuevo.desde, nuevo.hasta - 1);
    // Mostrar el ajuste al elegir, sin perder la última hora aceptada si falla el guardado.
    if (nuevo.hasta - nuevo.desde >= 2) $('av-rec').value = String(nuevo.recordatorio);
    const vista = consulta;
    const envio = preferencia(grupoHorario, { horario: nuevo });
    try {
      const r = await envio;
      if (vista === consulta) horario = r.horario;
    } catch (err) {
      if (vista === consulta && pendientes.get(grupoHorario) === envio) error(err.message || 'No se pudo guardar el horario.');
    } finally {
      // Una respuesta intermedia sirve para volver atrás si falla la siguiente,
      // pero solo la última puede cambiar lo que se ve.
      if (vista === consulta && pendientes.get(grupoHorario) === envio) pintarHorario(horario, !$('av-rec-l').hidden);
      terminar(grupoHorario, envio);
    }
  });

  return { refrescar, ofrecer };
}
