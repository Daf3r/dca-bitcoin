// La hoja de piezas de los campamentos: cada uno suelto, abierto (…A) o plegado (…P). Para pieza.mjs.
import * as T from 'three';
import { mate, U } from './materiales.js';
import { brillo } from './camino.js';
import { Modelo } from './util.js';
import { halosDeCampo, Movible } from './camp-comun.js';
import { casaCaracola, casita, NACAR } from './camp-casa.js';
const junta = (k, haz) => () => { U.uIza.value.setScalar(k); const m = new Modelo(), v = new Modelo(), a = new Movible(), h = [], G = new T.Group(); haz(m, a, h, v); const q = new T.Mesh(m.geometria(), mate()); q.castShadow = q.receiveShadow = true; G.add(q); if (a.partes.length) G.add(a.malla()); if (v.partes.length) G.add(new T.Mesh(v.geometria(), brillo({ vertexColors: true }))); if (h.length && globalThis.HALOS) G.add(halosDeCampo(h)); return G; };
export const PIEZAS = {
  casaA: junta(1, (m, a, h) => casaCaracola(m, a, h)), casaP: junta(0, (m, a, h) => casaCaracola(m, a, h)),
  casita: junta(1, (m, _a, _h, v) => casita(m, v)),
};
void NACAR;
import { almejaConPerla } from './camp-almeja.js';
import { bancaDeConcha, granAbanico, lamparaDeConcha, repisaDeCinco } from './camp-cumbre.js';
Object.assign(PIEZAS, {
  almejaA: junta(1, (m, a, h) => almejaConPerla(m, a, h)), almejaP: junta(0, (m, a, h) => almejaConPerla(m, a, h)),
  abanicoA: junta(1, (m, a, h) => granAbanico(m, a, h)), abanicoP: junta(0, (m, a, h) => granAbanico(m, a, h)),
  repisa: junta(1, (m, a, h) => repisaDeCinco(m, a, h)), banca: junta(1, (m) => bancaDeConcha(m)), lampara: junta(1, (m, a, h) => lamparaDeConcha(m, a, h)),
});
const ARO = Math.PI * 2, arcoB = (w, h) => { const s = new T.Shape(); s.moveTo(-w, 0).lineTo(-w, h - w).absarc(0, h - w, w, Math.PI, 0, true).lineTo(w, 0).lineTo(-w, 0); return s; };
/** La casa de antes, copiada de montes/arrecife-piezas.js solo para la lámina de antes y ahora. */
PIEZAS.casaAntes = junta(1, (m, _a, _h, v) => { const tono = ['#fff0dc', '#f7a58e', '#ffd2b4'], los2 = (q, f) => m.en(q, () => v.en(q, f)); los2({ s: 1.3 }, () => {
  m.torno([[1.9, -0.2], [2.35, 0.5], [2.5, 1.3], [2.3, 2.1], [1.7, 2.6], [0.01, 2.7]], (_x, h) => (h < 0.3 ? tono[1] : tono[0]), { n: 22 });
  const E = Array.from({ length: 40 }, (_, i) => { const t = i / 39, a = t * ARO * 2.7 + 1.2, r = 1.75 * (1 - t) ** 0.9; return [Math.cos(a) * r + t * 0.9, 2.3 + t * 3.1, Math.sin(a) * r]; }); m.tubo(E, (t) => 0.98 * (1 - t) ** 0.72 + 0.06, (_x, h) => (Math.sin(h * 5.4) > 0.35 ? tono[1] : tono[2]), { n: 10, tramos: 74 });
  for (const [a, w, h, y0, c] of [[0, 0.56, 1.6, 0.02, '#1f7f8c'], [-0.88, 0.36, 0.72, 1, null], [0.88, 0.36, 0.72, 1, null]]) los2({ x: Math.sin(a) * 2.42, z: Math.cos(a) * 2.42, ry: a, rx: -0.03 }, () => { m.pon(new T.ShapeGeometry(arcoB(w + 0.16, h + 0.14)), '#c9745f', { y: y0 - 0.05, z: 0.08 }); (c ? m : v).pon(new T.ShapeGeometry(arcoB(w, h)), c ?? '#ffd98a', { y: y0, z: 0.13 }); }); }); });
import { estacion } from './camp-estacion.js';
import { REPISA } from './camp-cumbre.js';
const MED = { LADO: 1.62, CAE: 3.9, FIERRO: '#2b3f4c' }; for (const [k, p] of [['estA', true], ['estB', false]]) PIEZAS[k] = junta(1, (m, _a, _h, v) => m.en({ y: 3 }, () => v.en({ y: 3 }, () => estacion(m, v, () => -3, p, MED))));
PIEZAS.almejaA = junta(1, (m, a, h) => m.en({ y: 6.5 }, () => a.en({ y: 6.5 }, () => almejaConPerla(m, a, h, { pie: 5.5 })))); PIEZAS.repisa = junta(1, (m, a, h) => m.en({ y: 6.5 }, () => a.en({ y: 6.5 }, () => repisaDeCinco(m, a, h)))); PIEZAS.abanicoA = junta(1, (m, a, h) => m.en({ y: 1.2 }, () => a.en({ y: 1.2 }, () => granAbanico(m, a, h)))); void REPISA;
