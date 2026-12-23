// La foto del mapa de metas: el valle en 3D con su sendero apagado y, encima, el mismo sendero encendido, recortado por donde va el libro
// (`valle3d/postales.mjs`, tomas `foto-ruta-…`). Las cifras, las fechas y la fracción recorrida viven en HTML.
import { bandera } from './arte-cumbres.js';
import { dibujoParada } from './arte-paradas.js';

// Por dónde pasa el sendero en la foto: el centro y los dos bordes, en milésimas del ancho y del alto. Sale de `traza` (postales.mjs).
const SENDERO = [
  [297, 860, 255, 851, 346, 871], [362, 845, 321, 837, 409, 854], [417, 832, 377, 826, 462, 840], [464, 821, 425, 815, 506, 827],
  [508, 808, 478, 802, 543, 815], [555, 792, 527, 787, 586, 797], [604, 772, 592, 768, 618, 776], [649, 735, 611, 734, 691, 736],
  [635, 704, 599, 704, 668, 704], [607, 707, 572, 707, 640, 707], [580, 708, 551, 708, 607, 708], [547, 701, 522, 701, 571, 702],
  [520, 697, 492, 696, 546, 697], [496, 694, 470, 693, 520, 695], [469, 687, 448, 686, 489, 688], [443, 679, 421, 678, 465, 680],
  [421, 672, 397, 671, 444, 674], [408, 658, 380, 658, 436, 658], [466, 602, 472, 607, 459, 597], [487, 589, 486, 594, 489, 583],
  [509, 577, 505, 583, 513, 571], [531, 565, 528, 571, 533, 558], [552, 552, 549, 559, 556, 545], [574, 540, 569, 547, 579, 532],
  [593, 524, 573, 530, 614, 517], [597, 496, 571, 496, 623, 496], [586, 476, 571, 469, 601, 483], [571, 472, 552, 467, 590, 477],
  [560, 473, 539, 469, 581, 477], [550, 474, 530, 470, 570, 478], [540, 474, 521, 469, 558, 478], [529, 472, 511, 466, 546, 477],
  [517, 468, 501, 462, 532, 474], [504, 462, 493, 454, 514, 469], [491, 447, 474, 442, 508, 452], [490, 427, 471, 430, 509, 423],
  [497, 422, 480, 426, 515, 417], [506, 420, 491, 426, 521, 414], [545, 389, 555, 397, 535, 381], [559, 376, 553, 386, 566, 365],
  [569, 372, 553, 378, 585, 365], [581, 363, 578, 373, 584, 352], [594, 348, 588, 359, 601, 337], [600, 334, 581, 335, 619, 333],
  [596, 325, 579, 321, 612, 329], [589, 322, 573, 318, 604, 326], [582, 319, 567, 313, 596, 324], [573, 309, 569, 298, 577, 319],
  [563, 292, 553, 283, 572, 301], [555, 287, 540, 283, 571, 290], [550, 286, 535, 282, 566, 289], [546, 283, 530, 281, 561, 286],
  [543, 278, 527, 277, 558, 279], [542, 267, 527, 271, 557, 263], [547, 253, 538, 263, 556, 244], [554, 235, 550, 246, 558, 223],
  [561, 214, 560, 226, 562, 202], [568, 196, 557, 205, 580, 187], [572, 187, 558, 192, 587, 181],
];
const HORA = { bosque: 'dia', sierra: 'tarde', cima: 'noche' }, AN = 1000, AL = 460;

/** Hasta dónde llega lo recorrido: el recorte del sendero encendido (`clip-path`) y el punto donde va el libro, en las medidas de la foto.
 * @param {number} avance de 0 a 1 */
export function tramoRecorrido(avance) {
  const largo = SENDERO.map((q, i) => (i ? Math.hypot(q[0] - SENDERO[i - 1][0], (q[1] - SENDERO[i - 1][1]) * (AL / AN)) : 0));
  let resta = largo.reduce((a, b) => a + b, 0) * Math.min(1, Math.max(0, avance)), i = 1;
  while (i < SENDERO.length - 1 && resta > largo[i]) resta -= largo[i++];
  const k = Math.min(1, resta / (largo[i] || 1)), fin = SENDERO[i].map((n, j) => SENDERO[i - 1][j] + (n - SENDERO[i - 1][j]) * k);
  // Más ancho que el camino: el resplandor y los faroles también son suyos.
  const borde = (q, j) => [0, 1].map((e) => { const d = (q[j + e] - q[e]) * 1.7, aire = e ? 22 : 8; return `${((q[e] + d + Math.sign(d || 1) * aire) / 10).toFixed(1)}%`; }).join(' ');
  const ida = [...SENDERO.slice(0, i), fin];
  return { recorte: `polygon(${[...ida.map((q) => borde(q, 2)), ...ida.reverse().map((q) => borde(q, 4))].join(', ')})`, x: fin[0], y: (fin[1] * AL) / 1000 };
}

export function panoramaRuta(nivel, emblema = '', parada = null) {
  const hora = HORA[nivel];
  // Lo que espera arriba, en su medallón: el lugar de la parada o la bandera de la meta propia. Las demás metas son la bandera de la cumbre.
  const espera = emblema ? bandera(emblema, 'x="-29" y="-21" width="60" height="42"') : parada ? `<g transform="translate(-52 -38) scale(.87)">${dibujoParada(parada)}</g>` : '';
  return `<span class="foto foto-ruta-${hora}"></span><span class="ru-luz foto-ruta-${hora}-luz"></span>
  <svg viewBox="0 0 ${AN} ${AL}" class="ru-panorama" aria-hidden="true" focusable="false">
    ${espera && `<g class="ru-espera"><path fill="none" stroke="#fff3cf" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 9" d="M606 62Q640 50 668 74"/>
      <g transform="translate(724 92)"><circle r="59" fill="#0b2b38" opacity=".35" cy="4"/><circle r="57" fill="#fff6df"/><circle r="51" fill="#cfe9e2" stroke="#e8a13c" stroke-width="3"/>${espera}</g></g>`}
    <g class="ru-pos"><g class="ru-yo">
      <circle r="24" fill="#fff5d3" opacity=".4"/>
      <circle r="17" fill="#153344" stroke="#ffedbd" stroke-width="4"/>
      <path fill="#ffba47" transform="scale(1.45)" d="M0-9L3-3 8-1 4 3 5 8 0 5-5 8-4 3-8-1-3-3Z"/>
    </g></g>
  </svg>`;
}
