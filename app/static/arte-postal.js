// El álbum de Historia. La ilustración recibe únicamente año y mes. No se
// inyectan en ella importes, comentarios, identificadores ni nombres.
import { foto } from './foto.js';

// Una estampa de latón para las cuatro estaciones, compartida con la Sala.
// La luz, el vapor y los gestos siguen perteneciendo a la lámina animada.

// El pie del tronco coincide con la base del mes. La copa crece hasta
// el valor que asigna el álbum. Un mes vacío se queda sin árbol.
export function abeto(mes) {
  const cintas = mes === 12 ? `<path d="M18 19Q27 26 37 21M13 33Q27 41 43 35M9 47Q26 57 47 49" fill="none" stroke="#ffa549" stroke-width="2.8"/>
    <path fill="#fff0a6" d="M22 20h4v5h-4ZM28 34h4v5h-4ZM13 47h4v5h-4ZM39 49h4v5h-4Z"/>` : '';
  return `<svg viewBox="0 0 56 70" focusable="false" aria-hidden="true" preserveAspectRatio="none">
    <path fill="#975331" d="M24 49H32L33 69H23Z"/>
    <path fill="#eda863" d="M28 56H32L33 68H28Z"/>
    <path fill="var(--abeto)" stroke="var(--abeto)" stroke-linejoin="round" d="M28 1L13 23L19 21L7 39L15 36L1 56L13 53L8 61Q28 54 46 62L43 54L55 58L40 37L49 41L37 21L44 24Z"/>
    <path fill="var(--fresca)" d="M28 1L44 24L34 18L49 41L37 35L54 58L37 48L46 62L28 53Z"/>
    <path fill="#053341" opacity=".4" d="M28 2L24 17L30 14L37 20L28 18L20 27L24 21L14 23ZM15 35L28 27L39 35L28 32L15 42L17 36L7 39ZM3 55L28 40L43 51L29 46L21 56L22 50Z"/>
    <path fill="var(--brote)" d="M28 1L39 17L28 10L18 17ZM28 22L44 36L28 27L18 32ZM31 36L39 44L28 40L16 44Z"/>
    ${cintas}
  </svg>`;
}

/** Los tres cronistas: cómo se guarda cada uno en el aparato y cuál de los ositos es. */
export const CRONISTAS = { grande: 'guia', chico: 'chiquitin', mameluco: 'camisita' };
const cual = (quien) => (Object.hasOwn(CRONISTAS, quien) ? quien : 'grande');

/** La cara del cronista, con el pañuelo de quien lo contiene (`data-panuelo`). */
export const retratoCronista = (quien) => `<i class="cr-retrato" data-quien="${cual(quien)}" aria-hidden="true"><b class="cr-tira"></b></i>`;

// La portada del álbum: la plaza en 3D según la época del mes y, en la mesa, el cronista en su tira de cinco cuadros
// (valle3d/retratos.mjs): 0 escribe, 1 parpadea, 2 y 3 la mano a cada lado del renglón, 4 levanta la vista.
export function postal(_anio, mes, quien = 'grande') {
  const epoca = mes === 12 ? 'noche' : mes >= 9 ? 'tarde' : mes >= 5 ? 'lluvia' : 'oro';
  return `<div class="po-lamina" data-epoca="${epoca}" data-quien="${cual(quien)}" aria-hidden="true">
    ${foto(`album-${epoca}`, [960, 512], '', '', `<defs><radialGradient id="po-farol"><stop stop-color="#ffe9a8" stop-opacity=".8"/><stop offset=".4" stop-color="#ffc75a" stop-opacity=".3"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient></defs>
    <circle class="po-llama" cx="128" cy="416" r="88" fill="url(#po-farol)"/>
    <path class="po-vapor" d="M484 412q-8-12 0-23t0-24M504 410q8-13 0-25t2-21" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`)}
    <i class="po-escribe"><b class="cr-tira"></b></i>
  </div>`;
}

/** 191 · 462 · Las tres postales de la familia a la orilla de la laguna, en 3D: floración, arcoíris y luciérnagas. Son fijas,
 * independientes del año, las iniciales y los saldos. La que se guarda es la misma foto (postal-llegada.js: conBorde). */
export const postalFamiliar = (motivo) => foto(`familia-${motivo}`, [1680, 896], 'po-foto', '', '');

// Los tres ositos bajo el maquilishuat en flor, en 3D. De la copa cuelgan hasta ocho iniciales: las letras las escribe anuario.js con
// textContent.
export function arbolFamiliar(n) {
  const ramas = [[112, 66], [166, 60], [68, 80], [206, 82], [138, 96], [92, 42], [188, 38], [142, 30]];
  const petalo = (x, y, c, clase = '') => `<path class="an-petalo${clase}" fill="${c}" d="M${x} ${y}q-7-3-3-6 4-2 6 1 2 4-3 5Z"/>`;
  return foto('arbol', [414, 232], 'an-maquilishuat', '', `<g class="an-iniciales">${ramas.slice(0, n).map(([x, y]) => `<g transform="translate(${x} ${y})">
    <path stroke="#8a2f4c" stroke-width="1.6" d="M0-24V0"/>
    <circle cy="3" r="17" fill="#8a2f4c" opacity=".45"/><circle r="17" fill="#fff3d6" stroke="#e9a230" stroke-width="2.4"/>
    <text y="5.5" text-anchor="middle"></text>
  </g>`).join('')}</g>${petalo(72, 122, '#ff9cc0')}${petalo(214, 118, '#ffb9d2', ' an-petalo-d')}`);
}

// (498) «Las cumbres del año»: un cerro en 3D por mes, sobre el llano. El anuario es un libro impreso: siempre es de día. La altura de cada
// uno la pone anuario.js por CSSOM, con la escala de los puntos: la base al 75 % y el mes más alto al 20 %. Loma, cerro o pico nevado, según lo
// que midan. Los años anteriores dejan rastro en el mismo sitio: hasta tres cabañas y cinco pares de pinos.
export function relieveAnual(alturas, anteriores) {
  const montes = alturas.map((a, i) => `<i${a > 0 ? ` data-monte="${a >= 0.55 ? 'pico' : a >= 0.2 ? 'cerro' : 'loma'}-${i % 2 ? 'a' : 'b'}"` : ''}></i>`).join('');
  const pinos = Array.from({ length: 2 * Math.min(5, anteriores) }, (_, i) => `<i class="an-pino" data-pino="${i % 3}"></i>`).join('');
  return `<div class="an-montes">${montes}</div>${pinos}${'<i class="an-casa"></i>'.repeat(Math.min(3, anteriores))}`;
}

/** El árbol de cada aniversario, en 3D: maquilishuat, izote, bálsamo y ceiba, por turnos. */
export const brote = (edad) => `<svg class="an-brota de-${(edad - 1) % 4}" viewBox="0 0 90 90" aria-hidden="true" focusable="false"></svg>`;

// (457) «Dos años en el valle»: la misma foto de día y de noche, con el refugio en su etapa, y delante un pino por cada mes con compras. Los
// pinos son fotos sueltas (`foto-pino-*.webp`) para que su altura siga a los sats; a un mes sin compras le toca una piedra.
/** Una foto de la app con la versión de este módulo. @param {string} cual */
const enlace = (cual) => { const u = new URL(`./foto-${cual}.webp`, import.meta.url); u.search = new URL(import.meta.url).search; return u.href; };
/** Los doce sitios en la lámina de 720 × 330: qué foto va en cada mes y su caja. @param {{ ultima?: string, sats: number }[]} meses @param {number} tope @param {boolean} noche */
export function pinosDelAnio(meses, tope, noche) {
  return meses.map((mes, i) => {
    const k = mes.ultima ? (36 + 60 * mes.sats / tope) / 100 : .62, an = 80 * (k * .5 + .3), al = 118 * k, x = 30 + i * 60;
    return { cual: `pino-${!mes.ultima ? 4 : i === 11 ? 3 : i % 3}-${noche ? 'noche' : 'dia'}`, x: x - an / 2, y: 308 - al * 114 / 118, an, al, pie: x, vive: Boolean(mes.ultima) };
  });
}
/** @param {{ ultima?: string, sats: number }[]} meses @param {number} tope @param {number} fase @param {boolean} noche */
export function panoramaBosque(meses, tope, fase, noche) {
  const n = (v) => v.toFixed(1), luces = [[88, 252], [206, 226], [262, 262], [338, 238], [402, 266], [606, 262], [668, 240]];
  return `<svg class="db-lamina" viewBox="0 0 720 330" aria-hidden="true" focusable="false">
    <defs><radialGradient id="db-sombra-${noche ? 'n' : 'd'}"><stop stop-color="#0b2b2a" stop-opacity=".55"/><stop offset="1" stop-color="#0b2b2a" stop-opacity="0"/></radialGradient></defs>
    <rect width="720" height="330" fill="${noche ? '#24435a' : '#8fbf62'}"/>
    <image href="${enlace(`bosque-${fase}-${noche ? 'noche' : 'dia'}`)}" width="720" height="330"/>
    ${pinosDelAnio(meses, tope, noche).map((q) => `<ellipse cx="${q.pie + 4}" cy="309" rx="${n(q.an * (q.vive ? .5 : .3))}" ry="${q.vive ? 6 : 3}" fill="url(#db-sombra-${noche ? 'n' : 'd'})"/>
      <image ${q.vive ? 'class="db-pino" ' : ''}href="${enlace(q.cual)}" x="${n(q.x)}" y="${n(q.y)}" width="${n(q.an)}" height="${n(q.al)}" preserveAspectRatio="none"/>`).join('')}
    ${noche ? `<g class="db-luces">${luces.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${7 - i % 3}" fill="#d9ff8a" opacity=".2"/><circle cx="${x}" cy="${y}" r="${1.7 - i % 3 * .3}" fill="#fbffc0"/>`).join('')}</g>` : ''}
  </svg>`;
}
