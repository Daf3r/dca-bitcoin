// (872) La luz de cada hora, sin saltos. (873) El sol cruza el cielo: sale del lago, en el hueco que dejan las dos montañas, pasa por encima de la cumbre a mediodía y se mete por la derecha; de
// noche la luna hace el mismo camino. Nunca pasan por detrás del saldo de la tele. En el relevo, cuando no hay ni uno ni otra, la luz queda pareja y sin sombras: ahí cambia de lado sin que se vea.
// Entre una llave y la siguiente se mezcla despacio. La luz lleva su propia curva, más larga que la de la app (`cielo.js: TRAMOS`); a las 5:00 y a las 16:30, cuando cambia la tinta de lo que se lee encima, lo alto del cielo queda a medio camino y se leen las dos.
import * as T from 'three';
import { hacia, HORAS, LISTAS, lista, mezclaHoras } from './horas.js';
import { AIRE, CAMINO } from './mundo.js';
import { paso, tabla } from './util.js';

const v = (x, y, z) => new T.Vector3(x, y, z);
/** Lo que cambia de cada hora respecto a la suya de horas.js. */
const MAS = {
  // Antes de que amanezca: la luna se va, el horizonte clarea y hay bruma en lo bajo.
  madrugada: ['noche', { cielo: ['#0a1732', '#14284f', '#23446f', '#4a6890', '#a08ca4'], estrellas: 0.85, luzF: 1.32, cenit: '#5c7ac4', niebla: '#44598a', nieblaSol: '#8590ba', nieblaD: 0.00118, agua: '#1b3c68', aguaBaja: '#386a90', nubeS: '#3a4a7e' }],
  // La primera claridad, a las 5: aquí cambia la tinta de la app, así que lo alto queda a medio camino, donde se leen las dos.
  claridad: ['noche', { cielo: ['#2c4d82', '#587aae', '#9190ba', '#d6a3b2', '#f4ae94'], halo: '#ffb494', haloF: 0.4, luz: '#b9b2da', luzF: 1.6, cenit: '#7d92d6', suelo: '#5c5a80', cenitF: 1.4, relleno: '#7b8ad8', rellenoF: 0.45, niebla: '#7f86ae', nieblaSol: '#c8a2b4', nieblaD: 0.00114,
    agua: '#345c8e', aguaBaja: '#7f8cb0', rio: '#2f5f98', rioBajo: '#6f97c8', brillo: '#e6cfe0', nube: '#c3a9c4', nubeS: '#65699e', noche: 0.72, estrellas: 0.3, faroles: 0.9, tinte: v(0.95, 0.93, 1.1) }],
  // El alba: arriba todavía hay azul y abajo el cielo se pone rosado. Sin ella, la noche y el amanecer se mezclaban en gris.
  alba: ['amanecer', { cielo: ['#35568f', '#6682b4', '#b29cc0', '#f2a9a4', '#ff9a78'], halo: '#ffb494', haloF: 0.6, luz: '#d9b9d6', luzF: 1.95, cenit: '#93a4e0', suelo: '#7a6a88', cenitF: 1.46, relleno: '#8c98de', niebla: '#a792b2', nieblaSol: '#f2b2a4', nieblaD: 0.00108, bruma: 0.6,
    agua: '#4a6f9c', aguaBaja: '#a092b0', brillo: '#ffd6cc', nube: '#eebfc2', nubeS: '#8a7eae', noche: 0.55, estrellas: 0.04, faroles: 0.8, tinte: v(0.99, 0.92, 1.09) }],
  // La primera hora: el sol recién salió y todo queda limpio y dorado, con la bruma pegada al agua. (873)
  temprano: ['dia', { cielo: ['#5fabda', '#8dc9e8', '#c6e3ea', '#ffdfa6', '#ffbf7e'], astro: '#fffdf0', halo: '#ffcf80', haloF: 0.44, luz: '#ffdca6', luzF: 3.95, cenit: '#b4d2f8', suelo: '#a9a27e', cenitF: 1.42, relleno: '#a4bdf0', rellenoF: 0.4,
    niebla: '#d4e2e0', nieblaSol: '#ffe2ac', nieblaD: 0.00062, bruma: 0.85, agua: '#2a93b2', aguaBaja: '#8dd2cc', brillo: '#fff2cc', nube: '#fff4e2', nubeS: '#b9c4e4', sat: 1.17, tinte: v(1.01, 0.99, 1) }],
  // De las nueve en adelante, azul limpio de arriba abajo: el crema se queda en la primera hora.
  manana: ['dia', { cielo: ['#3fa2d9', '#68bce5', '#9fd9ef', '#cdedf4', '#e9f4ea'], astro: '#fffbea', halo: '#fff0c4', haloF: 0.3, luz: '#fff0d0', luzF: 3.7, cenit: '#bcdefb', suelo: '#a3b288', cenitF: 1.5, relleno: '#a8c6f4', niebla: '#c0e0ec', nieblaSol: '#eef5e6', nieblaD: 0.00056, bruma: 0.18,
    agua: '#1994b4', aguaBaja: '#72d4d2', nube: '#fffdf8', nubeS: '#bcd2ec', sat: 1.16 }],
  mediodia: ['dia', { cielo: ['#3a9bd4', '#62b7e4', '#9dd6f0', '#d9edf6', '#fbf3e0'], astro: '#fffbe6', halo: '#fff0be', luz: '#fff6e4', luzF: 3.35, cenit: '#c2e4fa', cenitF: 1.58, niebla: '#b9e0e8', nieblaSol: '#f4f1d8', nieblaD: 0.00066, agua: '#1291b0', aguaBaja: '#62d2cc', nubeS: '#bdd6ea', sat: 1.13 }],
  // La tarde dorada: arriba el cielo sigue azul y el oro va solo abajo; lo que mira al sol se dora y la sombra queda fría. Con la bruma amarilla todo se veía mostaza.
  dorada: ['dia', { cielo: ['#388bca', '#60a8da', '#a3ceea', '#f3e8d6', '#ffd696'], astro: '#fff4cc', halo: '#ffdb8c', haloF: 0.6, luz: '#ffd690', luzF: 4.3, cenit: '#a4c6f8', suelo: '#93907f', cenitF: 1.42, relleno: '#86a2f0', rellenoF: 0.62,
    niebla: '#aecbe4', nieblaSol: '#ffe6b8', nieblaD: 0.00052, agua: '#2288b0', aguaBaja: '#84ccd2', brillo: '#fff0c8', nube: '#fff1da', nubeS: '#a4aed6', faroles: 0.12, sat: 1.19, tinte: v(1, 0.99, 1.01) }],
  // De la dorada a la tarde, por sus pasos: el oro a las 16:30, con lo alto en azul hondo; el naranja a las 17, y el rojo y el morado cuando el sol toca el cerro.
  oro: ['dia', { cielo: ['#2a62a4', '#4080b8', '#729fc6', '#f3d2a0', '#ffc268'], astro: '#fff0c0', halo: '#ffcc70', haloF: 0.78, luz: '#ffc478', luzF: 4.1, cenit: '#93b2f0', suelo: '#8a7c70', cenitF: 1.45, relleno: '#7c92ea', rellenoF: 0.6,
    niebla: '#a9b4d2', nieblaSol: '#ffd6a0', nieblaD: 0.00066, agua: '#3a7eac', aguaBaja: '#a0bcc6', brillo: '#ffe9b4', nube: '#ffe4bc', nubeS: '#978fbe', noche: 0.06, faroles: 0.32, sat: 1.16, tinte: v(1, 0.96, 1.04) }],
  naranja: ['tarde', { cielo: ['#293a80', '#4c5a98', '#a5829c', '#f79a62', '#ffb850'], astro: '#ffeab0', halo: '#ffb458', haloF: 0.86, luz: '#ffb06a', luzF: 3.7, cenit: '#9a98e4', suelo: '#8c6c74', cenitF: 1.6, relleno: '#7a7eda', rellenoF: 0.55,
    niebla: '#bb95ae', nieblaSol: '#ffbe84', nieblaD: 0.00088, agua: '#5a6ea6', aguaBaja: '#ab9cba', rio: '#35659e', rioBajo: '#8cabd8', brillo: '#ffe0a0', nube: '#ffcf9c', nubeS: '#93719e', noche: 0.24, estrellas: 0, faroles: 0.55, sat: 1.12, tinte: v(0.99, 0.89, 1.13) }],
  // La hora azul: el sol ya se fue y el cielo guarda una franja encendida.
  azul: ['noche', { cielo: ['#121b45', '#22306a', '#4d4684', '#b8647f', '#f29a6c'], halo: '#ff9a62', haloF: 0.6, luz: '#a3a4ee', luzF: 1.5, cenit: '#7472cc', suelo: '#4b3f6c', cenitF: 1.45, relleno: '#6a6cce', rellenoF: 0.45,
    niebla: '#6a5a8c', nieblaSol: '#c47c82', nieblaD: 0.00104, agua: '#36447e', aguaBaja: '#6a6c9e', rio: '#2a4f8e', rioBajo: '#6382c4', espuma: '#dcdcf6', brillo: '#e6cfe6', nube: '#c98fa2', nubeS: '#4c3f78', noche: 0.74, estrellas: 0.5, faroles: 0.96, tinte: v(0.94, 0.88, 1.14) }],
};
const PROPIAS = Object.fromEntries(Object.entries(MAS).map(([k, [de, mas]]) => [k, { ...LISTAS[de], ...lista({ ...HORAS[de], ...mas, ...AIRE[k] }), astroEn: LISTAS[de].astroEn }]));
const DE = { ...LISTAS, ...PROPIAS };
const LLAVES = [[0, 'noche'], [2.6, 'noche'], [4.1, 'madrugada'], [5, 'claridad'], [5.55, 'alba'], [6.15, 'amanecer'], [6.3, 'amanecer'], [7, 'temprano'], [7.5, 'temprano'], [9, 'manana'], [10.4, 'manana'], [12.2, 'mediodia'], [13, 'mediodia'], [15.3, 'dorada'], [15.7, 'dorada'], [16.5, 'oro'], [17, 'naranja'], [17.4, 'tarde'], [17.75, 'tarde'], [18.6, 'azul'], [19.5, 'noche'], [24, 'noche']];
// Por dónde van, en puntos del lienzo (mundo.js: CAMINO), y de dónde cae su luz. La luna sale cuando el sol ya se metió.
const curva = (t) => { const c = t[0].slice(1).map((_, i) => tabla(t.map((f) => [f[0], f[i + 1]]))); return (h) => c.map((g) => g(h)); };
const SOL = curva(CAMINO.sol), LUNA = curva(CAMINO.luna);
const CAE = curva([[4.6, -0.88, 0.34, 0.46], [5.4, -0.87, 0.35, 0.5], [6, -0.86, 0.36, 0.5], [7, -0.88, 0.4, 0.44], [8.6, -0.84, 0.5, 0.42], [10, -0.7, 0.66, 0.42], [12.2, 0, 0.9, 0.42], [14.2, 0.7, 0.66, 0.42], [15.5, 0.9, 0.36, 0.42], [16.55, 0.9, 0.34, 0.4], [19.1, 0.88, 0.36, 0.42]]);
const BANA = curva([[19, -0.86, 0.42, 0.46], [19.7, -0.8, 0.5, 0.46], [21, -0.62, 0.7, 0.44], [24, 0, 0.92, 0.42], [26.6, 0.62, 0.7, 0.44], [28.4, 0.84, 0.38, 0.44], [28.7, 0.86, 0.36, 0.45]]);
/** A qué hora se cambia un astro por el otro: a las 19:03 y a las 4:42, los dos escondidos. */
const NOCHE = 19.05, DIA = 4.7;
/** El relevo: 1 mientras no hay ninguno. Se apagan las sombras, el halo y el brillo del agua, y todo cambia de lado sin que se vea. */
const relevo = (h, k) => paso(k - 0.42, k - 0.05, h) * (1 - paso(k + 0.05, k + 0.45, h));
/** El lado de la luz de relleno, que se corre mucho más despacio que el relevo. */
const LADO = tabla([[0, 0], [2.6, 1], [3.8, 1], [5.4, -1], [10, -1], [12.2, 0], [14.2, 1], [18, 1], [19.9, -1], [21, -1], [24, 0]]);
/** El velo que la tele pone detrás del saldo cuando la letra es clara: lo alto del cielo de ese momento, más hondo. Con un color fijo, a las 16:30 un lado del cielo era morado y el otro, todavía azul. */
export function velo({ cielo: [, a, b] }) { const c = a.clone().lerp(b, 0.5).getRGB({}, T.SRGBColorSpace); return [c.r, c.g, c.b].map((x) => Math.round(x * 153)).join(' '); }
/** La franja de la app a la que toca esa hora (`cielo.js: franja`). */
export const franjaDe = (h) => (h >= 19 || h < 5 ? 'noche' : h < 7 ? 'amanecer' : h < 16.5 ? 'dia' : 'tarde');
/** La luz de las `h` (0 a 24). */
export function luzDeLaHora(h) {
  const i = Math.max(1, LLAVES.findIndex(([x]) => x > h)), [de, a] = LLAVES[i - 1], [hasta, b] = LLAVES[i], l = mezclaHoras(DE[a], DE[b], paso(de, hasta, h));
  const deDia = h >= DIA && h < NOCHE, n = h < DIA ? h + 24 : h, sin = relevo(h, NOCHE) + relevo(h, DIA);
  l.astroEn = hacia(...(deDia ? SOL(h) : LUNA(n)));
  l.luzDe = v(...(deDia ? CAE(h) : BANA(n))).normalize();
  l.lado = LADO(h);
  if (sin > 0) { l.luzF *= 1 - sin; l.cenitF *= 1 + 0.2 * sin; l.rellenoF *= 1 + 0.9 * sin; l.haloF *= 1 - sin; l.nieblaSol.lerp(l.niebla, sin); l.brillo.multiplyScalar(1 - sin); }
  return l;
}
