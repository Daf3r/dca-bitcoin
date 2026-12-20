// Juego de iconos propio (campamento 6, idea 33): un solo trazo (2 px, puntas redondas, `currentColor`) para todo. Los dibujos
// viven como <symbol> en el sprite de index.html (`#i-…`); aquí solo se arma el <svg> que los usa. No importa nada de la app.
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

// Dos insignias de esmalte. El pico identifica las compras y los dos
// abetos el tiempo. Los relieves comparten el SVG con la cifra legible.
// El cuño de la familia distingue el camino recorrido del tiempo en el bosque.
function reversoMedalla(compras, anio) {
  const sello = compras
    ? '<path d="M16 28L25 18 29 22 36 13 49 28H39L35 23 32 28Z"/><path fill="var(--med-luz)" d="M30 22L36 13 42 21 36 19 34 22Z"/><circle cx="25" cy="14" r="3"/>'
    : '<path d="M32 10L24 19H27L20 26H29V29H35V26H44L37 19H40Z"/><circle cx="20" cy="18" r="2"/><circle cx="44" cy="18" r="2"/>';
  return `<g class="med-sello" fill="var(--med-oscuro)">${sello}
    <path d="M24 44L29 45 32 43 35 45 40 44 32 49Z"/>
    <text class="med-n m4" x="32" y="40" text-anchor="middle">${Number(anio)}</text>
  </g>`;
}
export function medalla({ tipo, valor, ganada, fecha }, reverso = false) {
  const txt = tipo === 'compras' ? String(valor) : valor < 12 ? `${valor}m` : `${valor / 12}a`;
  const grabado = tipo === 'compras'
    ? 'M17 24L26 14 29 18 35 10 47 24 36 19 35 16 31 22 26 19Z'
    : 'M16 23L23 15H20L26 8 32 15H29L35 23H28V25H24V23ZM33 22L38 17H36L41 11 46 17H44L49 22H43V24H39V22Z';
  // Los picos de compras llevan canto acuñado. El bosque tiene ocho facetas.
  const borde = tipo === 'compras' ? 'M32 2a28 28 0 1 1 0 56a28 28 0 1 1 0-56Z'
    : 'M21 2H43L60 19V41L43 58H21L4 41V19Z';
  const grado = tipo === 'compras' ? (valor >= 100 ? 3 : valor >= 50 ? 2 : 1)
    : (valor >= 36 ? 3 : valor >= 12 ? 2 : 1);
  return `<svg class="med ${tipo}${ganada ? '' : ' bloq'}" data-grado="${grado}" viewBox="0 0 64 76" aria-hidden="true" focusable="false">
    <path class="med-cinta" d="M17 42 4 71l13-4 7 8 10-31ZM47 42l13 29-13-4-7 8-10-31Z"/>
    <path class="med-franja" d="M18 46 8 70l3-1 10-22ZM46 46l10 24-3-1-10-22Z"/>
    <path fill="var(--med-oscuro)" opacity=".4" d="m13 51 13 16 6-21 6 21 13-16Z"/>
    <path d="${borde}" transform="translate(0 2.6)" fill="var(--med-oscuro)"/>
    <path class="med-disco" d="${borde}"/>
    <path fill="var(--med-oro)" d="M6 28Q8 56 32 57T58 24Q45 41 29 37L13 24Z"/>
    <path class="med-brillo" d="M6 26 11 14 21 6 33 3 46 7 54 16 31 13 17 21Z"/>
    <circle cx="32" cy="30" r="25.5" fill="none" stroke="var(--med-luz)" stroke-width="1.9" stroke-dasharray="1.6 3.4"/>
    <circle class="med-aro" cx="32" cy="30" r="22.5"/>
    <path fill="var(--med-luz)" opacity=".68" d="M12 26A21 21 0 0 1 48 17L17 43Q10 35 12 26Z"/>
    <path fill="var(--med-oro)" opacity=".45" d="M13 38Q34 52 52 26A20 20 0 0 1 13 38Z"/>
    <circle cx="32" cy="30" r="21" fill="none" stroke="var(--med-luz)" stroke-width=".8"/>
    <path fill="var(--med-oscuro)" d="M12 28l2-3 2 3-2 3ZM48 28l2-3 2 3-2 3Z"/>
    ${reverso ? reversoMedalla(tipo === 'compras', fecha.slice(0, 4)) : `<path class="med-grabado" d="${grabado}M25 45H29L32 43 35 45H39L32 49Z"/>
    <text class="med-n${txt.length >= 4 ? ' m4' : ''}" x="32" y="40" text-anchor="middle">${txt}</text>`}
  </svg>`;
}
