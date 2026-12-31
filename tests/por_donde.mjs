// (816) Por dónde le da la vuelta la cámara a quien corre (valle3d/fuente/por-donde.js): se adelanta a la media vuelta, no gira más de prisa de lo que puede y, si da igual, no se mueve.
//   node tests/por_donde.mjs
import assert from 'node:assert/strict';
import { enRuta, junto, PARED, PARTES, PRISA, porDonde, SEGUNDOS } from '../valle3d/fuente/por-donde.js';

const { PI, abs, cos, min } = Math, PASO = (2 * PI) / PARTES;
/** Lo mismo que cuenta la cámara: de frente o de lado, 0; de espaldas, 1. */
const espalda = (/** @type {number} */ d) => Math.max(0, min(1, (0.2 - cos(d)) / 0.5));
/** Sigue a alguien que mira hacia `mira(t)`, con la cámara tan blanda como la de verdad, y cuenta los segundos en que se le vio la espalda. */
function sigue(/** @type {(t: number) => number} */ mira, giro = 0, dura = 40, estorba = (/** @type {number} */ _g, /** @type {number} */ _t) => 0, lejos = (/** @type {number} */ _g) => 9) {
  let roza = 9, t = 0, v = 0, sin = 0, seguido = 0, peor = 0, anduvo = 0, ruta = /** @type {[number, number][] | null} */ (null), tope = 0;
  const c = porDonde((_q, falta) => { const T = t + falta; return (g) => espalda(mira(T) - g) + estorba(g, T); });
  while (!c.avanza(['el'], t));
  for (let i = 0; t < dura; i++) {
    c.avanza(['el'], t, 8);
    if (i % 25 === 0) { const y = c.desde('el', t, giro, v); assert.ok(y, 'siempre hay camino'); ruta = y.ruta; for (let k = 2; k < ruta.length; k++) tope = Math.max(tope, abs(ruta[k][1] - ruta[k - 1][1])); }
    const quiere = enRuta(/** @type {[number, number][]} */ (ruta), t + c.antes), h = 0.02;
    v = Math.max(-0.4, min(0.4, v + (0.85 ** 2 * (quiere - giro) - 2 * 0.85 * v) * h));
    giro += v * h; anduvo += abs(v) * h; t += h; roza = min(roza, lejos(giro));
    if (cos(mira(t) - giro) < 0) { sin += h; seguido += h; peor = Math.max(peor, seguido); } else seguido = 0;
  }
  assert.ok(tope <= PRISA * PASO + 1e-9, `un camino gira ${tope} en un segundo`);
  return { sin, peor, anduvo, giro, roza };
}

// Quieto y de frente: la cámara no tiene a qué moverse.
const quieto = sigue(() => 0.3, 0.1);
assert.ok(quieto.sin === 0 && quieto.anduvo < 0.25, `quien está quieto no la mueve (${quieto.anduvo.toFixed(2)})`);
// De espaldas desde el principio: le da la vuelta por el lado corto, y ya no se le pierde.
const vuelta = sigue(() => 2.4, 0);
assert.ok(vuelta.sin < 3.5 && vuelta.giro > 0.7 && vuelta.giro < 2.6, `le da la vuelta por el lado corto (${JSON.stringify(vuelta)})`);
// Corre a un lado y da la media vuelta en tres segundos: quien reacciona tarde se queda atrás; quien lo sabe antes, casi no.
const carrera = (/** @type {number} */ t) => { const u = t % 24; return u < 9 ? 1.42 : u < 12 ? 1.42 + ((u - 9) / 3) * PI : u < 21 ? 1.42 + PI : 1.42 + PI + ((u - 21) / 3) * PI; };
const corre = sigue(carrera, 0.3, 48);
assert.ok(corre.peor < 1.5 && corre.sin < 4, `en la media vuelta no se le pierde la cara (${JSON.stringify(corre)})`);
// Una pared a un lado: no pasa por ahí, aunque sea lo más corto.
const pared = sigue((t) => (t < 8 ? 0 : 2.6), 0, 30, (g) => (abs(junto(g, 0.9) - 0.9) < 0.1 ? PARED : 0), (g) => abs(junto(g, 0.9) - 0.9));
assert.ok(pared.giro < -1.5 && pared.roza > 0.3 && pared.sin < 7, `rodea la pared por el otro lado (${JSON.stringify(pared)})`);
// Lo pesado se reparte: en cada cuadro se miran unos pocos lados, y uno que ya no está no deja nada a medias.
{
  let n = 0;
  const c = porDonde(() => () => { n++; return 0; });
  c.avanza(['a', 'b'], 0, 8);
  assert.equal(n, 8);
  while (!c.avanza(['a', 'b'], 0, 8));
  assert.equal(n, PARTES * (SEGUNDOS + SEGUNDOS - 3));
  assert.ok(c.avanza(['a', 'b'], 0.5, 8) && n === PARTES * (2 * SEGUNDOS - 3), 'lo ya mirado no se repite');
  c.avanza(['b'], 1.2, 8);
  assert.ok(c.desde('b', 1.2, 0) && !c.desde('c', 1.2, 0));
}
console.log(`por_donde: bien (media vuelta de una carrera: ${corre.sin.toFixed(1)} s sin verle la cara de 48, ${corre.peor.toFixed(1)} seguidos)`);
