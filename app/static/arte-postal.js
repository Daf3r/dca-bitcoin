// El álbum de Historia. La ilustración recibe únicamente año y mes. No se
// inyectan en ella importes, comentarios, identificadores ni nombres.
import { foto } from './foto.js';

// Pinares por plano. Un único trazo por arboleda, con huecos para el lago.
function arboleda(inicio, fin, suelo, altura, paso, semilla) {
  let d = '';
  for (let x = inicio; x <= fin; x += paso) {
    const h = Math.round(altura * (0.54 + 0.45 * Math.sin(x * 5 + semilla) ** 2));
    const y = Math.round(suelo(x)), a = Math.max(2, Math.round(h * 0.17));
    d += `M${x} ${y - h}l${a} ${Math.round(h * 0.52)}h-${Math.ceil(a / 2)}L${x + a + 1} ${y}H${x - a - 1}L${x - 1} ${y - Math.round(h * 0.48)}h-${a}Z`;
  }
  return d;
}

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
 * independientes del año, las iniciales y los saldos. La que se guarda es la misma foto (postal-llegada.js: laFamilia). */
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

// La misma escala vertical en todos los meses del año. La línea de las
// cumbres va del 75 % (cero) al 20 % (máximo). La orilla no altera la escala.
export function relieveAnual(alturas, anteriores) {
  const n = alturas.length;
  const y = (i) => (i < 0 || i >= n) ? 150 : Math.round(150 - 110 * alturas[i]);
  const lado = 360 / n;
  let caras = '', luz = '', nieve = '', silueta = '', estrias = '';
  const collado = (i) => Math.round(150 - (150 - Math.max(y(i), y(i + 1))) * (.56 + .16 * Math.cos(i * 2.04)));
  for (let i = 0; i < n; i++) {
    const x = Math.round(lado * (i * 2 + 1)), cima = y(i);
    const pie = Math.round(cima + (150 - cima) * (.44 + .13 * Math.sin(i * 4)));
    const a = Math.round(x - lado), b = Math.round(x + lado);
    const izq = collado(i - 1), der = collado(i);
    silueta += `L${a} ${izq} ${x} ${cima} ${b} ${der}`;
    const pliegue = Math.round(x - lado * (.29 + .2 * Math.sin(i * 2)));
    const cola = Math.round(x + lado * (.51 + .35 * Math.cos(i * 3)));
    caras += `M${x} ${cima}L${b} ${der} ${cola} 150H${x - 9}L${pliegue} ${pie}Z`;
    luz += `M${a} ${izq}L${x} ${cima} ${pliegue} ${pie} ${pliegue - 4} ${Math.round((150 + pie) / 2)} ${a + 3} 150Z`;
    estrias += `M${x} ${cima}L${x + 4} ${pie} ${cola - 4} 150 ${x + 2} 150 ${pliegue + 3} ${pie}Z`;
    if (cima < 92) {
      const d = Math.min(14, lado * .37), l = Math.round(cima + (izq - cima) * d / lado);
      const r = Math.round(cima + (der - cima) * d / lado);
      nieve += `M${x - d} ${l}L${x} ${cima} ${x + d} ${r} ${x + 4} ${r - 5} ${x - 3} ${l + 2} ${x - 5} ${l - 5}Z`;
    }
  }
  // Las compras de años anteriores dejan rastro en el mismo sitio al volver
  // al libro. Se acota el detalle en primer plano en historiales muy largos.
  const casas = [[592, 164, 1], [124, 171, .84], [633, 168, .69]].slice(0, anteriores)
    .map(([x, h, k]) => `<g transform="translate(${x} ${h}) scale(${k})">
      <path fill="#703e35" d="M-22 0V-15L-7-27 9-16H23V0Z"/>
      <path fill="#ffd699" d="M-21-15L-7-27 7-15V0H-21Z"/>
      <path fill="#bd5740" d="M-27-14-7-32H13L30-14H5L-7-26-21-14Z"/>
      <path fill="#f79558" d="M-7-32H13L30-14H11Z"/>
      <path fill="#633630" d="M-11 0V-12H-3V0ZM-7-36H-2V-30H-7Z"/>
      <path fill="#ffe392" d="M11-11H18V-5H11Z"/>
    </g>`).join('');
  const bosque = arboleda(0, 57 + Math.min(5, anteriores) * 29, (x) => 161 + x / 10, 29, 11, 17)
    + arboleda(682 - Math.min(5, anteriores) * 32, 723, (x) => 162 + (720 - x) / 12, 31, 10, 11);
  const puente = anteriores >= 2 ? `<path fill="#823f31" d="M288 185Q349 150 410 185V190H393Q349 165 305 190H288Z"/>
    <path fill="none" stroke="#ffc386" stroke-width="3" d="M288 184Q349 148 410 184M293 181V170M319 171V160M349 168V157M379 171V160M405 181V170M286 173Q349 139 412 173"/>` : '';
  return `<svg viewBox="0 0 720 200" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path class="an-nube" fill="#fff1ce" opacity=".69" d="M60 39Q80 32 97 34Q111 16 131 31Q151 28 171 39ZM460 61Q486 54 505 55Q528 32 548 50Q576 47 598 61Z"/>
    <path fill="#d38b77" opacity=".69" d="M0 97L73 66 105 85 138 64 154 72 222 49 261 84 307 67 363 91 414 54 477 84 503 78 590 51 609 61 626 55 720 99V155H0Z"/>
    <path fill="#a97879" d="M0 67L80 105 130 77 163 88 203 76 272 106 309 76 350 94 445 66 499 97 558 73 607 81 676 58 720 79V152H0Z"/>
    <path fill="#7c7282" d="M0 96L136 123 200 103 295 137 436 95 519 117 665 81 720 109V158H0Z"/>
    <path fill="#3b8386" d="M0 150${silueta}V154H0Z"/>
    <path fill="#f6b272" d="${luz}"/>
    <path fill="#245666" d="${caras}"/>
    <path fill="#1c445a" d="${estrias}"/>
    <path fill="#fff3c7" d="${nieve}"/>
    <path fill="none" stroke="#fff2c9" stroke-width="2" d="M0 150${silueta}"/>
    <path fill="#518977" d="M0 153Q124 135 212 155T400 153T589 155T720 152V200H0Z"/>
    <path fill="#88bcac" d="M256 156Q283 153 403 157L318 162L442 176L354 198H166L340 173L294 162L366 157Z"/>
    <path fill="#ffdd97" d="M294 159H360L314 161ZM337 173H394L364 176ZM295 180H363L346 183ZM261 191H356L300 195Z"/>
    <path fill="#195356" d="M0 152Q158 150 326 189L276 200H0ZM720 151Q519 153 354 193L322 200H720Z${bosque}"/>
    ${casas}${puente}
    <path fill="#103e44" d="M0 167Q135 155 280 200H0ZM720 166Q569 149 388 200H720Z"/>
  </svg>`;
}

// Pequeñas láminas botánicas. Todas las formas caben en la misma vitrina.
export function brote(edad) {
  const i=(edad-1)%4;
  const follaje=['#d65776','#43845e','#276c58','#337959'][i];
  const luz=['#ffacac','#b5d272','#86bc65','#74bb63'][i];
  const copas=[[26,32,15],[47,30,17],[61,38,13],[37,19,13],[51,16,10]];
  const rama=i===3?'M35 68L41 49L42 27H46L48 48L58 68L45 62Z':'M39 68L43 22L47 22L49 68Z';
  const mata=i===1?`<path fill="#24634a" d="M42 66L12 43L37 52L20 26L43 49L45 29L49 49L69 24L56 52L76 44L51 66Z"/>
    <path fill="#f7fff0" d="${Array.from({length:5},(_,j)=>`M45 ${6+j*6}q${j+6} 1 9 9l-8-3-7 3Z`).join('')}"/>`:
    `<path fill="#653f32" d="${rama}M45 50L26 31L42 42L62 26L45 52Z"/>
    ${copas.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${follaje}"/>
      <circle cx="${x-2}" cy="${y-3}" r="${r*.78}" fill="${luz}"/>`).join('')}
    <path fill="#fff6c1" d="M22 26l3-4 3 5-3 2ZM36 13l3-2 2 3-3 2ZM55 33l4-3 1 5-4 1Z"/>`;
  return `<svg viewBox="0 0 90 78" aria-hidden="true" focusable="false">
    <circle fill="#ffdf92" cx="64" cy="19" r="13"/>
    <path fill="#408877" d="M3 63Q33 49 84 63L66 71H18Z"/>
    <g class="an-brota">${mata}</g><path fill="#98bf54" d="M17 66l13 2-6-9 12 9 8-2 10 2 13-9-3 8 8-2-11 7H27Z"/>
  </svg>`;
}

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
