// «Medir este aparato» (campamento 24, idea 44): solo el admin, en /medir (la app de siempre, con todo lo que tiene puesto ese aparato).
// Al abrirse mide cuánto tardó en verse el saldo: la marca `libro:saldo` de saldo.js (el saldo ya pintado con su cifra) frente al inicio
// de la navegación. Al pedirlo, la prueba de desplazamiento: tres segundos de cuenta atrás (en el último segundo y medio se mide la pantalla
// en reposo) y siete en los que la página baja hasta tres pantallas y vuelve arriba sola, siempre igual, contando cada fotograma con
// requestAnimationFrame. En cada fotograma solo se guarda su instante y la altura en dos arreglos preasignados: nada pesado que distorsione
// lo medido. Las cuentas son de lib.js (`resumenFotogramas`, `veredictoFps`…); la medida se guarda (POST /api/medidas) y «Estado del
// sistema» lista las últimas 50.
import { copiarTexto } from './copiar.js';
import { abrirSistema } from './cuenta.js';
import { $, api, S } from './estado.js';
import { ESTADO_FPS, PALABRA_FPS, PRUEBA_MS, PRUEBA_PANTALLAS, REGLA_LENTO, desplazamientoPrueba, referenciaDeRitmo, mapaPausas, intervalosDe, resumenFotogramas, veredictoFps } from './lib.js';
import { MAPA } from './mapa.js';
import { nivelEfectos } from './movimiento.js';
import { verPestanaUnRato } from './pestanas.js';
import { calidad, tresD } from './tresd.js';

const raiz = document.documentElement;
/** ¿La app se abrió para medir (/medir)? Mientras, no salen «Qué hay de nuevo», la oferta de avisos ni el aviso del día. */
export const enMedir = () => raiz.hasAttribute('data-medir');
/** ¿Está corriendo la prueba? Mientras, la app no refresca el precio ni las compras (un repintado a mitad sería ruido en la medida). */
export const midiendo = () => raiz.hasAttribute('data-midiendo');

/** (922) Lo que solo hace falta para medir el valle en 3D se baja al empezar. */
const delValle = () => { const url = new URL('./medir-valle.js', import.meta.url); url.search = new URL(import.meta.url).search; return tresD() ? import(url.href).catch(() => null) : Promise.resolve(null); };
const unDecimal = (/** @type {number} */ n) => String(Math.round(n * 10) / 10);
/** Lo que cuesta cada cuadro, en el informe. */
const costoCorto = (c) => (!c ? 'sin muestra' : `procesador ${unDecimal(c.procesador)} ms · tarjeta ${c.tarjeta ? `${unDecimal(c.tarjeta.cuadro + c.tarjeta.agua + c.tarjeta.sombras)} ms (cuadro ${unDecimal(c.tarjeta.cuadro)}, agua ${unDecimal(c.tarjeta.agua)}, sombras ${unDecimal(c.tarjeta.sombras)})` : 'sin muestra'}`);
/** Quién frena, en palabras: solo si uno tarda claramente más que el otro. */
function quienFrena(c) {
  if (!c?.tarjeta) return c ? `Cada cuadro del valle le lleva ${unDecimal(c.procesador)} ms al procesador. Este navegador no deja preguntarle a la tarjeta gráfica.` : '';
  const g = c.tarjeta.cuadro + c.tarjeta.agua + c.tarjeta.sombras, dice = `Cada cuadro del valle le lleva ${unDecimal(c.procesador)} ms al procesador y ${unDecimal(g)} ms a la tarjeta gráfica`;
  return `${dice}${g > c.procesador * 1.25 ? ': lo que más tarda es la tarjeta' : c.procesador > g * 1.25 ? ': lo que más tarda es el procesador' : ', casi lo mismo'}.`;
}

const dlg = $('d-medir');
const CUENTA_MS = 3000, REPOSO_MS = 1500, ESPERA_MAX = 30_000;
const MAX = 8192; // fotogramas: siete segundos a 240 Hz caben de sobra
const tiempos = new Float64Array(MAX), alturas = new Int32Array(MAX), reposo = new Float64Array(1024);
const seg = (ms) => `${(ms / 1000).toFixed(ms < 10_000 ? 2 : 1)} s`;
const NOMBRE_EFECTOS = {
  ninguno: 'Efectos «ninguno»: se mide sin animaciones, como está puesto ahora en este aparato.',
  esenciales: 'Efectos «esenciales»: se mide sin los adornos del paisaje, como está puesto ahora en este aparato.',
};

let carga = null; // { saldo_ms, red_ms, carga } de esta visita, o { error }
let oculta = document.visibilityState === 'hidden'; // si la página no estuvo a la vista mientras cargaba, el tiempo no vale
let parar = null; // el motivo por el que se detuvo la prueba (un toque, la página oculta)
let cerrandoParaMedir = false;

const estadoNavegacion = () => {
  const nav = performance.getEntriesByType?.('navigation')?.[0];
  const tipo = { navigate: 'navegar', reload: 'recargar', back_forward: 'historial' }[nav?.type] ?? 'otra';
  return { red_ms: nav && nav.responseEnd > 0 ? Math.round(nav.responseEnd) : null, carga: tipo };
};
function datosAparato() {
  return {
    efectos: nivelEfectos(), ligero: raiz.dataset.ligero === '1', tema: raiz.dataset.tema === 'claro' ? 'claro' : 'oscuro',
    ancho: Math.round(innerWidth), alto: Math.round(innerHeight), dpr: Math.round((devicePixelRatio || 1) * 100) / 100,
    memoria: navigator.deviceMemory ?? null, nucleos: navigator.hardwareConcurrency || null,
    instalada: matchMedia('(display-mode: standalone)').matches || navigator.standalone === true,
  };
}
function textoAparato(a) {
  const partes = [`${a.ancho} × ${a.alto} px`, `densidad ×${a.dpr}`, `efectos ${a.efectos}${a.ligero ? ' (modo ligero)' : ''}`, `tema ${a.tema}`];
  if (a.efectos === 'todos') {
    const velo = document.querySelector('.escena-velo');
    const sigue = velo?.getAnimations?.().some(x => window.ScrollTimeline && x.timeline instanceof ScrollTimeline);
    if (sigue) partes.push('desplazamiento nativo');
    else if (velo?.style.opacity) partes.push('desplazamiento por fotograma');
  }
  if (a.nucleos) partes.push(`${a.nucleos} núcleos`);
  if (a.memoria) partes.push(`${a.memoria} GB de memoria`);
  if (a.instalada) partes.push('app instalada');
  // (Rendimiento iPhone) Si se abrió con /medir?sin=… (efectos.js), que la captura lo diga: esa medida es para comparar.
  if (raiz.dataset.sin) partes.push(`para comparar, sin: ${raiz.dataset.sin.split(' ').join(', ')}`);
  return `Este aparato: ${partes.join(' · ')}.`;
}

// 117 · Datos técnicos para comparar dos aparatos. La lista es explícita.
// No se copia el DOM, la URL, la cuenta, las cantidades ni el agente de usuario.
function informeLocal(m, motor, ref) {
  // La versión del módulo ejecutado puede diferir de la del servidor si
  // se actualiza el libro con esta pestaña abierta. Solo se admite su hash.
  const v = new URL(import.meta.url).searchParams.get('v');
  const archivos = /^[0-9a-f]{12}$/.test(v) ? ' · Archivos ' + v : '';
  const fps = n => n == null ? 'sin muestra' : Math.round(n) + ' fps';
  return [
    'Libro DCA · Rendimiento' + archivos,
    `${m.instalada ? 'Instalada' : 'Pestaña'} · ${m.ancho} × ${m.alto} px · ×${m.dpr} · ${m.tema}`,
    `${motor} al empezar · ${ref.motorFinal} al terminar · efectos ${m.efectos}${m.ligero ? ' · ligero' : ''}${raiz.dataset.sin ? ' · prueba parcial' : ''}${ref.incursion ? ' · Doomsday' : ''}`,
    `Hasta el saldo ${m.saldo_ms} ms${m.red_ms == null ? '' : ' · respuesta ' + m.red_ms + ' ms'}`,
    `Montaña ${fps(m.fps_escena)} · recorrido ${fps(m.fps)} · peor medio segundo ${fps(m.fps_peor)}`,
    `Reposo ${ref.hz == null ? 'sin muestra' : ref.hz + ' Hz'}${ref.probable ? '' : ' · estimación incierta'}`,
    `Tirones ${m.tirones} · pausas de más de 50 ms ${ref.pausas} · valle ${ref.pausasValle} · resto ${ref.pausasResto}`,
    // (922) Con el valle en 3D: el mapa, lo que cuesta cada cuadro y, en una pantalla grande, la tele.
    ...(ref.enTresD ? [`Mapa ${MAPA.id} · ${costoCorto(ref.costo)}`] : []),
    ...(ref.tele ? [`Tele quieta ${fps(ref.tele.quieta.fps)} · de viaje ${fps(ref.tele.viaje.fps)} · peor cuadro ${Math.round(ref.tele.peor)} ms · pausas ${ref.tele.pausas} · ${costoCorto(ref.tele.costo)}`] : []),
  ].join('\n');
}
$('me-copiar').addEventListener('click', async () => {
  const campo = $('me-texto');
  const copiado = await copiarTexto(campo.value);
  campo.hidden = copiado;
  $('me-copiado').textContent = copiado ? 'Informe copiado.' : 'Selecciona el texto para copiarlo.';
  if (!copiado) { campo.focus(); campo.select(); }
});

// ---------------------------------------------------------------- el diálogo
function pintarDialogo(fase, medida = null, guardada = null, motor = '', referencia = null) {
  const a = datosAparato();
  $('me-aparato').textContent = textoAparato(a);
  const nota = NOMBRE_EFECTOS[a.efectos];
  $('me-ef').hidden = !nota;
  $('me-ef').textContent = nota ? `${nota}${a.ligero ? ' Este aparato está en modo ligero.' : ''}` : '';
  // Al abrir
  $('me-carga').textContent = carga && !carga.error ? seg(carga.saldo_ms) : '—';
  $('me-carga-n').hidden = !carga?.error && carga?.red_ms == null;
  $('me-carga-n').textContent = carga?.error ?? (carga?.red_ms == null ? '' :
    `La página llegó del servidor en ${carga.red_ms < 100 ? `${carga.red_ms} ms` : seg(carga.red_ms)}.`);
  // Al deslizar: la cifra grande es la que decide (la peor de toda la prueba y del rato con la montaña a la vista)
  const v = medida ? veredictoFps(medida) : null;
  $('me-fps').textContent = v ? `${v.fps} fps` : '—';
  const ver = $('me-ver');
  ver.dataset.estado = v ? ESTADO_FPS[v.estado] : '';
  $('me-ver-ico').hidden = !v;
  $('me-ver-ico').textContent = v ? { fluido: '✔', revisar: '!', lento: '✘' }[v.estado] : '';
  $('me-ver-t').textContent = v ? PALABRA_FPS[v.estado] : 'por medir';
  $('me-intro').hidden = !!medida;
  $('me-info').open = !!raiz.dataset.sin;
  $('me-info-t').textContent = medida ? `${motor} al empezar · ${referencia.motorFinal} al terminar · ${a.ancho} × ${a.alto} px` : 'Sobre este aparato';
  $('me-explica').hidden = !medida;
  $('me-copiar').hidden = !medida;
  $('me-copiado').textContent = '';
  $('me-texto').hidden = true;
  $('me-texto').value = medida ? informeLocal(medida, motor, referencia) : '';
  pintarRitmo(medida, referencia?.tele);
  $('me-costo').hidden = !referencia?.costo;
  $('me-costo').textContent = quienFrena(referencia?.tele?.costo ?? referencia?.costo);
  $('me-mapa').hidden = !medida;
  if (medida) {
    for (const [zona,n] of Object.entries(referencia.mapa)) $('me-p-'+zona).textContent = String(n);
  }
  $('me-fps-n').textContent = medida ? detalleFps(medida, v, referencia)
    : fase === 'sin-carga' ? 'Elige «Medir otra vez» para volver a abrir el libro.'
      : `Tras la cuenta atrás la página bajará y subirá sola durante ${PRUEBA_MS / 1000} segundos.${conTele() ? ' Después se abrirá la tele unos quince segundos más.' : ''} Deja la pantalla sin tocar.`;
  $('me-regla').hidden = v?.estado !== 'lento';
  $('me-regla').textContent = REGLA_LENTO;
  const hecha = fase === 'hecha';
  $('me-empezar').hidden = hecha || fase === 'sin-carga';
  $('me-otra').hidden = !(hecha || fase === 'sin-carga');
  $('me-sistema').hidden = !(hecha && guardada === true); // si no se guardó (p. ej. en mantenimiento), no hay nada nuevo que ver allí
  // El aviso de estado: a la vista, solo si se guardó; para los lectores de pantalla, además, el resultado completo.
  const res = $('me-res');
  res.replaceChildren();
  if (hecha && v) {
    res.append(Object.assign(document.createElement('span'), { className: 'sr', textContent: `Listo: ${v.fps} fotogramas por segundo al deslizar, ${PALABRA_FPS[v.estado].toLowerCase()}. ` }));
    res.append(guardada === true ? '✔ Guardada en «Estado del sistema».' : `No se guardó: ${guardada}`);
    res.dataset.estado = guardada === true ? 'ok' : 'mal';
  } else {
    res.textContent = {
      toque: 'La prueba se detuvo porque se tocó la pantalla. Vuelve a empezarla y no toques nada hasta que termine.',
      oculta: 'La prueba se detuvo porque la página dejó de verse. Vuelve a empezarla con la app a la vista.',
    }[fase] ?? '';
    res.dataset.estado = res.textContent ? 'aviso' : '';
  }
}
// 129 · Las tres cifras usan la misma escala, incluida la pantalla de
// alta frecuencia. Se crean al terminar, fuera de la prueba de fotogramas.
function pintarRitmo(m, tele) {
  const lista = $('me-ritmo');
  lista.replaceChildren();
  lista.hidden = !m;
  if (!m) return;
  const van = [['Montaña visible', m.fps_escena], ['Recorrido completo', m.fps], ['Peor medio segundo', m.fps_peor], ...(tele ? [['La tele, quieta', tele.quieta.fps], ['La tele, de viaje', tele.viaje.fps]] : [])];
  const techo = Math.max(1, m.hz, ...van.map(([, v]) => Math.round(v ?? 0)));
  for (const [titulo, valor] of van) {
    if (valor == null) continue;
    const fila = document.createElement('div');
    const dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = titulo;
    dd.textContent = `${Math.round(valor)} fps`;
    fila.style.setProperty('--parte', String(Math.round(valor) / techo));
    fila.append(dt, dd);
    lista.append(fila);
  }
}
function detalleFps(m, v, referencia) {
  const reposo = referencia.hz == null ? 'Referencia de 60 Hz por falta de muestras'
    : `Ritmo de pantalla a ${m.hz} Hz en reposo${referencia.probable ? '' : ' (estimación incierta)'}`;
  const pausas = referencia.pausas;
  let t = `${reposo}. ${m.tirones} ${m.tirones === 1 ? 'tirón' : 'tirones'} · ${pausas} ${pausas === 1 ? 'pausa' : 'pausas'} de más de 50 ms.`;
  // El informe copiable conserva sus siete líneas para el comparador sin conexión.
  if (m.tirones) t += ` Con la montaña visible hubo ${referencia.enEscena} de ${m.tirones}.`;
  if (pausas) t += ` Pausas con el valle a la vista ${referencia.pausasValle} · Resto ${referencia.pausasResto}.`;
  if (m.recorrido < m.alto) t += ` La página era corta: solo bajó ${m.recorrido} px.`;
  if (v.limitada) t += ' El reposo ya era lento. Repite la prueba sin ahorro de batería.';
  return t;
}
function abrir() {
  if (dlg.open) return;
  dlg.showModal();
  $('me-t').focus(); // primero se lee qué se mide; en el teléfono no salta nada
}
function salirDeMedir() {
  delete raiz.dataset.medir;
  try { history.replaceState(null, '', '/'); } catch { /* da igual */ }
}
// (El evento `close` llega después, en otra tarea: el aviso de que el cierre es para medir se consume ahí.)
dlg.addEventListener('close', () => { if (cerrandoParaMedir) cerrandoParaMedir = false; else salirDeMedir(); });
$('me-cerrar').addEventListener('click', () => dlg.close());
$('me-sistema').addEventListener('click', () => { dlg.close(); abrirSistema(); });
$('me-otra').addEventListener('click', () => location.assign(`/medir?otra=${Date.now().toString(36)}`)); // una carga nueva (no una recarga)
$('me-empezar').addEventListener('click', () => { empezar(); });

// ---------------------------------------------------------------- la prueba
const pildora = $('me-pildora');
/** El texto de la píldora (una vez por segundo, no en cada fotograma) y su barra: a dónde llegará en el segundo que empieza. */
function textoPildora(fase, grande, chico, p = 0) {
  pildora.dataset.fase = fase;
  $('me-pi-t').textContent = grande;
  $('me-pi-c').textContent = chico;
  $('me-barra').style.transform = `scaleX(${p.toFixed(3)})`;
}
const anunciar = (t) => { $('me-sr').textContent = t; };
const alTocar = () => { parar ??= 'toque'; };
const alOcultar = () => { if (document.visibilityState === 'hidden') parar ??= 'oculta'; };
const ESCUCHAS = ['pointerdown', 'touchstart', 'wheel', 'keydown'];

/** (922) ¿Se va a medir también la tele? Solo con el valle en 3D y en una pantalla grande que no sea un teléfono. */
const conTele = () => tresD() && innerWidth >= 1000 && !matchMedia('(pointer: coarse)').matches;
const motorActual = () => raiz.hasAttribute('data-tresd') ? `Valle en 3D, calidad ${4 - calidad.nivel} de 4` : $('montana').dataset.motor === 'pixi' ? 'WebGL' : 'SVG';
function correr() {
  return new Promise((fin) => {
    let motor = '';
    let fase = 'cuenta', t0 = 0, n = 0, nR = 0, D = 0, alto = 0, s = -1;
    const paso = (ts) => {
      if (parar) { fin(null); return; }
      if (!t0) t0 = ts;
      const e = ts - t0;
      if (fase === 'cuenta') {
        if (e >= CUENTA_MS - REPOSO_MS && nR < reposo.length) reposo[nR++] = ts;
        const quedan = Math.max(1, Math.ceil((CUENTA_MS - e) / 1000));
        if (quedan !== s) { s = quedan; textoPildora('cuenta', `Empieza en ${quedan}`, 'No toques la pantalla'); }
        if (e >= CUENTA_MS) {
          // Una sola lectura de la página antes de medir: hasta dónde bajar y hasta qué altura se ve la montaña.
          D = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, PRUEBA_PANTALLAS * innerHeight));
          alto = (document.querySelector('.escena')?.getBoundingClientRect().bottom ?? 0) + scrollY;
          // Solo se muestra en este diálogo, sin tocar el registro del servidor.
          motor = motorActual();
          fase = 'mide'; t0 = ts; s = -1;
          anunciar(`Midiendo durante ${PRUEBA_MS / 1000} segundos.`);
        }
        requestAnimationFrame(paso);
        return;
      }
      const y = desplazamientoPrueba(e, PRUEBA_MS, D);
      scrollTo(0, y);
      if (n < MAX) { tiempos[n] = ts; alturas[n] = y; n++; }
      const quedan = Math.max(0, Math.ceil((PRUEBA_MS - e) / 1000));
      if (quedan !== s) { s = quedan; textoPildora('mide', `Midiendo · ${quedan} s`, 'Toca la pantalla para detenerla', 1 - (Math.max(0, quedan - 1) * 1000) / PRUEBA_MS); }
      if (e >= PRUEBA_MS) {
        fin({ n, nR, D, alto, motor, motorFinal: motorActual(), incursion: $('montana').hasAttribute('data-incursion') });
        return;
      }
      requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  });
}

async function empezar() {
  parar = null;
  cerrandoParaMedir = true;
  dlg.close();
  // La prueba es siempre la misma: el Resumen (lo que se ve al abrir, con la montaña), arriba del todo y sin desplazamiento suave.
  const volver = verPestanaUnRato('resumen');
  const suave = raiz.style.scrollBehavior;
  raiz.style.scrollBehavior = 'auto';
  scrollTo(0, 0);
  raiz.setAttribute('data-midiendo', '');
  pildora.hidden = false;
  anunciar(`La prueba empieza en ${CUENTA_MS / 1000} segundos. No toques la pantalla.`);
  // Los toques se escuchan desde el fotograma siguiente (el del botón «Empezar» ya pasó).
  await new Promise((r) => requestAnimationFrame(() => r()));
  for (const ev of ESCUCHAS) addEventListener(ev, alTocar, { capture: true, passive: true });
  document.addEventListener('visibilitychange', alOcultar);
  let suyo = await delValle();
  if (suyo) {
    textoPildora('cuenta', 'El valle termina de llegar', 'No toques la pantalla');
    if (!await suyo.yaLlego(() => !parar)) suyo = null; // no llegó: se mide el dibujo, que es lo que se ve
  }
  const enTresD = Boolean(suyo);
  const cuenta = suyo?.cuentaCuadros(), r = await correr(), costo = await cuenta?.();
  let tele = null;
  if (r && suyo && conTele()) {
    scrollTo(0, 0);
    const q = await suyo.enLaTele(() => !parar, (t) => textoPildora('mide', t, 'Toca la pantalla para detenerla', 1));
    if (q) {
      const todos = [q.quieta, q.viaje].flatMap((l) => intervalosDe(l)).filter((ms) => ms > 0), de = (l) => ({ fps: l.length > 1 ? (l.length - 1) * 1000 / (l.at(-1) - l[0]) : null });
      tele = { quieta: de(q.quieta), viaje: de(q.viaje), peor: Math.max(...todos), pausas: todos.filter((ms) => ms > 50).length, costo: q.costo };
    }
  }
  for (const ev of ESCUCHAS) removeEventListener(ev, alTocar, { capture: true });
  document.removeEventListener('visibilitychange', alOcultar);
  scrollTo(0, 0);
  raiz.style.scrollBehavior = suave;
  raiz.removeAttribute('data-midiendo');
  pildora.hidden = true;
  volver();
  if (!r || parar) { anunciar(''); pintarDialogo(parar); abrir(); return; }
  const recorrido = intervalosDe(tiempos, r.n);
  const referencia = referenciaDeRitmo(intervalosDe(reposo, r.nR), recorrido);
  const hz = referencia.hz ?? 60;
  const todo = resumenFotogramas(recorrido, { intervalo: referencia.intervalo });
  const visibles = intervalosDe(tiempos, r.n, i => alturas[i - 1] < r.alto);
  // Clasificar después de la animación. El comparador usa el inicio de cada intervalo.
  const mapa = mapaPausas(recorrido, alturas, r.alto);
  const pausasValle = mapa.valle + mapa.salida;
  const escena = resumenFotogramas(visibles, { intervalo: referencia.intervalo });
  // También cuenta un tirón aislado cuando no hubo dos muestras para calcular fps.
  const enEscena = escena?.tirones ?? visibles.filter(ms => ms > 1.5 * referencia.intervalo).length;
  if (!todo) { anunciar(''); pintarDialogo('oculta'); abrir(); return; }
  const medida = {
    saldo_ms: carga.saldo_ms, red_ms: carga.red_ms, carga: carga.carga,
    fps: todo.fps, fps_escena: escena?.fps ?? null, fps_peor: todo.peor, fps_p5: todo.p5, tirones: todo.tirones, hz,
    duracion_ms: Math.max(1000, todo.duracion), recorrido: Math.round(r.D), ...datosAparato(),
  };
  let guardada = true;
  try { await api('/api/medidas', { metodo: 'POST', cuerpo: medida }); } catch (e) { guardada = e.message; }
  anunciar('');
  pintarDialogo('hecha', medida, guardada, r.motor, {
    ...referencia, enEscena, motorFinal: r.motorFinal, incursion: r.incursion,
    mapa, pausasValle, pausasResto: mapa.fuera + mapa.entrada, enTresD, costo, tele,
  });
  abrir();
}

// ---------------------------------------------------------------- arranque (solo en /medir)
function esperar() {
  const t0 = Date.now();
  const mirar = () => {
    if (!enMedir()) return;
    // La pestaña sigue visible mientras la cubierta esconde el saldo.
    if (raiz.hasAttribute('data-discreto')) oculta = true;
    if (S.rol && S.rol !== 'admin') { salirDeMedir(); return; } // (el servidor ya no le sirve /medir a un lector)
    const marca = performance.getEntriesByName?.('libro:saldo')?.[0];
    const tarde = Date.now() - t0 > ESPERA_MAX;
    if (!S.rol && tarde) return; // sin cuenta (sin red) no hay nada que medir
    // El saldo aparece antes que el valle. Para medir el desplazamiento
    // esperamos también las tarjetas sin cambiar el tiempo de la cifra.
    const lista = marca && $('sk-cards').hidden;
    if (!S.rol || (!lista && !tarde) || document.querySelector('dialog[open]')) { setTimeout(mirar, 120); return; }
    document.removeEventListener('visibilitychange', marcarOculta);
    if (!marca) carga = { error: 'El saldo no llegó a verse en 30 segundos: revisa la conexión y mide otra vez.' };
    else if (!lista) carga = { error: 'El valle no se completó en 30 segundos. Vuelve a medir.' };
    else if (oculta) carga = { error: 'La página no estuvo a la vista mientras cargaba, así que ese tiempo no vale.' };
    else carga = { saldo_ms: Math.round(marca.startTime), ...estadoNavegacion() };
    try { if (location.search) history.replaceState(null, '', '/medir'); } catch { /* da igual */ }
    pintarDialogo(carga.error ? 'sin-carga' : 'lista');
    abrir();
  };
  mirar();
}
const marcarOculta = () => { if (document.visibilityState === 'hidden') oculta = true; };
if (location.pathname === '/medir') {
  raiz.setAttribute('data-medir', '');
  document.addEventListener('visibilitychange', marcarOculta);
  esperar();
}
