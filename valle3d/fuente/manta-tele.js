// (819) «La manta en el telar», una toma de la tele (tomas-guion.js): del camino, con un farol por cada semana, a quien teje en la plaza una franja por cada semana; y de vuelta arriba, al farol de la de
// ahora. El telar (telar-tele.js) se pone cuando la cámara ya no mira la plaza y se quita cuando vuelve a dejar de mirarla: nadie lo ve aparecer. Aquí se busca quién teje y dónde cabe.
import * as T from 'three';
import { largo, telar, teje } from './telar-tele.js';
import { enLargo } from './terreno.js';
import { paso } from './util.js';

const { hypot, max, min } = Math, V = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => new T.Vector3(x, y, z), fijo = (/** @type {T.Vector3} */ p) => () => p;
/** Quién teje, por orden: la abuela y, donde no está a esa hora, quien sepa de hilos o de paños. */
const TEJEN = ['abuela', 'redera', 'vidriera', 'maestra', 'panadera'];
/** Lo que tarda el vuelo de ida, y a los cuántos segundos de la toma ya tiene que estar tejiendo. */
const VUELO = 6, LISTA = 2.4, DURA = 48;
/** Medio ancho del telar con su canasta, y a qué distancia pasan los demás sin estorbar. */
const MEDIO = 1.6, AIRE = 1.5;

/** Dónde cabe: el sitio de quien teje, el telar y lo que se tiende por delante, sin nadie que pase por ahí mientras dura. Los mejores primero. */
function sitios(/** @type {any} */ q, /** @type {number} */ L, /** @type {any} */ { gente, tapa, visitas, v }) {
  const pasan = visitas.pasan(q.s, [0, 8, 16, 24, 32, 40, 48, 56].map((u) => v.reloj + u)), quietos = gente.filter((/** @type {any} */ w) => w !== q).map((/** @type {any} */ w) => [w.x, w.z]), l = [];
  for (let x = -57; x < -18.5; x += 1) for (let z = 96; z < 105; z += 0.75) {
    const lejos = hypot(x - q.x, z - q.z);
    if (lejos > 17 || !visitas.cabe(x, z)) continue;
    const z0 = z + 0.9, z1 = z + L, entra = (/** @type {number[]} */ [a, b], /** @type {number} */ aire) => a > x - MEDIO - aire && a < x + MEDIO + 0.6 + aire && b > z - aire && b < z1 + aire;
    if ([...pasan, ...quietos].some((p) => entra(p, AIRE))) continue;
    let cabe = true;
    for (let b = z0; cabe && b < z1 + 0.3; b += 0.8) for (const a of [-MEDIO, 0, MEDIO + 0.5]) if (!visitas.enPlaza(x + a, b) || !visitas.cabe(x + a, b) || !tapa.libre(V(x + a, q.y + 1.1, b), 0.25)) { cabe = false; break; }
    if (!cabe) continue;
    // Que nadie quede entre el telar y quien mira, y que se le vea la cara desde ahí.
    const delante = [...pasan, ...quietos].filter(([a, b]) => b > z1 && b < z1 + 9 && Math.abs(a - x) < 2.4 + 0.12 * (b - z1)).length, ve = tapa.ve(V(x, q.y + 3.4, z + 11), { ...q, x, z });
    l.push({ x, z, mal: lejos * 0.35 + delante * 0.5 + (1 - ve) * 8 });
  }
  return l.sort((a, b) => a.mal - b.mal);
}

/** @param {any} h lo que sabe actos.js @returns {Promise<any>} */
export async function manta(h) {
  const { gente, hermanos, v, visitas, tonos } = h, q = TEJEN.map((k) => gente.find((/** @type {any} */ w) => w.quien === k && !hermanos.has(w.s) && w.anda < 0.05 && visitas.puede(w.s))).find(Boolean);
  if (!q || v.farolero || v.seVa(q.s) < 75) return null;
  const semanas = tonos?.length ? tonos : Array.from({ length: 30 }, (_, i) => [2, 0, 3, 1, 4, 0][i % 6]), L = largo(semanas.length);
  /** @type {{ x: number, z: number, llega: number } | null} */
  let va = null;
  const t0 = { llega: Infinity }, manos = { puesto: false, fin: false, visto: v.reloj };
  const gesto = (/** @type {number} */ u) => (manos.puesto && u > t0.llega ? conCalma(teje(u - t0.llega), paso(0, 0.9, u - t0.llega)) : {});
  for (const k of sitios(q, L, h).slice(0, 5)) {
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
  const ella = { ...q, x, z, g: 0, anda: 0 }, sale = max(v.reloj + VUELO, t0.llega - LISTA), lazo = (/** @type {number} */ zz, /** @type {number} */ yy) => fijo(V(x, y + yy, z + zz)), faroles = v.faroles.todos(), f = faroles[Math.round((faroles.length - 1) * 0.3)], ultimo = faroles[faroles.length - 1], tu = enLargo(v.hoy).p;
  const arriba = f ? V(f.x, f.y + 1.5, f.z) : V(-4, 8, 50), lejos = min(1, L / 5);
  let aviso = false;
  return {
    dura: DURA, con: [q.quien], en: () => sale - v.reloj, gente: gente.map((/** @type {any} */ w) => (w === q ? ella : w)),
    cada(/** @type {number} */ s) {
      manos.visto = v.reloj;
      if (s < DURA - 3.5) visitas.quedense(); else manos.fin = true;
      if (!aviso && s > DURA - 3 && ultimo) { aviso = true; v.faroles.aviva(ultimo.i, v.reloj, 2.4); } // el farol de esta semana, el mismo de la franja que se acaba de tejer
    },
    pasos: [
      { t: 0, a: fijo(arriba), alto: 15, giro: 0.1, alza: 0.06, fov: 34, libre: true, aire: true },
      { t: 6.5, a: lazo(1.5, 1.3), alto: 5.6 + 1.2 * lejos, giro: 0.24, alza: 0.3, corre: 0.06, ve: [ella], libre: true },
      { t: 14, a: lazo(0.7, 2.05), alto: 2.9, giro: 0.14, alza: 0.1, ve: [ella], pega: 2.4, libre: true },
      { t: 20.5, a: lazo(0.7, 1.95), alto: 2.6, giro: -0.16, alza: 0.12, ve: [ella], pega: 2.4, libre: true },
      { t: 24, a: lazo(1.25, 1.24), alto: 1.5, giro: -0.1, alza: 0.16, detalle: [ella], pega: 2.4, libre: true },
      { t: 31, a: lazo(1.7, 1.2), alto: 4.1 + 0.6 * lejos, giro: -0.3, alza: 0.52, ve: [ella], pega: 2, libre: true },
      { t: 37.5, a: lazo(0.4, 2.1), alto: 3.6, giro: 0.1, alza: 0.08, ve: [ella], pega: 2.4, libre: true },
      { t: 42, a: lazo(1, 2), alto: 9.5, giro: 0.06, alza: 0.2, fov: 34, libre: true, ve: [ella] },
      { t: DURA, a: fijo(V(tu.x, tu.y + 1.5, tu.z)), alto: 15, giro: 0.04, alza: 0.04, fov: 36, libre: true, aire: true },
    ],
  };
}
/** Empieza a tejer poco a poco. */
function conCalma(/** @type {any} */ h, /** @type {number} */ k) { return k >= 1 ? h : { ...h, baja: h.baja * k, gira: h.gira * k, mece: h.mece * k, manos: h.manos.map((/** @type {any} */ m) => ({ capas: [[m, k]] })) }; }
