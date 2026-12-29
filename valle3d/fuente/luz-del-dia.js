// (872) La luz de cada hora, sin saltos: el sol sale por la derecha, sube, baja y se esconde por donde salió (ahí es donde mejor se ve el valle), y cuando ya no está asoma la luna por el mismo lado.
// Entre una llave y la siguiente se mezcla despacio. Los cambios fuertes del cielo van a la hora de la app (`cielo.js: TRAMOS`), que es cuando cambia la tinta de lo que se lee encima.
import * as T from 'three';
import { F } from './encuadre.js';
import { HORAS, LISTAS, lista, mezclaHoras } from './horas.js';
import { paso, tabla } from './util.js';

const v = (x, y, z) => new T.Vector3(x, y, z);
/** Lo que cambia de cada hora respecto a la suya de horas.js. */
const MAS = {
  // Antes de que amanezca: la luna se va, el horizonte clarea y hay bruma en lo bajo.
  madrugada: ['noche', { cielo: ['#0a1732', '#14284f', '#23446f', '#4a6890', '#a08ca4'], estrellas: 0.85, luzF: 1.32, luzDe: v(0.84, 0.38, 0.44), cenit: '#5c7ac4', niebla: '#44598a', nieblaSol: '#8590ba', nieblaD: 0.00128, agua: '#1b3c68', aguaBaja: '#386a90', nubeS: '#3a4a7e' }],
  // El alba: arriba todavía hay azul y abajo el cielo se pone rosado. Sin ella, la noche y el amanecer se mezclaban en gris.
  alba: ['amanecer', { cielo: ['#35568f', '#6682b4', '#b29cc0', '#f2a9a4', '#ff9a78'], halo: '#ffb494', haloF: 0.6, luz: '#d9b9d6', luzF: 1.95, luzDe: v(0.88, 0.34, 0.46), cenit: '#93a4e0', suelo: '#7a6a88', cenitF: 1.46, relleno: '#8c98de', niebla: '#a792b2', nieblaSol: '#f2b2a4', nieblaD: 0.00124,
    agua: '#4a6f9c', aguaBaja: '#a092b0', brillo: '#ffd6cc', nube: '#eebfc2', nubeS: '#8a7eae', noche: 0.55, estrellas: 0.35, faroles: 0.8, tinte: v(0.99, 0.92, 1.09) }],
  manana: ['dia', { cielo: ['#5fb4dc', '#8fcde8', '#c4e8f0', '#fdf0d4', '#ffd8aa'], astro: '#fff6d0', luz: '#ffe3b6', luzF: 3.6, luzDe: v(0.88, 0.42, 0.42), cenit: '#bfdef8', suelo: '#a8b086', cenitF: 1.5, niebla: '#cde5e6', nieblaSol: '#ffeac2', nieblaD: 0.0009,
    agua: '#2c9cb6', aguaBaja: '#84d6d0', nube: '#fffaf2', nubeS: '#c2d3ea', sat: 1.14 }],
  mediodia: ['dia', { cielo: ['#3a9ed2', '#62bbe2', '#9cdaee', '#d8f1ee', '#fdf2d6'], astro: '#fffbe6', halo: '#fff0be', luz: '#fff6e4', luzF: 3.35, luzDe: v(0.5, 0.88, 0.4), cenit: '#c2e4fa', cenitF: 1.58, niebla: '#b9e0e8', nieblaSol: '#f4f1d8', nieblaD: 0.00066, agua: '#1291b0', aguaBaja: '#62d2cc', nubeS: '#bdd6ea', sat: 1.13 }],
  dorada: ['dia', { cielo: ['#5aa6d6', '#84c2e2', '#c9dfe0', '#ffdf9c', '#ffb264'], astro: '#ffefb8', halo: '#ffcf7a', haloF: 0.7, luz: '#ffdaa0', luzF: 3.75, luzDe: v(0.9, 0.36, 0.42), cenit: '#b6cdf4', suelo: '#b59c7a', cenitF: 1.5, relleno: '#a0b4ec', rellenoF: 0.48,
    niebla: '#dccfc4', nieblaSol: '#ffd692', nieblaD: 0.00088, agua: '#3096ae', aguaBaja: '#90cdc4', brillo: '#fff0c8', nube: '#fff0d8', nubeS: '#bfaecb', faroles: 0.12, sat: 1.15, tinte: v(1.02, 0.98, 0.99) }],
  // La hora azul: el sol ya se fue y el cielo guarda una franja encendida.
  azul: ['noche', { cielo: ['#121b45', '#22306a', '#4d4684', '#b8647f', '#f29a6c'], halo: '#ff9a62', haloF: 0.6, luz: '#a3a4ee', luzF: 1.5, luzDe: v(0.88, 0.36, 0.42), cenit: '#7472cc', suelo: '#4b3f6c', cenitF: 1.45, relleno: '#6a6cce', rellenoF: 0.45,
    niebla: '#6a5a8c', nieblaSol: '#c47c82', nieblaD: 0.00104, agua: '#36447e', aguaBaja: '#6a6c9e', rio: '#2a4f8e', rioBajo: '#6382c4', espuma: '#dcdcf6', brillo: '#e6cfe6', nube: '#c98fa2', nubeS: '#4c3f78', noche: 0.74, estrellas: 0.5, faroles: 0.96, tinte: v(0.94, 0.88, 1.14) }],
};
const PROPIAS = Object.fromEntries(Object.entries(MAS).map(([k, [de, mas]]) => [k, { ...LISTAS[de], ...lista({ ...HORAS[de], ...mas, astro: mas.astro ?? HORAS[de].astro }), astroEn: LISTAS[de].astroEn }]));
const DE = { ...LISTAS, ...PROPIAS };
// El sol y la luna no brincan de sitio con la mezcla: su altura va aparte, en puntos del lienzo por encima de donde están de día.
const LLAVES = [[0, 'noche'], [2.6, 'noche'], [4.4, 'madrugada'], [4.84, 'madrugada'], [5.12, 'alba'], [5.22, 'alba'], [5.62, 'amanecer'], [6.4, 'amanecer'], [7.6, 'manana'], [8.6, 'manana'], [10, 'dia'], [12.2, 'mediodia'], [14.2, 'dia'], [15.4, 'dorada'], [15.9, 'dorada'], [16.55, 'tarde'], [17.8, 'tarde'], [18.6, 'azul'], [19.5, 'noche'], [24, 'noche']];
const SUBE = tabla([[0, 52], [2.6, 0], [4.4, -110], [4.86, -230], [4.94, -230], [5.4, -140], [6.4, -92], [8, -36], [10, 6], [11, 78], [12.2, 118], [13.4, 78], [14.4, 6], [16, -46], [17, -84], [17.8, -126], [18.35, -190], [18.6, -240], [18.75, -240], [19.3, -120], [20.6, -10], [22, 30], [24, 52]]);
/** Y hacia la izquierda, cuando van altos: hacen un arco, no una escalera. */
const CORRE = tabla([[0, -34], [3, 0], [4.86, 40], [6.4, 26], [10, 0], [12.2, -46], [14.4, 0], [17, 24], [18.6, 40], [20.6, 0], [24, -34]]);
/** La franja de la app a la que toca esa hora (`cielo.js: franja`). */
export const franjaDe = (h) => (h >= 19 || h < 5 ? 'noche' : h < 7 ? 'amanecer' : h < 16.5 ? 'dia' : 'tarde');
/** La luz de las `h` (0 a 24). */
export function luzDeLaHora(h) {
  const i = Math.max(1, LLAVES.findIndex(([x]) => x > h)), [de, a] = LLAVES[i - 1], [hasta, b] = LLAVES[i], l = mezclaHoras(DE[a], DE[b], paso(de, hasta, h));
  // La luna sale por donde se escondió el sol y sube a su sitio, que no es el mismo en todos los mapas.
  l.astroEn = LISTAS.dia.astroEn.clone().lerp(LISTAS.noche.astroEn, h > 12 ? paso(18.8, 20.6, h) : 1 - paso(2.6, 4.7, h));
  l.astroEn.y += SUBE(h) / F;
  l.astroEn.x += CORRE(h) / F;
  l.astroEn.normalize();
  return l;
}
