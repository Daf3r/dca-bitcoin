// (834) La cueva de la tortuga: el hueco que queda debajo del caparazón. Se entra por la cortina de agua que le cae del borde. El techo es la concha por dentro, con sus costillas claras y las
// placas entre una y otra; el piso, arena con conchas y corales que duermen. Los sitios, el farolero, su paseo y la cámara no cambian. Toma el lugar de ../cueva-obra.js; las luces van en cueva-suya.js.
import * as T from 'three';
import { cerebro, manta, placaDeCarey, valva } from './piezas-mar.js';
import { fbm, paso, ruido, tope } from './util.js';

export { ALZA, honda, pisoDe } from '../cueva-obra.js';
/** (878) La concha y la arena ya llevan su propia piel (texturas-mundo.js y piezas-mar.js): aquí no hay roca que pintar. */
export const PIEL_CUEVA = { cabeza: '', color: '', normal: '', brillo: '' };
const { sin, cos, PI, abs, max } = Math, C0 = new T.Color();
const lerp = (a, b, t) => `#${C0.set(a).lerp(new T.Color(b), tope(t)).getHexString()}`;
const HUESO = ['#c9b79c', '#efe0c4'], CAREY = [['#1b5567', '#2f8c8c'], ['#1f4f78', '#3a80a8'], ['#1c5f5b', '#46997f']], PIEDRA = ['#6d5a86', '#8d6a94', '#b57f95'], PASO = 3.05;
/** La concha es lisa: la pared casi no se mete. */
export const bulto = (i, z) => 1 - paso(0, 1.6, z) * (fbm(i * 0.3 + 3, z * 0.2 + 8, 2) - 0.5) * 0.16;

/** La concha por dentro. `ancha(z)` y `alta(z)`, lo que mide. */
function conchaPorDentro(m, ancha, alta) {
  const N = 84, K = 104;
  m.pon(...manta(K, N, (j, i) => {
    const z = -1.2 + (j / K) ** 1.12 * 28, a = -0.12 + (i / N) * (PI + 0.24), g = bulto((i / N) * 24, z), lomo = sin(a);
    // Las costillas cruzan de lado a lado; el espinazo corre por el medio del techo.
    const v = (z - 0.7) / PASO, cerca = abs(v - Math.round(v)) * PASO, arriba = paso(0.1, 0.42, lomo), costilla = z > 1.6 ? paso(0.36, 0.13, cerca) * arriba : 0, eje = paso(0.075, 0.03, abs(a - PI / 2)) * paso(1.6, 3, z), hueso = max(costilla, eje);
    // Entre costillas, tres placas por lado. Su junta es una raya honda.
    const q = abs(a - PI / 2), w = q / 0.47, junta = z > 1.6 ? paso(0.07, 0.02, abs(w - Math.round(w)) * 0.47) * (w > 0.5 ? 1 : 0) * arriba : 0, panza = sin(PI * tope((v - Math.floor(v)))) ** 0.6 * sin(PI * tope(w - Math.floor(w))) ** 0.5 * paso(1.3, 2.7, z);
    const mete = 1 - 0.055 * hueso + 0.03 * panza * arriba + 0.012 * junta, h = alta(z) * g, x = -cos(a) * ancha(z) * g * mete, y = max(-1, lomo * h * (0.86 + 0.14 * abs(lomo)) * mete);
    // El color: abajo, piedra de coral; arriba, la concha.
    const p = CAREY[(Math.floor(v) + Math.floor(w) + 9) % 3], miel = paso(0.75, 1, panza) * 0.35, n = fbm(x * 0.5 + 3, z * 0.4 + y * 0.6, 3), capa = 0.5 + 0.5 * sin(y * 3.1 + n * 5);
    let c = lerp(p[0], p[1], 0.15 + 0.85 * panza); c = lerp(c, '#d9a85c', miel); c = lerp(c, '#0f2f3d', junta * 0.75); c = lerp(c, lerp(HUESO[0], HUESO[1], n), hueso);
    const roca = lerp(lerp(PIEDRA[0], PIEDRA[1], capa), PIEDRA[2], paso(0.55, 0.75, n) * 0.8), sube = paso(0.62, 0.3, lomo + (n - 0.5) * 0.22);
    return [x, y, z, lerp(c, roca, z < 1.3 ? max(sube, paso(1.4, 0.6, z)) : sube)];
  }));
  // Las caras miran hacia adentro.
  const g = m.partes.at(-1), P = g.attributes.position, Q = g.attributes.normal, k = Math.floor(K / 2) * (N + 1) + N / 2;
  if (Q.getY(k) > 0 && P.getY(k) > 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; for (let i = 0; i < Q.array.length; i++) Q.array[i] *= -1; }
}
/** El piso: arena con rizos, más clara donde se camina y mojada al borde de la poza. Va de pared a pared, así que la orilla sale pareja. */
function pisoDeArena(m, suelo, enPoza, alCamino, ancha) {
  m.pon(...manta(78, 64, (j, i) => {
    const z = -1 + (j / 78) * 28, x = ((i / 64) * 2 - 1) * ancha(z) * 1.1, e = enPoza(x, z), r = 0.5 + 0.5 * sin(z * 4.6 + x * 0.7 + ruido(x * 0.4, z * 0.4) * 5), lejos = paso(0.7, 1.9, alCamino(x, z)) * paso(1.05, 1.4, e);
    let c = lerp('#a08fa0', '#cbb6ac', 0.45 + 0.4 * fbm(x * 0.7, z * 0.7, 3)); c = lerp(c, '#80708f', r * r * 0.4 * lejos); c = lerp(c, '#5d5476', paso(1.22, 1.02, e)); c = lerp(c, '#173e58', paso(1.02, 0.82, e));
    return [x, suelo(x, z) + 0.035 * r * lejos, z, c];
  }));
  const g = m.partes.at(-1), Q = g.attributes.normal; if (Q.getY(40 * 65 + 30) < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; for (let i = 0; i < Q.array.length; i++) Q.array[i] *= -1; }
}
/** Lo que se queda en la arena y en las paredes: conchas, corales que duermen y piedra redonda. `s` angosta la cueva. */
function rincones(m, suelo, s) {
  const en = (x, z, f, sube = 0) => m.en({ x: x * s, y: suelo(x * s, z) + sube, z }, f);
  for (const [x, z, r, k] of [[-7.6, 6.9, 1.0, 0], [-7.9, 10.8, 1.25, 1], [7.7, 8.6, 1.05, 1], [7.6, 12.2, 1.2, 0], [2.9, 0.9, 0.7, 1], [-5.4, 4.0, 0.62, 0], [6.1, 3.2, 0.66, 1], [-5.6, 13.6, 0.8, 1]]) en(x, z, () => cerebro(m, r, [['#6a5688', '#a487b0'], ['#8a5c7c', '#c08f9c']][k]));
  for (const [x, z, a, g, k] of [[-3.3, 9.4, 0.72, 0.5, 0], [-2.7, 10.2, 0.44, -0.3, 1], [0.6, 11.4, 0.5, 0.2, 1], [7.2, 6.5, 0.85, -0.6, 0], [-5.3, 11.4, 0.66, 0.7, 1], [0.2, 4.3, 0.42, 0.3, 0]]) en(x, z, () => m.en({ ry: g, rx: -1.02, z: -a * 0.3, y: 0.05 }, () => valva(m, { alto: a, rayos: 9, n: 3, filas: 6, C: k ? ['#a98a9c', '#d8c6bc', '#e6d9c8', '#c79aa0'] : ['#8b7fae', '#cbbdd0', '#e6d9c8', '#b9a4cf'] })));
  // Tubos apagados junto a la entrada: marcan la puerta sin robar luz.
  for (const [x, z, h] of [[-3.0, 1.2, 1.5], [-3.35, 1.75, 1.0], [-2.75, 1.85, 0.7], [3.35, 1.7, 1.2], [3.7, 2.2, 0.8]]) en(x, z, () => m.torno([[0.2, 0], [0.17, h * 0.5], [0.24, h * 0.92], [0.29, h], [0.2, h + 0.02], [0.12, h * 0.8]], ['#5c4a7c', '#a78fb4'], { n: 14, rz: x * 0.03 }), -0.08);
}

/** La bóveda, el piso y lo que se quedó en la arena. */
export function labra(m, { ANCHA, ALTA, suelo, enPoza, alCamino, angosta }) {
  conchaPorDentro(m, ANCHA, ALTA);
  pisoDeArena(m, suelo, enPoza, alCamino, ANCHA);
  rincones(m, suelo, angosta);
}
/** Por dónde se camina: placas de carey viejas, gastadas y claras, puestas a mano en la arena. */
export function camina(m, { az }, va) {
  for (let d = 0.2; d < va.dura; d += 0.6) { const [x, z, g] = va.en(d); m.en({ x: x + (az() - 0.5) * 0.18, y: 0.07, z, ry: g + az() * 2, sx: 1.12, sz: 0.86 }, () => placaDeCarey(m, 0.5 + az() * 0.06, 0.1, ['#f3e6d0', '#5f8f98', '#79a9a6', '#a9c9b6'], 6)); }
}
/** Donde nace una luz: una piedra redonda en la arena, un copete en el techo o un labio que sale de la pared. */
export function cimiento(m, [x, y, z, , cuelga], s) {
  const l = Math.sign(x);
  if (cuelga || y <= 2) { m.esfera(1, ['#7a6390', '#b190a6'], { x, y: y + (cuelga ? 0.3 : -0.32) * s, z, sx: (cuelga ? 1.5 : 1.25) * s, sy: 0.75 * s, sz: (cuelga ? 1.4 : 1.15) * s, ry: x, n: 22 }); return; }
  // El labio: una sola pieza, de tope plano y filo redondo, que hacia abajo se angosta y se mete en la pared.
  const F = [[0, 0.03, 0], [0.8, 0.02, 0], [1.16, -0.03, 0], [1.3, -0.14, 0], [1.3, -0.28, 0.02], [1.16, -0.5, 0.08], [0.94, -0.85, 0.24], [0.66, -1.4, 0.55], [0.34, -2.1, 0.95], [0, -2.5, 1.15]];
  m.pon(...manta(F.length - 1, 26, (i, j) => { const [r, h, corre] = F[i], a = (j / 26) * PI * 2, onda = 1 + 0.05 * sin(a * 3 + x) * paso(0.5, 1.2, r); return [x + (0.1 + corre) * l * s + sin(a) * r * onda * s, y + h * s, z - (0.05 + corre * 0.4) * s + cos(a) * r * onda * s, lerp('#5f4c7c', '#c3a0b4', 1 + h / 1.5)]; }));
}
