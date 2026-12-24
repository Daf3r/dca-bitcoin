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

// La cabecera del pliego (496): un cerro nevado del valle entre dos filetes. Está visible incluso con la edición cerrada.
export const cabeceraDiario = '<span class="dia-sierra" aria-hidden="true"><i></i></span>';
