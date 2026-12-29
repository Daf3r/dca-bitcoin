// (603) La foto del día: cada día el fotógrafo del pueblo le toma una a la plaza, siempre desde el mismo sitio, y aquí se pasan las hojas. No se
// guarda ninguna: la fecha dice a qué hora la tomó, y el valle en 3D la vuelve a sacar, igual en todos los aparatos. El módulo se pide al abrir.
import { avisar } from './avisar.js';
import { MOMENTOS, otroDia } from './dia-3d.js';
import { puebloDe } from './el-pueblo.js';
import { R } from './estado.js';
import { altitud, diaDeFecha, diaPelicula, escalaMontana, fechaLarga, hoyISO, peliculaAscenso, sumarDias } from './lib.js';
import { conAmbiente } from './movimiento.js';
import { hoyDelValle, mudar } from './paisaje-3d.js';
import { diasDelAnio, enFecha, enNumero, fotoDe, relojDe } from './viaje.js';

const ventana = document.createElement('dialog');
ventana.id = 'd-foto-dia';
ventana.setAttribute('aria-labelledby', 'fd-t');
ventana.innerHTML = `<div class="dt-cab"><h2 id="fd-t">La foto del día</h2><button type="button" class="cerrar">Cerrar</button></div>
  <div class="fd-valle" aria-hidden="true"></div>
  <figure class="fd-hoja"><div class="fd-papel" role="img" aria-labelledby="fd-que fd-cuando"><canvas></canvas><canvas></canvas></div>
    <figcaption><b id="fd-que"></b><span id="fd-cuando"></span></figcaption></figure>
  <div class="fd-pasa"><button type="button" class="dh-paso ant" aria-label="El día anterior"></button>
    <label><span class="sr">Ir a un día</span><input type="date" class="fd-fecha" required></label>
    <button type="button" class="dh-paso sig" aria-label="El día siguiente"></button></div>
  <div class="fd-anio"><input type="range" class="fd-rango" step="1" aria-label="Día del año"><div class="fd-meses" aria-hidden="true">${['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'].map((m) => `<span>${m}</span>`).join('')}</div></div>
  <div class="fd-pie"><button type="button" class="secundario fd-corre"></button><button type="button" class="enlace fd-guarda">Guardar esta foto</button></div>
  <p class="fd-dice" role="status"></p>`;
document.body.append(ventana);

const de = (q) => /** @type {any} */ (ventana.querySelector(q)), papeles = /** @type {HTMLCanvasElement[]} */ ([...ventana.querySelectorAll('canvas')]);
const ant = de('.ant'), sig = de('.sig'), fecha = de('.fd-fecha'), rango = de('.fd-rango'), corre = de('.fd-corre'), dice = de('.fd-dice');
/** Al correr el año se pasa una hoja por semana, cada poco menos de un segundo: un año en tres cuartos de minuto. */
const SEMANA = 7, CADA = 850;
const reintenta = Object.assign(document.createElement('button'), { type: 'button', className: 'enlace fd-reintenta', textContent: 'Reintentar la foto' });
let P = null, valle = null, cual = '', ultima = '', arriba = 0, corriendo = 0, pide = 0, puesta = null, pedido = 0;

function toma(f) {
  const id = ++pedido, valida = () => id === pedido && valle && ventana.open && f === cual;
  const { h, m, t } = fotoDe(f, valle.momentoDe), alto = altitud(diaPelicula(P, diaDeFecha(P, f)).sats, escalaMontana(R.sats, 3));
  const dia = { ...otroDia(f, h), pueblo: puebloDe(f) };
  const pinta = () => {
    if (!valida()) return false;
    const papel = papeles[1 - arriba], an = Math.round(Math.min(1500, Math.max(720, de('.fd-papel').clientWidth * Math.min(2, devicePixelRatio || 1))));
    if (papel.width !== an) { papel.width = an; papel.height = Math.round((an * 2) / 3); }
    puesta = { dia, alto, h, t };
    valle.fotoDelDia(papel.getContext('2d', { alpha: false }), puesta);
    papeles[arriba].removeAttribute('data-ver');
    papel.setAttribute('data-ver', '');
    arriba = 1 - arriba;
    de('#fd-que').textContent = m ? MOMENTOS[m][0] : 'La plaza al caer la tarde';
    de('#fd-cuando').textContent = `${fechaLarga(f)}, ${relojDe(h).replaceAll(' ', '\u00a0')}`;
    if (corriendo) programaPaso();
    return true;
  };
  puesta = null;
  reintenta.remove();
  const espera = valle.preparaPostal?.(dia);
  if (!espera) return pinta();
  de('.fd-hoja').setAttribute('aria-busy', 'true');
  return espera.then(() => {
    if (valida()) de('.fd-hoja').removeAttribute('aria-busy');
    return pinta();
  }, () => {
    if (valida()) {
      de('.fd-hoja').removeAttribute('aria-busy');
      para();
      dice.textContent = 'No se pudieron cargar los adornos para la foto.';
      de('.fd-pie').append(reintenta);
    }
    return false;
  });
}
reintenta.addEventListener('click', () => { ve(cual); fecha.focus(); });
/**
 * (604) Con el ratón encima, o con el dedo puesto, la foto se mueve: el agua corre, el humo sube y alguien parpadea. Es el valle de ese día, que sigue
 * desde donde se quedó; al quitarlo vuelve a ser la foto.
 */
let viva = 0, antes = 0;
function respira(ahora) {
  viva = requestAnimationFrame(respira);
  // Treinta veces por segundo bastan. Mientras se pasan las hojas, manda la hoja nueva.
  if (!valle || !puesta || corriendo || ahora - antes < 30) return;
  const sigue = Math.min(0.1, (ahora - antes) / 1000);
  antes = ahora;
  puesta.t += sigue;
  valle.fotoDelDia(papeles[arriba].getContext('2d', { alpha: false }), { ...puesta, sigue });
}
function anima() { if (!viva && puesta && conAmbiente()) { antes = performance.now(); viva = requestAnimationFrame(respira); } }
function aquieta() { if (!viva) return; cancelAnimationFrame(viva); viva = 0; if (valle && puesta && !corriendo && !pide) toma(cual); }
/** Va a un día, dentro de los que hay. */
function ve(f) {
  if (!valle) return;
  pedido++;
  de('.fd-hoja').removeAttribute('aria-busy');
  puesta = null;
  if (reintenta.isConnected) { reintenta.remove(); dice.textContent = ''; }
  cual = f < P.desde ? P.desde : f > ultima ? ultima : f;
  const a = Number(cual.slice(0, 4));
  fecha.value = cual;
  ant.disabled = cual === P.desde;
  sig.disabled = cual === ultima;
  rango.min = '1';
  rango.max = String(diasDelAnio(a));
  rango.value = String(enNumero(cual));
  rango.setAttribute('aria-valuetext', fechaLarga(cual));
  // Al arrastrar, un solo retrato por cuadro: el último día al que se llegó.
  cancelAnimationFrame(pide);
  pide = requestAnimationFrame(() => { pide = 0; if (valle) toma(cual); });
}
function para() {
  clearTimeout(corriendo);
  corriendo = 0;
  corre.textContent = 'Pasar las hojas';
}
// Los 850 ms cuentan desde que se ve la foto. Mientras llega un taller o se dibuja la plaza, la hoja sigue abierta.
function programaPaso() {
  clearTimeout(corriendo);
  corriendo = window.setTimeout(() => {
    if (document.hidden) { programaPaso(); return; }
    if (!puesta) return; // al terminar de copiar se pone el reloj otra vez
    ve(sumarDias(cual, SEMANA));
    if (cual >= ultima) para();
  }, CADA);
}
corre.addEventListener('click', () => {
  if (corriendo) { para(); return; }
  // Desde el último día se empieza un año atrás.
  if (cual >= ultima) ve(sumarDias(ultima, -52 * SEMANA));
  corre.textContent = 'Parar aquí';
  programaPaso();
});
const pasa = (n) => { para(); ve(sumarDias(cual, n)); };
ant.addEventListener('click', () => pasa(-1));
sig.addEventListener('click', () => pasa(1));
fecha.addEventListener('change', () => { para(); ve(fecha.value || cual); });
rango.addEventListener('input', () => { para(); ve(enFecha(Number(cual.slice(0, 4)), Number(rango.value))); });
de('.fd-guarda').addEventListener('click', async () => {
  para();
  const f = cual;
  if (!valle) return;
  if (viva) aquieta();
  // (711) Si se acaba de pasar la hoja, la foto de ese día todavía no está tomada: se guardaría la anterior con esta fecha.
  if (pide || !puesta) {
    cancelAnimationFrame(pide);
    pide = 0;
    const lista = toma(f);
    if (lista !== true && !(await lista)) return;
  }
  papeles[arriba].toBlob((b) => {
    if (!b) { avisar('No se pudo guardar la foto.', null, true); return; }
    const url = URL.createObjectURL(b), a = Object.assign(document.createElement('a'), { href: url, download: `foto-del-dia-${f}.jpg` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 20_000);
    dice.textContent = 'Foto guardada.';
  }, 'image/jpeg', 0.93);
});
// Se pasa la hoja también con el dedo.
let x0 = null;
de('.fd-papel').addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') anima(); });
de('.fd-papel').addEventListener('pointerleave', () => aquieta());
de('.fd-papel').addEventListener('pointercancel', () => { x0 = null; aquieta(); });
de('.fd-papel').addEventListener('pointerdown', (e) => { x0 = e.clientX; if (e.pointerType !== 'mouse') anima(); });
de('.fd-papel').addEventListener('pointerup', (e) => { const d = x0 === null ? 0 : e.clientX - x0; x0 = null; if (Math.abs(d) > 40) { const b = d > 0 ? ant : sig; if (!b.disabled) b.click(); } });
de('.cerrar').addEventListener('click', () => ventana.close());
ventana.addEventListener('click', (e) => { if (e.target === ventana) ventana.close(); });
ventana.addEventListener('close', () => {
  pedido++;
  de('.fd-hoja').removeAttribute('aria-busy');
  reintenta.remove();
  para();
  cancelAnimationFrame(pide);
  pide = 0;
  cancelAnimationFrame(viva);
  viva = 0;
  puesta = null;
  for (const c of papeles) { c.width = c.height = 1; c.removeAttribute('data-ver'); }
  if (!valle) return;
  const v = valle;
  valle = null;
  v.alHoy(hoyDelValle());
  mudar(null);
});

/** Abre el álbum por la última foto. Dice si pudo: sin el valle en 3D no hay con qué sacarlas. */
export function abrir() {
  P = peliculaAscenso(R.items, R.camino, hoyISO());
  if (ventana.open || !P) return false;
  ventana.showModal();
  valle = mudar({ marco: de('.fd-valle'), quieto: true, pie: () => 0, margen: () => [0, 0], alApagar: () => { valle = null; ventana.close(); } });
  if (!valle) { ventana.close(); return false; }
  // La de hoy se toma a su hora; hasta entonces, la última es la de ayer.
  const hoy = hoyISO(), q = fotoDe(hoy, valle.momentoDe), espera = window.libroCielo.hora() < q.h;
  ultima = espera && P.desde < hoy ? sumarDias(hoy, -1) : hoy;
  dice.textContent = espera && P.desde < hoy ? `La de hoy la toma el fotógrafo a las ${relojDe(q.h)}` : '';
  [fecha.min, fecha.max] = [P.desde, ultima];
  corre.hidden = P.desde > sumarDias(ultima, -SEMANA);
  para();
  ve(ultima);
  return true;
}
