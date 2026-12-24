// Juego de iconos propio (campamento 6, idea 33): un solo trazo (2 px, puntas redondas, `currentColor`) para todo. Los dibujos
// viven como <symbol> en el sprite de index.html (`#i-…`); aquí solo se arma el <svg> que los usa.
import { foto } from './foto.js';
import { pasoDeTalla } from './calculos-portada.js'; // el módulo pequeño: iconos.js va en el arranque

export const ICONOS = ['cordillera', 'columnas', 'bitacora', 'flujos', 'sumar', 'traslado', 'externo', 'rayo', 'monedas', 'billetera', 'exchange', 'fecha', 'copiar', 'campana', 'lapiz', 'sube', 'baja', 'zopilote', 'bocina', 'libro', 'reproducir', 'pausa', 'campanario', 'cima-alcanzada'];

/** `<svg class="ico">` que apunta al símbolo del sprite; decorativo (lo que importa va en el texto de al lado). */
export const ico = (nombre) => `<svg class="ico" aria-hidden="true" focusable="false"><use href="#i-${nombre}"/></svg>`;

// Color y avatar por persona (idea 157): la inicial sobre un círculo de uno de 36 tonos que sale del nombre (siempre el mismo).
// Los tonos son clases (`av-0`…`av-35`) porque el CSP no deja `style` en línea; el CSS fija luminosidad baja para que la
// inicial blanca llegue a 4.5:1 con cualquier tono (lo comprueba `test_lib`).
export function tonoPersona(nombre) {
  let h = 5381;
  for (const c of String(nombre ?? '')) h = ((h * 33) ^ c.codePointAt(0)) >>> 0;
  return h % 36;
}
export const inicialPersona = (nombre) => ([...String(nombre ?? '').trim()][0] ?? '?').toUpperCase();
/** Avatar de una persona; sin nombre real (el servidor o «alguien») queda gris. `grande` es para «Tu cuenta». */
export function avatar(nombre, { neutro = false, grande = false } = {}) {
  const cls = `avatar ${neutro ? 'av-n' : `av-${tonoPersona(nombre)}`}${grande ? ' grande' : ''}`;
  return `<span class="${cls}" aria-hidden="true">${neutro ? '·' : inicialPersona(nombre).replace(/[<>&"]/g, '')}</span>`;
}

// Ilustraciones de los estados vacíos (idea 34): dibujos pequeños en el estilo de la montaña, con el mismo trazo. En la de la montaña,
// al pie y a la derecha, un osito sentado (campamento 25: los de la cumbre), en el mismo trazo.
const ILU = {
  montana: '<path d="M4 48 19 23l8 12 6-8 15 21z"/><path d="M19 23v-9l10 4-10 4"/><path d="M2 52h60"/>'
    + '<circle cx="54" cy="40.5" r="4.4"/><path d="M50.6 37.4a1.5 1.5 0 1 1 1.6-1.9M57.4 37.4a1.5 1.5 0 1 0-1.6-1.9"/><path d="M49.2 52c-.6-4.4 1.4-7.4 4.8-7.4s5.4 3 4.8 7.4"/><path d="M53.2 41.6h1.6"/>',
  grafico: '<path d="M8 8v44h48"/><path d="M14 40l12-12 9 7 17-19" stroke-dasharray="3 4"/><circle cx="52" cy="16" r="2.5"/>',
  traslado: '<rect x="5" y="22" width="20" height="20" rx="4"/><rect x="39" y="22" width="20" height="20" rx="4"/><path d="M28 28h8m-3-3 3 3-3 3M36 38h-8m3-3-3 3 3 3"/>',
};
export const ilustracion = (nombre) => `<svg class="ilu" viewBox="0 0 64 64" aria-hidden="true" focusable="false">${ILU[nombre] ?? ''}</svg>`;

// Las medallas (487): oro y esmalte cuando se ganan, madera a medio tallar mientras tanto. Salen de valle3d/medallas.mjs. El pico es de las
// compras y los dos pinos, del tiempo; la cinta cambia con el grado. El dorso lleva a los tres de la montaña y el año, que se escribe aquí.
const grado = (tipo, valor) => (tipo === 'compras' ? (valor >= 100 ? 3 : valor >= 50 ? 2 : 1) : valor >= 36 ? 3 : valor >= 12 ? 2 : 1);
export function medalla({ tipo, valor, ganada, fecha, avance = 0 }, reverso = false) {
  const letra = tipo === 'compras' ? 'c' : 't', cls = `med ${tipo}`;
  if (!ganada) return foto(`tallada-${letra}${valor}`, [288, 288], `${cls} bloq talla-${pasoDeTalla(avance)}`);
  if (reverso) return foto(`dorso-${letra}${grado(tipo, valor)}`, [288, 354], cls, '', `<g class="med-sello"><text x="145" y="181" text-anchor="middle">${Number(fecha.slice(0, 4))}</text></g>`);
  return foto(`medalla-${letra}${valor}`, [288, 354], cls);
}
