// La película del ascenso (campamento 23, idea 29): «Tú» repite el camino del libro día por día, de la primera compra a hoy, sobre la
// montaña de hoy (la escala de hoy: no se rehace la de entonces). Dura 15 s y tiene un deslizador para ir a cualquier día; con efectos
// «ninguno» no hay reproducción: solo el deslizador. No cambia la hora del cielo. «Ver ese día» (en «Tu historia») la abre detenida en
// la fecha de una etapa. Las cuentas son de `lib.js` (`peliculaAscenso`, `diaPelicula`, `textosPelicula`); el dibujo, de `montana.js`.
// (484) Con el valle en 3D puesto, la misma película se ve con el valle de verdad (pelicula-3d.js) y dura 34 s; si el 3D se apaga a mitad, sigue el dibujo.
//
// Una sola escena en el documento: la escena dibuja sus recortes y degradados con `url(#m-…)`, que el navegador busca en todo el
// documento (la primera que encuentra). Mientras la película está abierta, la escena de la página se vacía (`pintar.js` no la redibuja:
// `peliculaAbierta`) y al cerrar se vuelve a dibujar. Así tampoco hay nodos de más: la película no añade nada permanente a la escena.
import { bosqueFamiliar, PELICULA_MS, altitud, escalaMontana, satsEnAltitud, diaDeFecha, diaPelicula, entero, fechaLarga, hayAurora, hoyISO, mesesDelLibro, aniosDelLibro, peliculaAscenso, primeraCompra, textosPelicula } from './lib.js';
import { dibujarMontana, escalaDe, fotograma } from './montana.js';
import { $, R, S, reducido, vozLibro } from './estado.js';
import { avisar } from './avisar.js';
import { diaVista, pintarMontana } from './pintar.js';
import { enTV } from './tv.js';

const dlg = $('d-pelicula'), host = $('pe-montana'), rango = $('pe-rango'), bPlay = $('pe-play');
let abierta = false, jugando = false, raf = 0, ultimoT = null, desdeT = null, P = null, dia = 0, ultimoDia = -1, altVis = 0, esc = null, abridor = null, arranque = 0;
/** El valle en 3D, si lleva la película (pelicula-3d.js), y por dónde va en milisegundos. @type {any} */
let tres = null;
/** (656) La foto del reino, donde no hay 3D (foto-fija.js). @type {any} */
let foto = null, llega = false; // `llega`: la foto se está pidiendo, y mientras tanto no se dibuja nada
let va = 0;
let anchoDibujo = 0, altoDibujo = 0; // a qué tamaño se dibujó la montaña de la película (se redibuja si cambia: girar el teléfono)

/** ¿Está abierta? Mientras lo está, la escena de la página no se redibuja (`pintar.js: pintarMontana`). */
export const peliculaAbierta = () => abierta;
/** ¿Está corriendo? Mientras corre (unos segundos) no se refresca el precio: un repintado a mitad se notaría (`app.js`). */
export const reproduciendo = () => jugando;
/** ¿Hay película? Hace falta camino que recorrer: movimientos en dos días distintos por lo menos. */
export function hayPelicula() {
  const P0 = R?.items?.length ? peliculaAscenso(R.items, R.camino, hoyISO()) : null;
  return Boolean(P0 && P0.dias >= 1);
}

const rotuloDe = (x) => (vozLibro() ? (x.hoy ? 'Vamos aquí' : 'Íbamos aquí') : 'Tú');

/** Lo que dice el día `x`: el rótulo, el saldo (con su tamaño, que baja con las cifras largas), lo que pasó y el deslizador. */
function escribir(x) {
  const t = textosPelicula(x, vozLibro());
  $('pe-fecha').textContent = t.rotulo;
  const cifra = entero(x.sats);
  $('pe-sats').textContent = cifra;
  $('pe-cap').style.setProperty('--n', String(cifra.length));
  $('pe-ev').textContent = t.evento;
  rango.value = String(x.d);
  rango.setAttribute('aria-valuetext', t.lectura);
  rango.style.setProperty('--p', (P.dias ? x.d / P.dias : 0).toFixed(4)); // lo recorrido, en naranja
  return t;
}

/** Cuánto dura, qué día toca a cada milisegundo y al revés: con el dibujo, 15 s a paso parejo; con el 3D, el reloj de pelicula-3d-cuentas.js. */
const duraMs = () => tres?.ms ?? PELICULA_MS;
const diaDe = (ms) => (tres ? tres.diaEn(ms) : (ms * P.dias) / PELICULA_MS);
const msDe = (d) => (tres ? tres.msDe(d) : (d / P.dias) * PELICULA_MS);

/** Coloca a «Tú» en el día `d`. `dt` (ms desde el fotograma anterior) hace que el punto se deslice; sin `dt`, salta y queda quieto. */
function pintarDia(d, dt = null, como = {}) {
  const x = diaPelicula(P, d);
  if (x.d !== ultimoDia) { ultimoDia = x.d; escribir(x); }
  if (tres) { tres.pon(va, x, como); return x; }
  if (!esc) return x;
  const objetivo = altitud(x.sats, esc);
  // El punto sigue al saldo con un poco de retraso (un resorte sin rebote): las compras son escalones y así no salta de uno a otro.
  altVis = dt == null ? objetivo : altVis + (objetivo - altVis) * (1 - Math.exp(-dt / 120));
  if (dt == null || Math.abs(objetivo - altVis) < 1e-4) altVis = objetivo;
  const satsVis = altVis <= 0 ? 0 : altVis === objetivo ? x.sats : satsEnAltitud(altVis, esc);
  if (foto) { foto.pon(altVis, esc.campos.length, dt == null); return x; }
  fotograma(host, satsVis, { compras: x.compras, quieto: dt == null, rotulo: rotuloDe(x) });
  return x;
}

function pintarBoton() {
  const fin = P && dia >= P.dias;
  bPlay.hidden = reducido(); // con efectos «ninguno» no hay reproducción: solo el deslizador
  bPlay.querySelector('use').setAttribute('href', jugando ? '#i-pausa' : '#i-reproducir');
  $('pe-play-t').textContent = jugando ? 'Pausar la película' : fin ? 'Ver la película otra vez' : 'Ver la película';
  bPlay.dataset.estado = jugando ? 'pausa' : fin ? 'otra' : 'ver';
  // (Rendimiento iPhone) Mientras corre, el ambiente que se repite (estrellas, luciérnagas, humo…) se queda quieto, como al deslizar la
  // página (la lista está en styles.css), y retoma donde iba al detenerse. Todo cambio de `jugando` pasa por aquí.
  host.toggleAttribute('data-corre', jugando);
}

function cuadro(t) {
  if (!jugando) return;
  // El día sale del reloj desde que empezó a correr (`desdeT`, corrido si arrancó a mitad de camino): en un aparato lento, con pocos
  // fotogramas por segundo, la película sigue durando lo suyo. Con la pestaña oculta se detiene (ver abajo), así que no salta al volver.
  // El deslizamiento del punto usa el tiempo entre fotogramas, con tope.
  if (desdeT == null) desdeT = t - va;
  const dt = ultimoT == null ? 16 : Math.min(250, t - ultimoT);
  ultimoT = t;
  va = Math.min(duraMs(), t - desdeT);
  dia = Math.min(P.dias, diaDe(va));
  pintarDia(dia, dt);
  if (va >= duraMs()) { detener(true); return; }
  raf = requestAnimationFrame(cuadro);
}
function jugar() {
  if (jugando || reducido() || !P) return;
  if (dia >= P.dias) { dia = va = 0; ultimoDia = -1; altVis = 0; pintarDia(0, null, { prisa: true }); }
  jugando = true;
  ultimoT = null;
  desdeT = null;
  $('pe-sr').textContent = '';
  pintarBoton();
  raf = requestAnimationFrame(cuadro);
}
/** Detiene la película y deja a «Tú» quieto en su día exacto (con su rótulo); `aviso` lo dice a los lectores de pantalla. */
function detener(aviso = false) {
  clearTimeout(arranque);
  const corria = jugando;
  jugando = false;
  cancelAnimationFrame(raf);
  if (!abierta || !P) return;
  if (dia >= P.dias) va = duraMs(); // ya es hoy: con el 3D, la cámara se acaba de abrir aunque se haya parado antes
  const x = pintarDia(Math.round(dia), null);
  dia = x.d;
  pintarBoton();
  if (aviso && corria) $('pe-sr').textContent = textosPelicula(x, vozLibro()).lectura;
}

/** Dibuja la montaña de hoy en la película (al abrir y si cambia el tamaño) y pone a «Tú» en el día de ahora. */
function dibujar() {
  if (tres || llega) return;
  const caja = host.getBoundingClientRect();
  if (foto) {
    esc = escalaMontana(R.sats, 3);
    foto.mide();
    anchoDibujo = Math.round(caja.width); altoDibujo = Math.round(caja.height);
    pintarDia(dia, null);
    return;
  }
  const techo = Math.max(0, $('pe-cap').getBoundingClientRect().bottom - caja.top);
  const pie = Number.parseFloat(getComputedStyle(host).getPropertyValue('--pie')) || 40;
  const x = diaPelicula(P, dia), hoy = diaVista(); // el valle, como el de la página (con `libro.dia` al probar)
  dibujarMontana(host, {
    pie, techo, libro: vozLibro(), sats: R.sats, meta: R.meta, etapa: R.etapa, inicio: x.sats, compras: R.nCompras, plantas: bosqueFamiliar(R.items, R.nCompras), ventas: R.nVentas, tocable: false, pelicula: true,
    aurora: hayAurora(R.racha), personas: S.familia?.personas ?? 0, iniciales: S.familia?.iniciales ?? '', primera: primeraCompra(S.compras), meses: mesesDelLibro(S.compras, hoy), anios: aniosDelLibro(S.compras, hoy), rotulo: rotuloDe(x),
  });
  esc = escalaDe(host);
  anchoDibujo = Math.round(caja.width); altoDibujo = Math.round(caja.height);
  ultimoDia = -1;
  pintarDia(dia, null);
}
new ResizeObserver(() => {
  if (!abierta) return;
  const r = host.getBoundingClientRect();
  if (Math.abs(Math.round(r.width) - anchoDibujo) > 2 || Math.abs(Math.round(r.height) - altoDibujo) > 2) dibujar();
}).observe(host);

/**
 * Abre la película. Desde «Ver la película», empieza por la primera compra y corre sola (con movimiento); con `fecha` («Ver ese día»),
 * se abre detenida en ese día. `desde` es el botón que la abrió: el foco vuelve ahí al cerrar.
 */
export function abrirPelicula({ fecha = null, desde = null } = {}) {
  if (abierta || enTV() || !S.cargado) return;
  P = peliculaAscenso(R.items, R.camino, hoyISO());
  if (!P || P.dias < 1) return;
  abridor = desde ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
  dia = fecha ? diaDeFecha(P, fecha) : 0;
  altVis = 0;
  jugando = false;
  rango.max = String(P.dias);
  rango.value = String(dia);
  $('pe-desde').textContent = fechaLarga(P.desde);
  $('pe-sr').textContent = '';
  abierta = true; // antes de vaciar la escena de la página: desde aquí `pintarMontana` no la vuelve a dibujar
  $('montana').replaceChildren();
  dlg.showModal(); // antes de dibujar: la montaña se dibuja a la medida de su caja
  va = msDe(dia);
  const empieza = () => {
    dibujar();
    pintarBoton();
    if (!fecha && !reducido()) arranque = setTimeout(jugar, 700); // un instante para ver el principio: la primera compra
  };
  if (document.documentElement.hasAttribute('data-tresd')) enTres().then((abre) => { if (abre) empieza(); });
  else if (document.documentElement.hasAttribute('data-fija')) enFoto().then((abre) => { if (abre) empieza(); });
  else empieza();
  (bPlay.hidden ? rango : bPlay).focus();
}
/** (656) La película con la foto del reino: «Tú» sube por ella. Dice si sigue abierta. */
async function enFoto() {
  const esta = P, url = new URL('./foto-fija.js', import.meta.url);
  url.search = new URL(import.meta.url).search;
  llega = true;
  dlg.dataset.tres = 'foto';
  const m = await import(url.href).catch(() => null);
  if (!abierta || P !== esta) return false;
  llega = false;
  foto = m?.fotoFija(host, { techo: () => Math.max(0, $('pe-cap').getBoundingClientRect().bottom - host.getBoundingClientRect().top) + 22 }) ?? null;
  if (!foto) delete dlg.dataset.tres;
  return true;
}
/** (484) La película con el valle en 3D: su módulo se pide la primera vez. Sin él, o si el valle no está, el dibujo. Dice si sigue abierta. */
async function enTres() {
  const esta = P;
  let rodar = null;
  escribir(diaPelicula(P, dia));
  pintarBoton();
  dlg.dataset.tres = '';
  try {
    const url = new URL('./pelicula-3d.js', import.meta.url);
    url.search = new URL(import.meta.url).search;
    ({ rodar } = await import(url.href));
  } catch { /* se queda el dibujo */ }
  if (!abierta || P !== esta) return false;
  const marco = $('pe-valle'), techo = () => Math.max(0, $('pe-cap').getBoundingClientRect().bottom - marco.getBoundingClientRect().top) + 22;
  tres = rodar?.({ P, marco, margen: () => [techo(), 20], pie: () => Math.max(0, marco.getBoundingClientRect().bottom - $('pe-ctl').getBoundingClientRect().top) + 14, alApagar: sinTres }) ?? null;
  if (!tres) { delete dlg.dataset.tres; return true; }
  va = tres.msDe(dia);
  ultimoDia = -1;
  tres.pon(va, diaPelicula(P, dia), { deUna: true });
  return true;
}
/** El 3D se apagó con la película abierta: sigue el dibujo, en el mismo día. */
function sinTres() {
  tres = null;
  delete dlg.dataset.tres;
  va = msDe(dia);
  desdeT = null;
  altVis = 0;
  dibujar();
}

document.addEventListener('libro:llegada',e=>abrirPelicula(e.detail));
bPlay.addEventListener('click', () => (jugando ? detener(true) : jugar()));
rango.addEventListener('input', () => {
  if (jugando) { jugando = false; cancelAnimationFrame(raf); }
  clearTimeout(arranque);
  dia = Number(rango.value);
  va = msDe(dia);
  pintarDia(dia, null, { prisa: true });
  pintarBoton();
});
$('pe-cerrar').addEventListener('click', () => dlg.close());
dlg.addEventListener('close', () => {
  detener(false);
  abierta = false;
  esc = null;
  tres?.cierra();
  foto?.quita();
  tres = foto = null;
  llega = false;
  delete dlg.dataset.tres;
  host.replaceChildren();
  pintarMontana(false); // la escena de la página vuelve, a la medida de ahora
  // Al cerrar la película la bandera original se acaba de reconstruir.
  const hito = abridor?.classList.contains('m-bandera') ? Number(abridor.dataset.m) : null;
  const destino = hito ? document.querySelector(`.m-bandera[data-m="${hito}"]`) : abridor;
  destino?.focus?.({ preventScroll: true });
  abridor = null;
});
// Con la pestaña oculta se detiene (y no avanza a escondidas); si cambian los efectos a «ninguno», solo queda el deslizador.
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && jugando) detener(false); });
window.addEventListener('efectos', () => { if (!abierta) return; if (reducido()) detener(false); pintarBoton(); });
document.addEventListener('libro:tv', () => { if (abierta) dlg.close(); });

// (486) «El mismo lugar, el primer día y hoy»: su tarjeta va junto a la de la película y sale solo con el valle en 3D, que es quien hace las dos
// fotos. Su ventana está en antes-y-hoy.js, que se pide la primera vez que se abre.
const lugar = () => {
  const tres = document.documentElement.hasAttribute('data-tresd');
  $('dh-lugar').hidden = !(tres && hayPelicula());
  $('dh-foto-dia').hidden = !(tres && R.items?.length); // (603) la foto del día
};
document.addEventListener('libro:montana', lugar);
new MutationObserver(lugar).observe(document.documentElement, { attributeFilter: ['data-tresd'] }); // el 3D se enciende, se apaga o se va a su ventanita
/** Pide el módulo de una ventana y la abre; si el valle en 3D ya no está, su marco se retira. */
const conVentana = (id, modulo, queja) => {
  let hecho = null;
  $(id).addEventListener('click', async () => {
    try {
      const url = new URL(modulo, import.meta.url);
      url.search = new URL(import.meta.url).search;
      hecho ??= await import(url.href);
    } catch { avisar(queja, null, true); return; }
    if (!hecho.abrir()) lugar();
  });
};
conVentana('dh-lugar-ver', './antes-y-hoy.js', 'No se pudieron abrir los dos días. Vuelve a tocar el botón.');
conVentana('dh-foto-dia-ver', './foto-del-dia.js', 'No se pudo abrir el álbum. Vuelve a tocar el botón.');
