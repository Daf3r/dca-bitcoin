// 452 · Los ositos sueltos de la interfaz (avisos, listas vacías, cartas, mantenimiento…): retratos de los osos del valle en 3D. Cada uno es
// un <svg> con su foto, así entra igual en una tarjeta que dentro de otro dibujo. Salen de `valle3d/retratos.mjs` (docs/campamentos/452).
// El ancho de cada retrato para 360 de alto; después, los de sus variantes. El ancho cambia porque el gorro cuenta en el alto.
const RETRATOS = {
  lee: { ancho: 243, navidad: 209, cumple: 192, sueno: 335 }, mochila: { ancho: 316 }, sobre: { ancho: 256 },
  saludan: { ancho: 582, navidad: 513, cumple: 471 }, confundido: { ancho: 315, navidad: 315, cumple: 296 },
  duerme: { ancho: 337, navidad: 319, cumple: 300 }, duermen: { ancho: 374, navidad: 374, cumple: 374 },
  celebra: { ancho: 321, navidad: 284, cumple: 261 }, sella: { ancho: 311, navidad: 273, cumple: 250 },
  cobija: { ancho: 283, navidad: 248 }, farolero: { ancho: 280, navidad: 248 }, invita: { ancho: 287, navidad: 253 },
  puppy: { ancho: 233 }, // (735) el cachorrito, con el uniforme de su mapa
  peque: { ancho: 342 }, // (768) el hermano más chico
};
/** Los nombres, en el orden de la guía. */
export const NOMBRES_OSITOS = Object.keys(RETRATOS);

function foto(nombre) {
  const url = new URL(`./oso-${nombre}.webp`, import.meta.url);
  url.search = new URL(import.meta.url).search;
  return url.href;
}
/**
 * Un osito decorativo. `tam`: el alto en px; `cumple`: con el gorrito de cumpleaños; `navidad`: para un dibujo de otra fecha. De madrugada el que lee se duerme sobre su libro y en
 * Navidad se abrigan (`cielo.js` pone `data-sueno` y `data-navidad`). `pie` = [x, y]: dentro de otro dibujo, el punto del suelo donde se para.
 * Un nombre que no existe no dibuja nada. @param {string} nombre @param {{ tam?: number, cumple?: boolean, navidad?: boolean, pie?: [number, number] }} [como]
 */
export function osito(nombre, { tam = 96, cumple = false, navidad, pie } = {}) {
  const r = RETRATOS[nombre];
  if (!r) return '';
  const hoy = globalThis.document?.documentElement.dataset ?? {};
  const v = cumple && r.cumple ? 'cumple' : 'sueno' in hoy && r.sueno ? 'sueno' : (navidad ?? 'navidad' in hoy) && r.navidad ? 'navidad' : '';
  const ancho = v ? r[v] : r.ancho, w = Math.round((tam * ancho) / 360);
  return `<svg class="oso-ilu oso-foto oso-pose-${nombre}"${v ? ` data-lleva="${v}"` : ''} viewBox="0 0 ${ancho} 360" ${pie ? `x="${pie[0] - w / 2}" y="${pie[1] - tam}" ` : ''}width="${w}" height="${tam}" aria-hidden="true" focusable="false"><image href="${foto(v ? `${nombre}-${v}` : nombre)}" width="${ancho}" height="360"/></svg>`;
}
