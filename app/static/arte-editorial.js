// Imprenta del valle. Los dibujos no reciben ningún texto del libro. Las tres
// piezas coexisten en la página, cada una con su propia plancha de colores.
import { foto } from './foto.js';

// El certificado se imprime: la foto va como imagen del dibujo y no como fondo, que el papel no lleva.
const panorama = new URL('./foto-cert.webp', import.meta.url);
panorama.search = new URL(import.meta.url).search;
export const frisoDiploma = () => `<image class="ed-oso" href="${panorama.pathname}${panorama.search}" x="20" y="20" width="440" height="82" preserveAspectRatio="xMidYMid slice" clip-path="url(#c-cielo)"/>
  <rect class="c-marco-foto" x="20" y="20" width="440" height="82" rx="6"/>`;

/** La foto de la cabecera del comprobante: el guía con su moneda, el guía que despide o el cartero con la carta. */
export const billete = (tipo) => foto(`recibo-${tipo === 'venta' || tipo === 'traslado' ? tipo : 'compra'}`, [360, 104], 'ed-oso');

// El sendero de la foto (443), proyectado con la misma cámara con que se tomó.
const senda = [[264.5,184.6],[272.1,165.8],[273.8,162.7],[277.9,159.6],[285.1,156.2],[296.1,152.5],[306.4,146.4],[294.2,141],[263.8,140.1],[209.5,135],[185.9,131.9],[177.3,128.9],[197,119.5],[233.1,109.3],[238.9,106.7],[238.7,101.8],[233.3,98.3],[203.9,95.5],[192.2,93.1],[186.8,90.3],[184.9,86.5],[213,75.8],[217.6,73.4],[218.8,70.9],[216.1,69.1],[209,67.3],[205,65.3],[201,62.2],[191.9,59.7],[189.7,58.5],[188.8,56.5],[192.2,50.8],[198.1,42.4]];
/** Lo subido, en naranja sobre el camino, y «Tú» donde va. La posición sigue la longitud recorrida. */
function camino(altitud) {
  const largos = senda.slice(1).map(([x, y], i) => Math.hypot(x - senda[i][0], y - senda[i][1]));
  let resto = Math.max(0, Math.min(1, altitud)) * largos.reduce((a, b) => a + b, 0), d = `M${senda[0]}`;
  for (const [i, largo] of largos.entries()) {
    const fin = resto <= largo || i === largos.length - 1, t = fin ? Math.min(1, resto / largo) : 1;
    const [x, y] = senda[i].map((v, j) => +(v + (senda[i + 1][j] - v) * t).toFixed(1));
    d += `L${x} ${y}`;
    if (fin) return `<path d="${d}" stroke="#7a3510" stroke-width="5.4" opacity=".55"/><path d="${d}" stroke="#ffb13d" stroke-width="3.2"/>
      <circle class="ed-luces" cx="${x}" cy="${y}" r="13" fill="#ffc24a" opacity=".55"/><circle class="dm-yo" cx="${x}" cy="${y}" r="6" fill="#ff7125" stroke="#fff8dd" stroke-width="3"/>`;
    resto -= largo;
  }
  return '';
}

export function portada(altitud, completa = true) {
  const via = `<g stroke-linecap="round" stroke-linejoin="round" fill="none">${camino(altitud)}</g>`;
  // Plegada, la silueta ya muestra el avance y reserva el alto exacto de la foto.
  if (!completa) return `<svg viewBox="0 0 320 199" aria-hidden="true" focusable="false">
    <path fill="#8fd0d3" d="M0 0h320v199H0Z"/><path fill="#6b8f96" d="m112 112 70-54 18-30 24 30 26 34 70 26v81H0v-60Z"/><path fill="#4f8f5c" d="M0 118q120-26 320-14v95H0Z"/>${via}</svg>`;
  return foto('diario', [320, 199], 'ed-oso', '', via);
}

// Viñetas del día en el Diario y de los dos extremos de una obra.
export function vineta(momento) {
  const noche=momento==='noche', lluvia=momento==='lluvia', tarde=momento==='tarde';
  const [cielo,agua,sierra]=noche?['#2a375f','#6985aa','#485582']:lluvia?['#7aa9af','#99d2c4','#548681']
    :tarde?['#f0a371','#efbd82','#966579']:['#87cdc1','#addec6','#609797'];
  return `<svg viewBox="0 0 230 82" aria-hidden="true" focusable="false">
    <path d="M0 0h230v82H0Z" fill="${cielo}"/>
    <circle cx="${tarde?140:83}" cy="31" r="26" opacity=".28" fill="#fff3c3"/>
    <circle cx="${tarde?140:83}" cy="31" r="19" fill="#ffe692"/>
    ${noche?'<path fill="#2a375f" d="M79 7a18 18 0 0 0 24 22V7Z"/><path fill="#ffefc2" d="M31 8l2 6 5 1-5 1-2 6-1-6-6-1 6-1Zm114 9 1 4 5 1-5 1-1 5-1-5-5-1 5-1Z"/>':
    `<path fill="${lluvia?'#dce8dd':'#fff4cf'}" d="M6 29q7-10 18-8 6-11 19-6 9-3 16 6 12-1 17 8Zm148-12q4-6 16-6 10-14 22-5 10-1 19 11Z"/>`}
    <path fill="${sierra}" d="M0 43 28 31 66 43 107 13 131 34 149 23 201 40 230 27v44H0Z"/>
    <path fill="#fff2c7" d="m83 31 24-18 24 21-20-10-4 6-5-7Zm53 0 13-8 14 5-14-1-4 5-3-3Z"/>
    <path fill="#275661" d="M0 40Q44 31 87 50l49-2q70-22 94-9v28H0Z"/>
    <path fill="${agua}" d="M0 51h230v31H0Z"/>
    <path stroke="#fff9cb" stroke-width="1.6" d="M69 55h37m-28 4h12m31 0h37m-24-4h23m-43 10h21M80 68h23"/>
    <path fill="#133e48" d="M0 23 14 49l-6-2 12 13 7-23 8 18-4-2 10 9 31 4-20 3 31 13H0Zm230 1-18 33-8-20-7 21q-12-10-52 9l24 2-46 13h107Z"/>
    <path fill="#c35938" d="M140 67l21-27 21 24-13 5Z"/><path fill="#ffc05b" d="m132 70 17-27h14l-16 27Z"/>
    <path fill="#fff3a8" d="m157 66 7-16 11 15Z"/>
    <path stroke="#e8f0dc" stroke-width="1.4" fill="none" stroke-linecap="round" d="M186 55q7-5 1-9t5-7"/>
    <path fill="#ff994e" d="M181 64q-3-6 4-10l-1 4 5-4q7 11-8 10"/>
    ${lluvia?'<path stroke="#fff9ed" stroke-width="1.4" d="M28 28l-4 7m16-5-5 9m14-8-4 7m136-20-3 6m14-5-4 8m13-9-4 6"/>':''}
  </svg>`;
}

// Grabado del pliego. Está visible incluso con la edición cerrada.
export const cabeceraDiario = `<svg class="dia-sierra" viewBox="0 0 410 62" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="ed-vista" x2="0" y2="1">
      <stop stop-color="#55ada5"/><stop offset="1" stop-color="#10737a"/>
    </linearGradient>
    <linearGradient id="ed-alba" x2="0" y2=".85">
      <stop stop-color="#ffe396"/><stop offset="1" stop-color="#f2793d"/>
    </linearGradient>
    <path id="ed-pino" d="m0 0-5 11 3-1-5 10 4-1-6 9 8-1v4h2v-4l8 1-6-9 4 1-5-10 3 1Z"/>
  </defs>
  <g class="dia-astro">
    <path fill="none" stroke="currentColor" stroke-linecap="round" d="M226 2v8m-12-7 3 9m-13-4 6 8m27-13-2 8m15-3-7 8m17 1-12 6m17 3-14 3m18 6h-17"/>
    <circle cx="226" cy="36" r="22" fill="url(#ed-alba)"/>
    <path fill="#fff2b6" opacity=".65" d="M206 28q13-5 26-1l13 1-21 1zM212 33h33l-20 3z"/>
  </g>
  <path class="dia-luna" fill="#ffe9a7" d="M235 9a19 19 0 1 0 14 30 21 21 0 0 1-14-30Zm19 5 1 5 5 1-5 1-1 5-1-5-5-1 5-1Z"/>
  <path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" d="M12 52h386M40 57h121m82 0h127M87 37h38l7-4h16m130 1h20l6 3h21M137 13q5-1 9 4 4-6 10-6m-30 10q4 0 6 3 3-4 7-4"/>
  <path fill="#697c8a" d="m56 51 46-15 12 6 34-18 15 7 27-24 40 32 24-14 19 9 14-7 56 24Z"/>
  <path fill="url(#ed-vista)" d="m75 51 66-20 12 4 38-30 28 29 14-3 15 11 12-6 37 15Z"/>
  <path fill="#13424e" d="m140 51 33-19 18-27-8 26 10-9 9 20 8-8 18 12 18-4 64 9Zm-52 0 45-12 17 3-14 2-16 7Z"/>
  <path fill="#fff4cf" d="m155 33 36-28 28 29-21-15 6 11-14-16-10 13 3-9-12 11 4-7Zm77 8 22-16 13 8-13-3-7 6 2-4Z"/>
  <path fill="#feac51" d="m191 5 28 29-14-8-8-11ZM93 48l48-17 11 4-13-1Z"/>
  <path fill="#5ac2bc" d="m180 47 50-3-21 4 30 3-36 5 23 3-21 2-21-4 37-6-25-2Z"/>
  <g fill="#133f43" stroke="#7fcabc" stroke-width=".46">
    <use href="#ed-pino" transform="translate(59 24) scale(.9)"/>
    <use href="#ed-pino" transform="translate(73 15) scale(1.19)"/>
    <use href="#ed-pino" transform="translate(85 29) scale(.72)"/>
    <use href="#ed-pino" transform="translate(311 23) scale(.92)"/>
    <use href="#ed-pino" transform="translate(328 12) scale(1.27)"/>
    <use href="#ed-pino" transform="translate(342 26) scale(.82)"/>
  </g>
  <path fill="#ffe2a0" d="M275 50V39l9-11 11 11v11Z"/>
  <path fill="#bb6035" d="M294 39h13v11h-13z"/>
  <path fill="#e98845" d="m272 39 12-13h15l12 14h-18l-9-10-8 10Z"/>
  <path fill="#143a42" d="M282 50v-9h5v9m10-20v-7h4v11"/>
  <path fill="none" stroke="#fff0bc" stroke-width="1.5" d="M298 43h5v3h-5Zm1-23c3-7-12-4-7-12"/>
  <path fill="currentColor" d="m28 35 2 5 5 1-5 2-2 5-2-5-5-2 5-1Zm353-5 2 7 7 2-7 2-2 7-2-7-7-2 7-2Z"/>
</svg>`;
