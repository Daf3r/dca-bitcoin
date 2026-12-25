// (522) La postal de una llegada: se abre en Historia desde cada lugar visitado y desde cada etapa de la línea del tiempo. La postal y la película parten del
// mismo día, aunque después una venta haya bajado el saldo. Se pide al abrir la primera.
import { lugarDeParada } from './arte-paradas.js';
import { $, R, rutaCercana } from './estado.js';
import { entero, fechaHablada, primerasLlegadas, textoMeta } from './lib.js';
import { album } from './orilla.js';
import { abrirPelicula, hayPelicula } from './pelicula.js';
import { dibujarPostal } from './postal-llegada.js';
import { alIrse } from './ventanas.js';

const ventana = document.createElement('dialog');
ventana.id = 'd-llegada';
ventana.setAttribute('aria-labelledby', 'll-t');
ventana.innerHTML = `<div class="an-cab"><h2 id="ll-t">Postal de la llegada</h2>
    <button type="button" id="ll-cerrar" aria-label="Cerrar postal" autofocus><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M6 18 18 6"/></svg></button></div>
  <div id="ll-hoja">
    <div class="ru-controles">
      <button type="button" id="ll-ant" aria-label="Llegada anterior"></button>
      <div id="ll-dia" aria-live="polite" aria-atomic="true"><strong></strong><span></span></div>
      <button type="button" id="ll-sig" aria-label="Siguiente llegada"></button>
    </div>
    <div id="ll-lamina"></div>
    <p id="ll-cruces"></p>
    <div class="ll-compartir">
      <label><input id="ll-incluir" type="checkbox"> Añadir meta y fecha a la postal</label>
      <button type="button" id="ll-guardar" class="secundario">Guardar PNG</button>
    </div>
    <p id="ll-error" role="alert" hidden></p>
    <button type="button" id="ll-ver" class="enlace" hidden>Ver ese día en la película</button>
  </div>`;
document.body.append(ventana);
const lamina = $('ll-lamina'), incluir = $('ll-incluir'), [nombre, fecha] = $('ll-dia').children;

/** Las llegadas que se recorren con las flechas, de la más antigua a la más reciente. @type {any[]} */
let dias = [];
let i = 0, deLugares = false, origen = /** @type {HTMLElement | null} */ (null), suya = '';
const meta = (dia) => textoMeta(dia.etapas.at(-1));
const leer = () => (deLugares ? album(rutaCercana()).map((p) => ({ fecha: p.fecha, etapas: [p.m], parada: p })) : primerasLlegadas(R.items));

function ver(k) {
  const dia = dias[k], lugar = dia.parada && lugarDeParada(dia.parada);
  i = k;
  nombre.textContent = lugar?.nombre ?? meta(dia);
  fecha.textContent = `${lugar ? `${meta(dia)} · ` : ''}${fechaHablada(dia.fecha)}`;
  $('ll-ant').disabled = !k;
  $('ll-sig').disabled = k === dias.length - 1;
  $('ll-cruces').hidden = Boolean(lugar);
  if (!lugar) {
    const metas = dia.etapas.map((m) => textoMeta(m));
    $('ll-cruces').textContent = `${metas.length === 1 ? 'Una etapa nueva.' : `${metas.length} etapas nuevas · ${metas.join(' · ')}.`} Saldo al cierre de ese día · ${entero(dia.cierre)} sats.`;
  }
  estampar();
}
function estampar() {
  const dia = dias[i], lienzo = lamina.querySelector('canvas') ?? document.createElement('canvas'), lugar = dia.parada ? lugarDeParada(dia.parada) : null;
  const etiqueta = incluir.checked ? meta(dia) : '', cuando = incluir.checked ? fechaHablada(dia.fecha) : '';
  lienzo.setAttribute('role', 'img');
  lienzo.setAttribute('aria-label', `${lugar ? 'Postal con los tres osos saludando al llegar.' : 'Postal del valle con su montaña.'} ${lugar?.nombre ?? ''} ${etiqueta} ${cuando}`.trim());
  // Mientras llega la foto no hay nada que guardar.
  lienzo.setAttribute('aria-busy', 'true');
  $('ll-guardar').disabled = true;
  $('ll-error').hidden = true;
  dibujarPostal(lienzo, dia.parada?.orden ?? i, etiqueta, cuando, lugar).then((lista) => {
    if (!lista || !lienzo.isConnected) return;
    lienzo.removeAttribute('aria-busy');
    $('ll-guardar').disabled = false;
  }, () => { if (lienzo.isConnected) falla('No se pudo traer la foto. Elige otra llegada o vuelve a intentarlo.'); });
  if (!lienzo.isConnected) lamina.append(lienzo);
}
function falla(texto) {
  $('ll-error').textContent = texto;
  $('ll-error').hidden = false;
}

/** @param {HTMLElement} desde quien la abrió: ahí vuelve el foco. Su `data-postal` dice cuál es (los sats de la etapa o de la parada).
 * @param {boolean} [lugares] si es de los lugares del paseo o de las etapas de la montaña */
export function abrirLlegada(desde, lugares = false) {
  if (ventana.open) return;
  deLugares = lugares;
  dias = leer();
  const m = Number(desde.dataset.postal), k = dias.findIndex((d) => d.etapas.includes(m));
  if (k < 0) return;
  origen = desde;
  suya = desde.dataset.postal;
  $('ll-ver').hidden = !hayPelicula();
  ventana.showModal();
  $('ll-hoja').scrollTop = 0;
  ver(k);
}
ventana.addEventListener('close', () => {
  alIrse(ventana, () => {
    lamina.replaceChildren();
    incluir.checked = false; // los datos se añaden cada vez, a propósito
  });
  // Si Historia se volvió a escribir mientras tanto, el botón es otro.
  (origen?.isConnected ? origen : /** @type {HTMLElement | null} */ (document.querySelector(`#historia [data-postal="${suya}"]`)))?.focus({ preventScroll: true });
  origen = null;
});
document.addEventListener('libro:tramo', () => {
  if (!ventana.open) return;
  const previa = dias[i], nuevos = leer(), k = nuevos.findIndex((d) => d.fecha === previa.fecha && d.etapas.at(-1) === previa.etapas.at(-1) && d.cierre === previa.cierre);
  if (nuevos.length === dias.length && k === i) return;
  dias = nuevos;
  if (dias.length) ver(k < 0 ? dias.length - 1 : k); else ventana.close();
});
$('ll-cerrar').addEventListener('click', () => ventana.close());
for (const [id, n, otra] of /** @type {[string, number, string][]} */ ([['ll-ant', -1, 'll-sig'], ['ll-sig', 1, 'll-ant']])) {
  $(id).addEventListener('click', () => {
    ver(i + n);
    if ($(id).disabled) $(otra).focus({ preventScroll: true });
  });
}
incluir.addEventListener('change', estampar);
$('ll-ver').addEventListener('click', () => abrirPelicula({ fecha: dias[i].fecha, desde: $('ll-ver') }));
$('ll-guardar').addEventListener('click', async () => {
  const lienzo = lamina.querySelector('canvas'), dia = dias[i], detalle = incluir.checked;
  if (!lienzo) return;
  try {
    const png = await new Promise((resolver) => { lienzo.toBlob(resolver, 'image/png'); });
    if (!lienzo.isConnected || dias[i] !== dia || detalle !== incluir.checked) return;
    if (!png) throw new Error();
    const a = document.createElement('a');
    a.download = 'postal-del-valle.png';
    a.href = URL.createObjectURL(png);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  } catch {
    falla('No se pudo guardar la postal. Intenta de nuevo.');
  }
});
