// La foto del mapa de metas: el valle en 3D con su sendero apagado y, encima, el mismo sendero encendido, recortado por donde va el libro
// (`valle3d/postales.mjs`, tomas `foto-ruta-…`). Las cifras, las fechas y la fracción recorrida viven en HTML.
import { bandera } from './arte-cumbres.js';
import { fotoParada } from './arte-paradas.js';
import { MAPA } from './mapa.js';

// Por dónde pasa el sendero en la foto: el centro y los dos bordes, en milésimas del ancho y del alto. Sale de `traza` (postales.mjs), y es otro en cada mapa.
const SENDEROS = {
  valle: [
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
  ],
  reino: [
    [300, 866, 263, 854, 343, 879], [464, 826, 417, 822, 515, 832], [493, 810, 443, 808, 545, 811], [496, 790, 450, 790, 542, 789],
    [483, 774, 442, 776, 522, 773], [382, 756, 349, 756, 414, 755], [379, 729, 348, 729, 410, 729], [389, 688, 363, 688, 416, 688],
    [409, 647, 391, 649, 427, 645], [435, 610, 419, 613, 451, 606], [483, 555, 465, 559, 502, 551], [499, 549, 477, 551, 521, 547],
    [506, 556, 484, 557, 528, 556], [500, 570, 480, 570, 521, 570], [712, 538, 702, 543, 723, 534], [780, 536, 763, 536, 796, 535],
    [751, 534, 761, 530, 742, 538], [706, 516, 716, 511, 696, 520], [642, 470, 652, 464, 632, 476], [545, 428, 547, 419, 544, 435],
    [477, 406, 481, 398, 474, 414], [439, 414, 423, 414, 456, 415], [506, 422, 512, 429, 501, 415], [635, 396, 625, 403, 646, 389],
    [655, 400, 641, 403, 671, 396], [659, 409, 645, 412, 674, 405], [685, 397, 680, 404, 690, 390], [713, 384, 703, 391, 723, 377],
    [705, 378, 706, 370, 705, 384], [625, 335, 632, 326, 619, 342], [569, 290, 572, 281, 566, 300], [540, 271, 541, 261, 538, 281],
    [511, 263, 500, 257, 522, 269], [524, 263, 522, 272, 527, 253], [551, 242, 548, 252, 554, 232], [578, 232, 574, 242, 582, 222],
  ],
  remiendo: [
    [115, 902, 91, 885, 144, 923], [355, 854, 313, 845, 403, 865], [480, 820, 431, 816, 531, 823], [490, 783, 446, 784, 531, 782],
    [429, 756, 397, 757, 459, 754], [378, 693, 347, 692, 408, 694], [358, 640, 329, 639, 387, 640], [379, 593, 356, 594, 402, 592],
    [428, 541, 424, 547, 433, 534], [496, 501, 495, 508, 497, 493], [553, 498, 538, 504, 569, 492], [611, 500, 605, 507, 618, 493],
    [673, 497, 665, 504, 682, 490], [730, 496, 716, 502, 745, 489], [774, 496, 756, 502, 792, 491], [800, 500, 780, 503, 821, 497],
    [763, 496, 779, 491, 747, 501], [720, 480, 725, 473, 717, 486], [669, 478, 656, 475, 681, 481], [646, 480, 633, 478, 658, 483],
    [580, 436, 589, 429, 571, 442], [570, 421, 582, 416, 558, 427], [561, 406, 573, 400, 550, 412], [552, 391, 563, 384, 541, 398],
    [540, 378, 547, 369, 534, 386], [527, 368, 530, 358, 524, 376], [513, 360, 512, 351, 515, 369], [500, 356, 491, 348, 510, 364],
    [491, 354, 476, 350, 506, 358], [490, 352, 474, 354, 506, 350], [498, 349, 491, 356, 506, 341], [686, 313, 682, 323, 691, 304],
    [700, 309, 702, 318, 698, 300], [713, 301, 719, 308, 707, 293], [725, 287, 732, 295, 718, 280], [738, 272, 740, 281, 735, 262],
    [751, 257, 749, 268, 752, 245], [763, 244, 756, 256, 771, 232], [774, 234, 761, 245, 787, 223], [780, 228, 765, 238, 796, 219],
    [784, 234, 777, 226, 791, 241], [771, 231, 780, 219, 762, 242], [760, 224, 772, 213, 749, 235], [749, 219, 759, 207, 740, 230],
    [736, 217, 738, 205, 735, 228], [723, 221, 715, 213, 730, 229], [711, 225, 706, 216, 716, 234], [698, 222, 698, 211, 699, 233],
    [685, 215, 688, 204, 683, 226], [673, 207, 678, 195, 668, 218], [661, 198, 664, 186, 658, 209], [648, 192, 648, 180, 648, 203],
    [636, 185, 644, 173, 629, 196], [626, 173, 634, 161, 619, 185], [614, 164, 616, 151, 613, 176], [602, 161, 598, 149, 606, 172],
    [590, 160, 582, 150, 598, 169], [584, 161, 570, 162, 598, 161], [588, 161, 583, 173, 593, 149], [600, 155, 600, 166, 599, 142],
    [612, 150, 613, 162, 611, 138],
  ],
};
const SENDERO = SENDEROS[MAPA.id] ?? SENDEROS.valle;
const HORA = { bosque: 'dia', sierra: 'tarde', cima: 'noche', cielo: 'cielo' }, AN = 1000, AL = 460;

/** Hasta dónde llega lo recorrido: el recorte del sendero encendido (`clip-path`) y el punto donde va el libro, en las medidas de la foto.
 * @param {number} avance de 0 a 1 */
export function tramoRecorrido(avance) {
  const largo = SENDERO.map((q, i) => (i ? Math.hypot(q[0] - SENDERO[i - 1][0], (q[1] - SENDERO[i - 1][1]) * (AL / AN)) : 0));
  let resta = largo.reduce((a, b) => a + b, 0) * Math.min(1, Math.max(0, avance)), i = 1;
  while (i < SENDERO.length - 1 && resta > largo[i]) resta -= largo[i++];
  const k = Math.min(1, resta / (largo[i] || 1)), fin = SENDERO[i].map((n, j) => SENDERO[i - 1][j] + (n - SENDERO[i - 1][j]) * k);
  // Una pieza por tramo, más ancha que el camino (el resplandor y los faroles también son suyos). Todas giran hacia el mismo lado, así que
  // donde se solapan suman: un solo contorno se cruzaba consigo mismo en las curvas y el camino salía a parches.
  const ida = [...SENDERO.slice(0, i), fin].map(([x, y]) => [x, (y * AL) / AN]), piezas = [], ancla = [];
  const punto = (x, y) => `${(x / (AN / 100)).toFixed(1)}% ${(y / (AL / 100)).toFixed(1)}%`;
  for (let n = 1; n < ida.length; n++) {
    const [[x0, y0], [x1, y1]] = [ida[n - 1], ida[n]], l = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / l, uy = (y1 - y0) / l;
    const w = 4 + y0 * 0.048, a = w / 2, b = n < ida.length - 1 ? w / 2 : 0; // se alarga para cubrir la curva, menos donde va el libro
    const [ax, ay, bx, by] = [x0 - ux * a, y0 - uy * a, x1 + ux * b, y1 + uy * b];
    const inicio = punto(ax - uy * w, ay + ux * w);
    piezas.push(inicio, punto(ax + uy * w, ay - ux * w), punto(bx + uy * w, by - ux * w), punto(bx - uy * w, by + ux * w), inicio);
    ancla.push(inicio);
  }
  return { recorte: `polygon(${[...piezas, ...ancla.reverse()].join(', ')})`, x: fin[0], y: (fin[1] * AL) / 1000 };
}

/** Enciende el sendero de un panorama ya puesto hasta `avance` y coloca ahí la brújula del libro. */
export function alumbrarSendero(/** @type {HTMLElement} */ caja, /** @type {number} */ avance) {
  const { recorte, x, y } = tramoRecorrido(avance);
  /** @type {HTMLElement} */ (caja.querySelector('.ru-luz')).style.clipPath = recorte;
  const aqui = /** @type {HTMLElement} */ (caja.querySelector('.ru-pos'));
  aqui.style.left = `${(x / 10).toFixed(2)}%`;
  aqui.style.top = `${((y * 100) / AL).toFixed(2)}%`;
}

export function panoramaRuta(nivel, emblema = '', parada = null) {
  const hora = HORA[nivel];
  // Lo que espera arriba, en su medallón: el lugar de la parada o la bandera de la meta propia. Las demás metas son la bandera de la cumbre.
  const espera = emblema || parada;
  return `<span class="foto foto-ruta-${hora}"></span><span class="ru-luz foto-ruta-${hora}-luz"></span>
  ${espera ? '<i class="ru-espera"></i>' : ''}<span class="ru-pos" aria-hidden="true"><i class="ru-yo"></i></span>
  ${emblema ? `<span class="ru-medallon ru-emblema">${bandera(emblema)}</span>` : parada ? fotoParada(parada, 'ru-medallon') : ''}`;
}
