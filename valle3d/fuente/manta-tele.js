// (819) «La manta en el telar», una toma de la tele (tomas-guion.js): del camino, con un farol por cada semana, a quien teje en la plaza una franja por cada semana; y de vuelta arriba, al farol de la de
// ahora. El telar (telar-tele.js) se pone cuando la cámara ya no mira la plaza y se quita cuando vuelve a dejar de mirarla: nadie lo ve aparecer. Aquí se busca quién teje y dónde cabe.
import * as T from 'three';
import { largo, telar, teje } from './telar-tele.js';
import { enLargo } from './terreno.js';
import { paso } from './util.js';

const { abs, cos, hypot, max, min, sin, tan, PI } = Math, V = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => new T.Vector3(x, y, z), fijo = (/** @type {T.Vector3} */ p) => () => p;
/** Quién teje, por orden: la abuela y, si a esa hora anda en otra cosa, quien sepa de hilos o de paños; y si no, cualquier grande de la plaza con las patitas libres. El cartero y quien toca tienen lo suyo. */
const TEJEN = ['abuela', 'redera', 'vidriera', 'maestra', 'colmenera', 'panadera'], NO_TEJEN = ['cartero', 'musico', 'farolero', 'globero'];
/** Lo que tarda el vuelo de ida, y a los cuántos segundos de la toma ya tiene que estar tejiendo. */
const VUELO = 6, LISTA = 2.4, DURA = 48;
/** Medio ancho del telar con su canasta, y a qué distancia pasan los demás sin estorbar. */
const MEDIO = 1.6, AIRE = 1.5;

/** Dónde cabe: el sitio de quien teje, el telar y lo que se tiende por delante, sin nadie que pase por ahí mientras dura, tampoco entre el telar y la cámara. Los mejores primero. Un rato en cada cuadro. */
async function sitios(/** @type {any} */ q, /** @type {number} */ L, /** @type {any} */ { gente, tapa, visitas, v }) {
  const cuadro = () => new Promise((ya) => { v.alCuadro(ya); }), quietos = gente.filter((/** @type {any} */ w) => w !== q).map((/** @type {any} */ w) => [w.x, w.z]), l = [];
  /** Por dónde andará cada quien, segundo a segundo. @type {number[][]} */
  const pasan = [];
  for (let u = 2; u < 56; u += 1) { pasan.push(...visitas.pasan(q.s, [v.reloj + u])); if (u % 3 === 0) await cuadro(); }
  for (let x = -57; x < -18.5; x += 1) {
    if (x % 4 === 0) await cuadro();
    if (v.apagado) return [];
    for (let z = 96; z < 105; z += 0.75) {
      const lejos = hypot(x - q.x, z - q.z);
      if (lejos > 17 || !visitas.cabe(x, z)) continue;
      const z0 = z + 0.9, z1 = z + L, entra = (/** @type {number[]} */ [a, b], /** @type {number} */ aire) => a > x - MEDIO - aire && a < x + MEDIO + 0.6 + aire && b > z - aire && b < z1 + aire;
      if ([...pasan, ...quietos].some((p) => entra(p, AIRE))) continue;
      let cabe = true;
      for (let b = z0; cabe && b < z1 + 0.3; b += 0.8) for (const a of [-MEDIO, 0, MEDIO + 0.5]) if (!visitas.enPlaza(x + a, b) || !visitas.cabe(x + a, b) || !tapa.libre(V(x + a, q.y + 1.1, b), 0.25)) { cabe = false; break; }
      if (!cabe) continue;
      // Por delante, entre el telar y quien mira: de cerca nadie pasa; más allá, los menos. Y que se le vea la cara desde ahí.
      const cruza = (/** @type {number} */ de, /** @type {number} */ a1, /** @type {number} */ m) => pasan.filter(([a, b]) => b > z + de && b < z + a1 && abs(a - x) < m).length, cerca = cruza(1, 8, 2.6), ve = tapa.ve(V(x, q.y + 3.4, z + 11), { ...q, x, z });
      if (cerca > 2) continue;
      // Ni nadie pegado a un lado o justo detrás: de cerca se le mete en el cuadro y es la mitad de la escena.
      const pegado = quietos.reduce((/** @type {number} */ n, /** @type {number[]} */ [a, b]) => max(n, b < z1 ? 4.6 - hypot(a - x, b - z) : 0, b < z && b > z - 8 && abs(a - x) < 1.3 ? 1.5 : 0), 0);
      l.push({ x, z, mal: lejos * 0.35 + cerca * 2 + cruza(8, 15, 3.4) * 0.25 + pegado * 1.6 + (1 - ve) * 8 });
    }
  }
  return l.sort((a, b) => a.mal - b.mal);
}

/** @param {any} h lo que sabe actos.js @returns {Promise<any>} */
export async function manta(h) {
  const { gente, hermanos, v, visitas, tonos } = h, libres = gente.filter((/** @type {any} */ w) => w.alto > 2.9 && !NO_TEJEN.includes(w.quien) && !hermanos.has(w.s) && w.anda < 0.05 && visitas.puede(w.s)), q = TEJEN.map((k) => libres.find((/** @type {any} */ w) => w.quien === k)).find(Boolean) ?? libres[0];
  if (!q || v.farolero || v.seVa(q.s) < 75) return null;
  const semanas = tonos?.length ? tonos : Array.from({ length: 30 }, (_, i) => [2, 0, 3, 1, 4, 0][i % 6]), L = largo(semanas.length);
  /** @type {{ x: number, z: number, llega: number } | null} */
  let va = null;
  const t0 = { llega: Infinity }, manos = { puesto: false, fin: false, visto: v.reloj };
  const gesto = (/** @type {number} */ u) => (manos.puesto && u > t0.llega ? conCalma(teje(u - t0.llega), paso(0, 0.9, u - t0.llega)) : {});
  for (const k of (await sitios(q, L, h)).slice(0, 5)) {
    await new Promise((ya) => { v.alCuadro(ya); });
    if (v.apagado || !visitas.puede(q.s)) return null;
    for (const luego of [0.4, 2, 4]) {
      // De vuelta, el telar le estorba como cualquier mueble: lo rodea.
      const tarda = visitas.manda(q.s, [k.x, k.z], [k.x, k.z + 6], gesto, luego, { estorba: [[k.x - MEDIO, k.x + MEDIO + 0.6, k.z + 1, k.z + L]] });
      if (tarda !== null) { va = { ...k, llega: v.reloj + tarda + 1.1 }; break; }
    }
    if (va) break;
  }
  if (!va) return null;
  const { x, z } = va, y = q.y, llena = Boolean(q.s.huesos[0].userData.arte?.brazos?.some((/** @type {any} */ b) => b.llena)), t = telar(semanas), caja = new T.Box3(V(x - MEDIO - 0.3, y, z), V(x + MEDIO + 1, y + 2.2, z + L + 0.5)), F = new T.Frustum(), M = new T.Matrix4();
  t0.llega = max(va.llega, v.reloj + VUELO - 1);
  t.grupo.position.set(x, y, z);
  t.grupo.scale.setScalar(q.alto / 3.2);
  v.compila(t.grupo.children.flatMap((/** @type {any} */ o) => (o.isMesh ? [o] : o.children)));
  const seVe = () => { v.cam.updateMatrixWorld(); return F.setFromProjectionMatrix(M.multiplyMatrices(v.cam.projectionMatrix, v.cam.matrixWorldInverse)).intersectsBox(caja); };
  // Lo cuida cada cuadro, aunque una compra corte la toma: se pone y se quita solo si nadie lo está viendo.
  const cuida = () => {
    if (v.apagado) { t.quita(); return; }
    const u = v.reloj;
    if (!manos.puesto) {
      if (manos.fin || u - manos.visto > 20) { t.quita(); return; } // se cortó antes de ponerlo
      if (!seVe()) { manos.puesto = true; v.e.add(t.grupo); if (llena) q.s.suelta(0); }
    } else if ((manos.fin || u - manos.visto > 2) && !seVe()) { t.quita(); if (llena) q.s.suelta(1); return; }
    if (manos.puesto) t.mueve(u - t0.llega, 34);
    v.alCuadro(cuida);
  };
  v.alCuadro(cuida);
  const ella = { ...q, x, z, g: 0, anda: 0 }, sale = max(v.reloj + VUELO, t0.llega - LISTA), lazo = (/** @type {number} */ zz, /** @type {number} */ yy) => fijo(V(x, y + yy, z + zz)), faroles = v.faroles.todos(), ultimo = faroles[faroles.length - 1], tu = enLargo(v.hoy).p;
  // Se empieza en el camino, en un tramo desde el que el vuelo a la plaza no le pase pegado al globo.
  const ojo = (/** @type {T.Vector3} */ a, /** @type {number} */ d, /** @type {number} */ g, /** @type {number} */ e) => V(a.x + sin(g) * cos(e) * d, 0, a.z + cos(g) * cos(e) * d), G = v.globo ? v.elGlobo.grupo.position : V(0, 0, 999), llega = ojo(V(x, y, z + 1.5), 13, 0.24, 0.3);
  const arribas = [0.3, 0.18, 0.45, 0.6, 0.75].map((k) => faroles[Math.round((faroles.length - 1) * k)]).filter(Boolean).map((f) => V(f.x, f.y + 1.5, f.z)), deGlobo = (/** @type {T.Vector3} */ a) => new T.Line3(ojo(a, 7.5 / tan((17 * PI) / 180), 0.1, 0.06), llega).closestPointToPoint(V(G.x, 0, G.z), true, new T.Vector3()).distanceTo(V(G.x, 0, G.z));
  const arriba = arribas.find((a) => deGlobo(a) > 14) ?? arribas.sort((a, b) => deGlobo(b) - deGlobo(a))[0] ?? V(-4, 8, 50), lejos = min(1, L / 5);
  let aviso = false;
  return {
    dura: DURA, tope: 2.6, con: [q.quien], en: () => sale - v.reloj, gente: gente.map((/** @type {any} */ w) => (w === q ? ella : w)),
    cada(/** @type {number} */ s) {
      manos.visto = v.reloj;
      if (s < DURA - 3.5) visitas.quedense(); else manos.fin = true;
      if (!aviso && s > DURA - 3 && ultimo) { aviso = true; v.faroles.aviva(ultimo.i, v.reloj, 2.4); } // el farol de esta semana, el mismo de la franja que se acaba de tejer
    },
    pasos: [
      { t: 0, a: fijo(arriba), alto: 15, giro: 0.1, alza: 0.06, fov: 34, libre: true, aire: true },
      { t: 6.5, a: lazo(1.5, 1.3), alto: 5.6 + 1.2 * lejos, giro: 0.24, alza: 0.3, corre: 0.06, ve: [ella], pared: true, libre: true },
      // De la cintura para arriba y las patitas: `detalle`, que no le pide que quepa entera; y las casas que quedan detrás no estorban (`pared`).
      { t: 14, a: lazo(0.7, 2.05), alto: 3.1, giro: 0.14, alza: 0.1, detalle: [ella], pared: true, pega: 2.4, libre: true },
      { t: 20.5, a: lazo(0.7, 1.95), alto: 2.7, giro: -0.16, alza: 0.12, detalle: [ella], pared: true, pega: 2.4, libre: true },
      { t: 24, a: lazo(1.25, 1.24), alto: 1.7, giro: -0.1, alza: 0.08, detalle: [ella], pared: true, pega: 2.4, libre: true },
      { t: 31, a: lazo(1.5, 1.4), alto: 5 + 0.5 * lejos, giro: -0.3, alza: 0.46, ve: [ella], pared: true, pega: 2, libre: true },
      { t: 37.5, a: lazo(0.4, 1.75), alto: 4.3, giro: 0.1, alza: 0.1, ve: [ella], pared: true, pega: 2.4, libre: true },
      { t: 42, a: lazo(1, 2), alto: 9.5, giro: 0.06, alza: 0.2, fov: 34, pared: true, libre: true, ve: [ella] },
      { t: DURA, a: fijo(V(tu.x, tu.y + 1.5, tu.z)), alto: 15, giro: 0.04, alza: 0.04, fov: 36, libre: true, aire: true },
    ],
  };
}
/** Empieza a tejer poco a poco. */
function conCalma(/** @type {any} */ h, /** @type {number} */ k) { return k >= 1 ? h : { ...h, baja: h.baja * k, gira: h.gira * k, mece: h.mece * k, manos: h.manos.map((/** @type {any} */ m) => ({ capas: [[m, k]] })) }; }
