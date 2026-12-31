// (441, 499) El valle en 3D es el de siempre donde hay tarjeta gráfica; el dibujo queda de respaldo. En «Tu cuenta», Apariencia, se cambia en
// este aparato, y `?valle=3d` o `?valle=2d` valen para una sola visita. La elección y la tarjeta las mira efectos.js, antes de pintar.
const CLAVE = 'libro.tresd', raiz = document.documentElement;
let puesto = window.libroEfectos.valleElegido();
const pide = (n) => { const url = new URL(n, import.meta.url); url.search = new URL(import.meta.url).search; return import(url.href); };

export const tresD = () => puesto === '3d' || (puesto !== '2d' && window.libroEfectos.tarjeta());
/** Antes de montar, si nadie lo pidió a mano: la tarjeta de ayer puede no estar hoy (un navegador que apagó la aceleración). */
export const sigueLaTarjeta = () => puesto === '3d' || (puesto !== '2d' && window.libroEfectos.tarjeta(true));
/** (656) En el reino, donde no está el valle en 3D se queda su foto, con lo de cada libro encima (foto-fija.js); en el valle de siempre, el dibujo. */
function miraFoto() {
  if (!window.libroEfectos.conFoto) return;
  if (raiz.hasAttribute('data-tresd')) delete raiz.dataset.fija;
  else if (!('fija' in raiz.dataset)) raiz.dataset.fija = raiz.dataset.espera3d = '';
  if ('fija' in raiz.dataset && !raiz.hasAttribute('data-solo-paisaje')) pide('./foto-fija.js').catch(() => {});
}
/** (499) Se acabó de esperar: con el valle ya puesto, la foto se queda debajo mientras él aparece; si no se pudo, se ve al momento lo que toque sin él. */
export function yaNoEspera(puestoYa) {
  if (window.libroEfectos.conFoto && !raiz.hasAttribute('data-tresd')) { miraFoto(); return; }
  if (!('espera3d' in raiz.dataset)) return;
  if (puestoYa && raiz.hasAttribute('data-tresd')) setTimeout(() => delete raiz.dataset.espera3d, 1200);
  else delete raiz.dataset.espera3d;
}
// El valle se fue (a su ventanita, porque se apagó) o llegó.
new MutationObserver(miraFoto).observe(raiz, { attributeFilter: ['data-tresd'] });
window.addEventListener('libro:tresd-listo', ({ detail }) => yaNoEspera(detail));
window.addEventListener('efectos', ({ detail }) => { if (detail !== 'todos' && !raiz.hasAttribute('data-tresd')) yaNoEspera(false); });
/** (495) Lo que se prestan la tele (tv.js) y el valle en 3D (tele-3d.js), sin que uno baje al otro: cómo llevar la cámara a un lugar.
 * (680) Y el letrero del prado, con el vuelo de la compra (tv-letrero.js dice qué se lee; tele-3d.js, cómo).
 * @type {{ alCambiar: (() => void) | null, letrero: any, claro: (() => string | null) | null, cielo?: ((...caja: number[]) => boolean | null) | null, compra: ((q: { antes: number, alSalir: () => void, alLlegar: (donde: { lado: number, cielo: boolean }) => void, alVolver: () => void }) => boolean) | null, meta: ((q: { alLlegar: () => void, alVolver: () => void }) => boolean) | null, reparte: ((alColgar: () => void) => boolean) | null, carta: (() => (() => void) | null) | null, ir: ((lugar: string, calma?: number) => void) | null, historia?: (() => boolean) | null, pasa?: ((n: number) => void) | null, crece: boolean, quieta: boolean, turno: ((marco: { vuelta: number, faltaMs: number }) => boolean) | null, atardece: (() => boolean) | null, pasado: { doce: () => number, dia: () => any } | null }} `turno`: el programa que toca en vivo, si lo hay (802); `historia`: los recuerdos seguidos, y `pasa`, las flechas mientras se ven (809); `pasado`: el día y los segundos desde las doce que se ven mientras tanto; `crece`: la montaña se está rehaciendo más alta y lo de antes sigue a la vista; `quieta`: se está pasando de una a otra, y el letrero no cambia (687). */
export const tele = { crece: false, quieta: false, alCambiar: null, letrero: null, claro: null, compra: null, meta: null, reparte: null, carta: null, ir: null, turno: null, atardece: null, pasado: null };
/** (506) El valle se ajusta solo a cada aparato (valle3d/fuente/ajuste.js). El nivel que le fue bien se recuerda aquí, para no empezar otra vez desde
 * arriba: 0 es todo. */
const CALIDAD = 'libro.calidad';
export const calidad = {
  get nivel() { try { return Number(localStorage.getItem(CALIDAD)) || 0; } catch { return 0; } },
  alAjustar(n) {
    try {
      if (n) localStorage.setItem(CALIDAD, String(n));
      else localStorage.removeItem(CALIDAD);
    } catch { /* se ajustará otra vez la próxima visita */ }
  },
};
/** (521) El paseo al guardar una compra: la hoja lo pide antes de pintar y el valle, si puede, lo toma y va a la orilla (paisaje-3d.js). `antes`, una promesa:
 * espera al recibo y si se pulsó «Anotar» cede el paso a la siguiente compra. Devuelve cuándo llega «Tú», cuándo se puede avisar de lo anotado y cuándo se vuelve, con
 * lo que se vio allá; o `null`: entonces sube como siempre.
 * @type {{ pide: ((antes?: Promise<boolean>) => { llega: Promise<any>, avisa: Promise<any>, acaba: Promise<boolean> } | null) | null }} */
export const paseo = { pide: null };
/** (519) La orilla con el valle en 3D: paisaje-3d.js dice cuál es el valle (o nada, si el lienzo está en otra parte) y orilla-viva.js, que se pide al
 * ir, qué colocar en cada cuadro y qué hacer si el 3D se apaga estando allá.
 * @type {{ valle: () => any, pinta: (() => void) | null, seFue: (() => void) | null }} */
export const orilla3d = { valle: () => null, pinta: null, seFue: null };
/** (511) Quién sube contigo: lo elige cada aparato en «Equipo» y no es un dato del libro. */
const COMPANERO = 'libro.companero', SUBEN = ['perro', 'gato', 'buho'];
export function companero() { try { const q = localStorage.getItem(COMPANERO) ?? ''; return SUBEN.includes(q) ? q : ''; } catch { return ''; } }
export function fijarCompanero(quien) {
  try {
    if (quien) localStorage.setItem(COMPANERO, quien);
    else localStorage.removeItem(COMPANERO);
  } catch { /* vale hasta recargar */ }
  window.dispatchEvent(new CustomEvent('libro:companero', { detail: quien }));
}
/** Pide el módulo del 3D si toca: pesa, así que quien no lo usa no lo baja. */
export function pedirTresD() {
  if ('fija' in raiz.dataset) miraFoto();
  if (!tresD()) return;
  pide('./paisaje-3d.js').then(() => { pide('./a-solas.js').catch(() => {}); }).catch(() => window.dispatchEvent(new CustomEvent('libro:tresd-listo', { detail: false })));
}
export function fijarTresD(si) {
  puesto = si ? '3d' : '2d';
  try { localStorage.setItem(CLAVE, puesto); } catch { /* vale para esta visita */ }
  pedirTresD();
  window.dispatchEvent(new Event('libro:tresd'));
}

// (465) El valle a solas: a los cuatro minutos sin tocar nada, se van los menús (a-solas.js). Viene encendido con el 3D; `libro.solas` guarda
// «0» si se apagó, u otros minutos.
const SOLAS = 'libro.solas';
let minutos = 4;
try { const n = Number.parseFloat(localStorage.getItem(SOLAS)); if (n >= 0 && n <= 60) minutos = n; } catch { /* sin almacenamiento: como viene */ }
/** Los milisegundos que espera, o 0 si está apagado. */
export const esperaSolas = () => minutos * 60_000;
export function fijarSolas(si) {
  minutos = si ? 4 : 0;
  try {
    if (si) localStorage.removeItem(SOLAS);
    else localStorage.setItem(SOLAS, '0');
  } catch { /* vale para esta visita */ }
  window.dispatchEvent(new Event('libro:solas'));
}
/** (519) Va a la orilla. Sus mandos se bajan la primera vez que se va. @param {HTMLElement | null} [desde] ahí vuelve el foco @param {any} [op] */
export async function irALaOrilla(desde = null, op = {}) {
  const url = new URL('./orilla-viva.js', import.meta.url);
  url.search = new URL(import.meta.url).search;
  return (await import(url.href)).abrirOrilla(desde, op);
}
