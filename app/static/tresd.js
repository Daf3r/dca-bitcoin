// (Campamento 441) El valle en 3D es una elección de este aparato («Tu cuenta», Apariencia). `?valle=3d` lo prueba en una sola visita.
const CLAVE = 'libro.tresd';
let puesto = new URLSearchParams(location.search).get('valle');
if (puesto === null) try { puesto = localStorage.getItem(CLAVE); } catch { /* sin almacenamiento: el dibujo de siempre */ }

export const tresD = () => puesto === '3d';
/** (495) Lo que se prestan la tele (tv.js) y el valle en 3D (tele-3d.js), sin que uno baje al otro: qué no se puede tapar, cómo volver a colocar y cómo llevar la cámara a un lugar.
 * @type {{ estorbos: ((base: DOMRect) => { duros: any[], suaves: any[], pueblo: any, lago: any, sobre: (r: any) => boolean } | null) | null, colocar: (() => void) | null, ir: ((lugar: string, calma?: number) => void) | null }} */
export const tele = { estorbos: null, colocar: null, ir: null };
/** Pide el módulo del 3D si se eligió: pesa, así que quien no lo usa no lo baja. */
export function pedirTresD() {
  if (!tresD()) return;
  const pide = (n) => { const url = new URL(n, import.meta.url); url.search = new URL(import.meta.url).search; return import(url.href); };
  pide('./paisaje-3d.js').then(() => { pide('./a-solas.js').catch(() => {}); }).catch(() => window.dispatchEvent(new CustomEvent('libro:tresd-listo', { detail: false })));
}
export function fijarTresD(si) {
  puesto = si ? '3d' : '';
  try {
    if (si) localStorage.setItem(CLAVE, '3d');
    else localStorage.removeItem(CLAVE);
  } catch { /* vale para esta visita */ }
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
