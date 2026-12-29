// (813) Las tomas de la tele: ideas cortas, de unos cuarenta segundos, que se cuentan solo con la cámara y con lo que el valle ya está haciendo. Cada una dice a quién o a qué se mira, qué tanto abarca y de qué
// lado, y aquí se busca por dónde pasar: que se vea lo que se quiere ver, que nada quede delante ni a medias en el borde, y que el camino de una mirada a la otra tampoco roce a nadie. Las corre actos.js, como
// un paseo más: el saldo se queda y una compra las corta igual. Cuáles hay y a qué hora, en tomas-guion.js y en la parrilla (app/static/tele-parrilla.js).
import * as T from 'three';
import { ruta } from './recuerdo-ruta.js';
import { altura } from './terreno.js';
import { mezcla, tope } from './util.js';

const { abs, atan2, cos, exp, log, max, min, PI, sin, tan } = Math;
/** Cuánto se puede apartar de lo pedido: hacia los lados, hacia arriba y hacia atrás. */
const GIROS = [0, 0.2, -0.2, 0.42, -0.42, 0.68, -0.68, 1, -1], ALZAS = [0, 0.07, -0.05, 0.17, 0.3], ABRE = [1, 1.16, 1.36];
/** El vuelo de ida, en segundos: mientras, la toma aún no empieza. Y lo más rápido que puede dar la vuelta, en radianes por segundo. */
const IDA = 4, GIRA = 0.13;

/**
 * Una mirada de la toma.
 * @typedef {object} Mirada
 * @property {number} t en qué segundo, contando desde que se llega
 * @property {() => T.Vector3} a a qué punto. Si se mueve, la cámara va con él
 * @property {number} alto los metros que caben a lo alto
 * @property {number} [giro] de qué lado se mira: 0, desde el sur, que es desde donde se mira el valle; positivo, hacia el este @property {number} [alza] cuánto se mira desde arriba, en radianes @property {number} [fov]
 * @property {number} [corre] cuánto se corre a un lado lo que se mira, de −1 a 1 @property {number} [sube] y hacia abajo de la pantalla, para dejarle cielo
 * @property {any[]} [ve] a quiénes se les debe ver entera la cara (gente de actos.js) @property {number} [pega] lo que tiene pegado no estorba, en metros @property {boolean} [fija] si no se aparta de lo pedido @property {boolean} [libre] si no hace falta que se vea ese punto
 */

/** De giro, alza y distancia a dónde va la cámara. */
const lugar = (/** @type {T.Vector3} */ o, /** @type {number} */ g, /** @type {number} */ e, /** @type {number} */ d) => { const p = new T.Vector3(o.x + sin(g) * cos(e) * d, o.y + sin(e) * d, o.z + cos(g) * cos(e) * d); p.y = max(p.y, altura(p.x, p.z) + 1.15); return p; };

/**
 * Busca por dónde pasar. Se detiene en cada `yield`, para que se haga por partes (tapado.js: aRatos).
 * @param {any} v @param {{ tapa: any, nota: any, camara: any, deFaroles: any }} m @param {Mirada[]} pasos @returns {Generator<void, { claves: any[], mal: number } | null>}
 */
export function* compone(v, { tapa, nota, camara, deFaroles }, pasos) {
  const as = max(1.2, v.as), l = [];
  for (const q of pasos) {
    const { giro = 0, alza = 0.12, fov = 32, corre = 0, sube = 0, ve = [], pega = 1.2, fija = false } = q, a = q.a().clone(), suyas = [];
    for (const dg of fija ? [0] : GIROS) {
      let mejor = null;
      for (const de of fija ? [0] : ALZAS) for (const abre of fija ? [1] : ABRE) {
        yield;
        const H = q.alto * abre, d = H / 2 / tan((fov * PI) / 360), g = giro + dg, e = alza + de, p = lugar(a, g, e, d), o = a.clone().add(new T.Vector3(-cos(g) * corre * H * as * 0.5, sube * H * 0.5, sin(g) * corre * H * as * 0.5)), F = camara(p, o, fov);
        let mal = abs(dg) * 0.8 + abs(de) * 1.6 + (abre - 1) * 1.3;
        if (!tapa.libre(p, 1.3)) mal += 7;
        if (mal > 9 || (mejor && mal > mejor.mal)) continue;
        if (!q.libre && !tapa.llega(p, a.x, a.y, a.z, pega)) mal += 3.5;
        for (const w of ve) mal += (1 - tapa.ve(p, w)) * 4;
        if (mejor && mal > mejor.mal) continue;
        mal += tapa.cerca(F, as) * 6 + nota(F, as, ve) * 1.5 + deFaroles(F, as, d);
        if (!mejor || mal < mejor.mal) mejor = { t: q.t, g, e, d, o, fov, a, mal, paso: q };
      }
      if (mejor) suyas.push(mejor);
    }
    if (!suyas.length) return null;
    l.push(suyas);
  }
  // De una mirada a la otra: el camino entero que menos estorbos tenga.
  for (const c of l[0]) Object.assign(c, { total: c.mal, viene: null });
  for (let i = 1; i < l.length; i++) for (const c of l[i]) {
    c.total = Infinity;
    for (const b of l[i - 1]) {
      const dt = max(1, c.t - b.t), gira = abs(c.g - b.g) / dt;
      let n = b.total + c.mal + max(0, gira - GIRA) * 40 + gira * 3;
      if (n >= c.total) continue;
      yield;
      for (const u of [0.2, 0.4, 0.6, 0.8]) {
        const o = b.o.clone().lerp(c.o, u), p = lugar(b.a.clone().lerp(c.a, u), mezcla(b.g, c.g, u), mezcla(b.e, c.e, u), exp(mezcla(log(b.d), log(c.d), u)));
        if (!tapa.libre(p, 1)) n += 2.6;
        n += 0.8 * nota(camara(p, o, mezcla(b.fov, c.fov, u)), as, []) + (u === 0.4 || u === 0.6 ? tapa.cerca(camara(p, o, mezcla(b.fov, c.fov, u)), as) * 3 : 0);
        if (n >= c.total) break;
      }
      if (n < c.total) { c.total = n; c.viene = b; }
    }
  }
  let c = l[l.length - 1].reduce((a, b) => (b.total < a.total ? b : a));
  const claves = [], mal = c.total / l.length;
  while (c) { claves.unshift(c); c = c.viene; }
  return { claves, mal };
}

/**
 * La cámara de una toma ya compuesta: por las miradas, sin pararse, y con lo que se mueva.
 * @param {any} v @param {any[]} claves @param {{ dura: number, cada?: (t: number, dt: number) => void, acaba?: () => void }} op `cada`: lo que pasa mientras, por segundo de la toma
 */
export function rueda(v, claves, { dura, cada }) {
  const T0 = claves[0].t, via = ruta([[-1, ...clave(claves[0])], ...claves.map((c) => [c.t - T0, ...clave(c)]), ...(claves[claves.length - 1].t < dura ? [[dura, ...clave(claves[claves.length - 1])]] : [])].map(([t, ...x]) => [t + 1, ...x]), dura + 1, 0.8);
  /** Lo que se ha movido cada cosa desde que se buscó el camino. */
  const va = claves.map(() => new T.Vector3()), D = new T.Vector3(), w = new T.Vector3();
  let de = v.reloj, ya = 0;
  const enPose = (/** @type {number} */ t) => {
    const q = via(t + 1), n = claves.length;
    let i = 1;
    while (i < n - 1 && claves[i].t - T0 < t) i++;
    if (n > 1) { const u = tope((t + T0 - claves[i - 1].t) / (claves[i].t - claves[i - 1].t || 1)); D.lerpVectors(va[i - 1], va[i], u * u * (3 - 2 * u)); } else D.copy(va[0]);
    const o = q.o.clone().add(D), a = new T.Vector3(q.p.x, q.p.y, q.p.z), c = centro(t).add(D);
    return { p: lugar(c, a.x, a.y, exp(a.z)), o, fov: q.fov, aire: 0.2 };
  };
  /** El punto alrededor del que se mira, alisado igual que lo demás. */
  const medio = ruta([[-1, claves[0].a.toArray(), [0, 0, 0], 0, 0], ...claves.map((c) => [c.t - T0, c.a.toArray(), [0, 0, 0], 0, 0]), ...(claves[claves.length - 1].t - T0 < dura ? [[dura, claves[claves.length - 1].a.toArray(), [0, 0, 0], 0, 0]] : [])].map(([t, ...x]) => [t + 1, ...x]), dura + 1, 0.8), centro = (/** @type {number} */ t) => medio(t + 1).p;
  return {
    get toma() { return enPose(ya); }, get quien() { return null; },
    get sale() { return enPose(dura); },
    arranca() { de = v.reloj; ya = 0; },
    pose(/** @type {number} */ t, /** @type {number} */ dt) {
      const k = 1 - exp(-dt * 1.3);
      claves.forEach((c, i) => { w.copy(c.paso.a()).sub(c.a); if (w.length() < 9) va[i].lerp(w, k); });
      ya = tope(t - de - IDA, 0, dura);
      cada?.(ya, dt);
      return enPose(ya);
    },
  };
}
const clave = (/** @type {any} */ c) => [[c.g, c.e, log(c.d)], c.o.toArray(), c.fov, 0.2];
