// (486) El mismo lugar, el primer día y hoy: el valle en 3D desde la misma cámara en dos momentos, y un tirador que se arrastra para ver uno u
// otro. No son dos escenas: el valle se muda aquí, se retrata dos veces y se queda quieto hasta que se cierra. El módulo se pide al abrir.
import { R, reducido, vozLibro } from './estado.js';
import { altitud, diaDeFecha, diaPelicula, entero, escalaMontana, fechaLarga, hoyISO, peliculaAscenso } from './lib.js';
import { otroDia } from './dia-3d.js';
import { puebloDe } from './el-pueblo.js';
import { hoyDelValle, mudar } from './paisaje-3d.js';

const ventana = document.createElement('dialog');
ventana.id = 'd-antes';
ventana.setAttribute('aria-labelledby', 'ay-t');
ventana.innerHTML = `<div class="ay-valle" aria-hidden="true"></div>
  <div class="ay-fotos" aria-hidden="true">
    <canvas class="ay-hoy"></canvas>
    <div class="ay-corte"><canvas class="ay-antes"></canvas></div>
    <div class="ay-raya"><i><svg viewBox="0 0 24 24" focusable="false"><path d="m9.5 7-5 5 5 5M14.5 7l5 5-5 5"/></svg></i></div>
  </div>
  <input type="range" class="ay-rango" min="0" max="100" step="1" aria-label="Cuánto se ve de cada día">
  <div class="ay-cab"><h2 id="ay-t">El mismo lugar</h2><button type="button" class="cierre-libro ay-cerrar" aria-label="Cerrar"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#i-cerrar"/></svg></button></div>
  <div class="ay-dias"><p class="ay-lado ay-izq"><span></span> <b></b></p><p class="ay-lado ay-der"><span></span> <b></b></p></div>
  <div class="ay-barra"><label><span>Comparar hoy con</span><input type="date" class="ay-fecha" required></label><button type="button" class="enlace ay-primero">El primer día</button><button type="button" class="enlace ay-reintenta" hidden>Reintentar la foto</button></div>
  <p class="sr" aria-live="polite"></p>`;
document.body.append(ventana);

const de = (q) => /** @type {any} */ (ventana.querySelector(q)), marco = de('.ay-valle'), antes = de('.ay-antes'), ahora = de('.ay-hoy'), rango = de('.ay-rango'), fecha = de('.ay-fecha'), primero = de('.ay-primero');
const reintenta = de('.ay-reintenta');
let P = null, valle = null, cual = '', hecho = '', pedido = 0;

/** Lo que se ve y se dice de un día. El primero: al pie, con el camino todavía apagado. */
function momento(f) {
  const x = diaPelicula(P, diaDeFecha(P, f)), hoy = x.hoy, esc = escalaMontana(R.sats, 3);
  const cuando = fechaLarga(f).replaceAll(' ', '\u00a0'); // la fecha no se parte en dos renglones
  return { hoy, sats: x.sats, dice: hoy ? `Hoy, ${cuando}` : f === P.desde ? `El\u00a0primer\u00a0día, ${cuando}` : cuando, alto: f === P.desde && !hoy ? 0 : altitud(x.sats, esc) };
}
function rotula(p, m) {
  p.firstElementChild.textContent = m.dice;
  p.lastElementChild.textContent = `${entero(m.sats)} sats`;
  p.style.setProperty('--n', String(entero(m.sats).length));
}
/** El tirador: a qué parte del ancho va la raya. A su izquierda, el otro día; a su derecha, hoy. */
function coloca() {
  const v = Number(rango.value);
  ventana.style.setProperty('--x', `${v}%`);
  // El rótulo de un día que ya no se ve se retira.
  ventana.toggleAttribute('data-sin-antes', v < 14);
  ventana.toggleAttribute('data-sin-hoy', v > 86);
  rango.setAttribute('aria-valuetext', v === 0 ? 'Solo hoy' : v === 100 ? `Solo el ${fechaLarga(cual)}` : `${v} % del ${fechaLarga(cual)} y ${100 - v} % de hoy`);
}
/** Las dos fotos, desde la misma cámara. La de hoy solo se repite si cambia el tamaño. */
function retrata(otraVez = false) {
  if (!valle) return false;
  const id = ++pedido, valida = () => id === pedido && valle && ventana.open;
  const h = window.libroCielo.hora(), m = momento(cual), hoy = hoyDelValle();
  const dia = m.hoy ? hoy : { ...otroDia(cual, h), pueblo: puebloDe(cual) };
  // Se mide al copiar. Si cambia el tamaño durante la espera, la primera foto ya tendrá las medidas nuevas.
  const pinta = () => {
    if (!valida()) return false;
    const { clientWidth: an, clientHeight: al } = ventana, k = Math.min(devicePixelRatio || 1, 2, Math.sqrt(8.3e6 / (an * al))), talla = `${Math.round(an * k)}x${Math.round(al * k)}`;
    const foto = (papel, op) => {
      [papel.width, papel.height] = talla.split('x').map(Number);
      valle.postal(papel.getContext('2d', { alpha: false }), op);
    };
    if (otraVez || talla !== hecho) {
      valle.mide();
      foto(ahora, { dia: hoy, alto: momento(P.hoy).alto, hoy: true });
      hecho = talla;
    }
    foto(antes, { dia, alto: m.alto, hoy: m.hoy });
    ventana.dataset.lista = '';
    return true;
  };
  reintenta.hidden = true;
  const espera = valle.preparaPostal?.(hoy, dia);
  if (!espera) return pinta();
  delete ventana.dataset.lista;
  return espera.then(pinta, () => {
    if (valida()) {
      de('.sr').textContent = 'No se pudieron cargar los adornos para la foto.';
      reintenta.hidden = false;
    }
    return false;
  });
}
reintenta.addEventListener('click', () => { de('.sr').textContent = ''; coloca(); retrata(); fecha.focus(); });
function elige(f) {
  cual = f;
  fecha.value = f;
  primero.hidden = f === P.desde;
  rotula(de('.ay-izq'), momento(f));
  coloca();
}
fecha.addEventListener('change', () => {
  // Fuera de los días del libro no hay nada que ver: se queda en el más cercano.
  const f = fecha.value ? (fecha.value < P.desde ? P.desde : fecha.value > P.hoy ? P.hoy : fecha.value) : cual;
  if (f === cual) { fecha.value = f; return; }
  elige(f);
  retrata();
  const m = momento(f);
  de('.sr').textContent = `${m.dice}: ${entero(m.sats)} sats.`;
});
primero.addEventListener('click', () => { elige(P.desde); retrata(); fecha.focus(); });
rango.addEventListener('input', () => { delete ventana.dataset.llega; coloca(); });
de('.ay-cerrar').addEventListener('click', () => ventana.close());
ventana.addEventListener('close', () => {
  pedido++;
  cancelAnimationFrame(mide);
  reintenta.hidden = true;
  delete ventana.dataset.lista;
  delete ventana.dataset.llega;
  clearTimeout(desliza);
  clearTimeout(termina);
  for (const c of [antes, ahora]) c.width = c.height = 1; // dos fotos del tamaño de la pantalla pesan: no se quedan guardadas
  hecho = '';
  if (!valle) return;
  const v = valle;
  valle = null;
  v.alHoy(hoyDelValle());
  mudar(null);
});
let mide = 0, desliza = 0, termina = 0;
new ResizeObserver(() => { if (hecho) { cancelAnimationFrame(mide); mide = requestAnimationFrame(() => retrata()); } }).observe(ventana);

/** Abre la ventana. Dice si pudo: sin el valle en 3D no hay nada que retratar. */
export function abrir() {
  P = peliculaAscenso(R.items, R.camino, hoyISO());
  if (ventana.open || !P || P.dias < 1) return false;
  ventana.showModal();
  valle = mudar({ marco, quieto: true, pie: () => Math.max(0, innerHeight - de('.ay-barra').getBoundingClientRect().top) + 12, margen: () => [de('.ay-dias').getBoundingClientRect().bottom + 16, 18], alApagar: () => { valle = null; ventana.close(); } });
  if (!valle) { ventana.close(); return false; }
  [fecha.min, fecha.max] = [P.desde, P.hoy];
  ventana.querySelector('.ay-barra span').textContent = vozLibro() ? 'Comparar el libro de hoy con' : 'Comparar hoy con';
  rotula(de('.ay-der'), momento(P.hoy));
  rango.value = '50';
  elige(P.desde);
  // Primero se ve entero el otro día; después la raya se corre a la mitad. Con menos movimiento, ya está a la mitad.
  if (!reducido()) ventana.style.setProperty('--x', '100%');
  const abre = ++pedido;
  requestAnimationFrame(() => setTimeout(async () => {
    if (abre !== pedido || !valle || !ventana.open) return;
    if (!(await retrata(true)) || reducido()) return;
    ventana.dataset.llega = '';
    desliza = window.setTimeout(() => { if (ventana.dataset.llega !== undefined) coloca(); }, 900);
    termina = window.setTimeout(() => { delete ventana.dataset.llega; }, 2400);
  }, 0));
  return true;
}
