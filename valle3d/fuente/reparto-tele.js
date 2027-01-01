// (819) «El cartero en su reparto»: va de un vecino a otro y a cada uno le da su carta, de mano en mano. Aquí, a quiénes, en qué orden y lo que hace cada quien; por dónde camina lo sabe de-visita.js y cómo se
// mira, tomas-guion.js. Quien la recibe se queda en su sitio: solo deja un momento lo que hacía.
import * as T from 'three';
import { sobre } from './cartero-tele.js';
import { TOMA } from './gestos.js';
import { mate } from './materiales.js';
import { mezcla, paso } from './util.js';

const { abs, cos, hypot, max, min, sin } = Math;
/** De qué lados puede pararse, en radianes desde el costado; a cuánto se para de quien la recibe; cuánto se está; a los cuántos segundos de la última la guardan todos; lo que puede tardar en salir; y a los cuántos segundos la da, la suelta y busca la que sigue en su bolsa. */
const LADOS = [0, 0.3, -0.25, 0.6, 0.9], JUNTO = 2.65, QUEDA = 5, GUARDA = 10, ESPERA = [3.5, 5, 6.5, 8, 10, 12], DA = 0.5, PASA = [1.15, 1.8], OTRA = 3.4;
const entre = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ c, /** @type {number} */ d, /** @type {number} */ t) => paso(a, b, t) * (1 - paso(c, d, t));
/** De qué lado se les mira a los dos: casi de frente a quien la recibe. */
export const deLado = (/** @type {number} */ g, /** @type {number} */ al) => max(-0.7, min(0.7, g + al * 0.45));
/** Si `k` queda parado entre la cámara y ese punto. */
export const delante = (/** @type {any} */ k, /** @type {number} */ x, /** @type {number} */ z, /** @type {number} */ g, ancho = 1.9) => { const a = k.x - x, b = k.z - z, l = a * sin(g) + b * cos(g); return k.y < 3 && l > 0.6 && l < 7 && abs(a * cos(g) - b * sin(g)) < ancho; };
/** Lo que ya tenía en la patita y, encima, lo de ahora. @param {any} m @param {any[]} l */
const encima = (m, l) => ({ capas: [...(m?.capas ?? (Array.isArray(m) ? [[m[0], 1], [m[1], m[2]]] : m ? [[m, 1]] : [])), ...l] });
/** Con la patita así no tiene nada en ella: la puede estirar. */
const VACIA = ['panza', 'junta'], vacia = (/** @type {any} */ p) => !p || (p.capas ? p.capas.every((/** @type {any[]} */ [q]) => vacia(q)) : Array.isArray(p) ? vacia(p[0]) && vacia(p[1]) : VACIA.some((n) => /** @type {any} */ (TOMA)[n] === p));
/** Ni camina, ni toca, ni duerme, ni está en una escena con otro. @param {any} h */
const deja = (h) => !(h.anda > 0.02 || h.toca || h.afina > 0.02 || h.propio || h.duerme || h.aire || h.brinca);
/** Dónde recibe la carta cada quien: el punto se cuelga una sola vez de su patita. @type {WeakMap<any, T.Object3D>} */
const PALMA = new WeakMap();
const palma = (/** @type {any} */ s) => { let o = PALMA.get(s); if (!o) { PALMA.set(s, (o = new T.Object3D())); o.rotation.set(-0.35, 0.25, 0.06); o.position.set(-3, 5.4, 1.5); s.da(0, o, TOMA.vaso); } return o; };

/**
 * Manda al cartero. Devuelve a quiénes va, dónde se para con cada uno y cuándo sale y llega; o nada, si ahora no hay a quién. Se busca por ratos, para que la portada siga pareja mientras tanto.
 * @param {any} q el cartero @param {{ gente: any[], hermanos: Set<any>, v: any, tapa: any, visitas: any }} h
 */
export async function reparte(q, { gente, hermanos, v, tapa, visitas }) {
  if (!visitas.puede(q.s) || !deja({ ...visitas.haciendo(q.s), anda: 0 })) return null;
  /** Lo que estorba desde donde se les mira: lo que tape a quien la recibe o se meta en el suelo de enfrente (el techito del nacimiento, en diciembre). */
  const estorba = (/** @type {any} */ { w, x, z, g, al }) => {
    const r = deLado(g, al), a = (x + w.x) / 2, b = (z + w.z) / 2, c = new T.Vector3(a + 12 * sin(r), w.y + 3.1, b + 12 * cos(r));
    return (1 - tapa.ve(c, w)) * 5 + [1.2, 2.6].reduce((n, d) => n + (tapa.llega(c, a + d * sin(r), w.y + 0.45, b + d * cos(r), 0.3) ? 0 : 2.5), 0);
  };
  const pueden = gente.filter((w) => w !== q && w.quien !== 'tu' && !hermanos.has(w.s) && !w.s.suple && !w.s.cede && !w.s.visita && w.anda < 0.05 && w.y < 2.5 && w.s.hace && w.x < -14 && w.x > -62 && w.z > 94 && cos(w.g) > 0.45).filter((w) => { const h = visitas.haciendo(w.s); return deja(h) && vacia(h.manos?.[0]); }).flatMap((w) => {
    // Del lado de la patita con que la da, o un poco más adelante o más atrás si ahí hay algo: los dos quedan de cara a quien mira. De los que sirven, el primero sin nada delante y, si todos tienen algo, el que menos.
    let mejor = null;
    for (const al of LADOS) {
      const k = { w, x: w.x - cos(w.g + al) * JUNTO, z: w.z + sin(w.g + al) * JUNTO, g: w.g, al, tapan: 0 };
      if (!visitas.cabe(k.x, k.z) || !tapa.libre(new T.Vector3(k.x, w.y + 1.3, k.z), 0.8) || gente.some((o) => o !== q && o !== w && (hypot(o.x - k.x, o.z - k.z) < 2.2 || (o.anda < 0.05 && delante(o, (k.x + w.x) / 2, (k.z + w.z) / 2, deLado(w.g, al)))))) continue;
      k.tapan = estorba(k);
      if (!mejor || k.tapan < mejor.tapan) mejor = k;
      if (k.tapan < 2) break;
    }
    return mejor ? [mejor] : [];
  });
  const lejos = (/** @type {any} */ a, /** @type {any} */ b) => hypot(a.x - b.x, a.z - b.z);
  // Lo que se camina de verdad, con sus vueltas: por la fuente o por entre la gente no es lo mismo que en línea recta. Cada tramo, en un cuadro distinto.
  /** @type {Map<any, Map<any, { dura: number, atras: number }>>} */
  const tramos = new Map();
  for (const a of [q, ...pueden]) {
    tramos.set(a, new Map());
    for (const b of pueden) if (a !== b) { await new Promise((ya) => { v.alCuadro(ya); }); if (v.apagado || !visitas.puede(q.s)) return null; tramos.get(a)?.set(b, visitas.mide(q.s, a === q ? null : [a.x, a.z], [b.x, b.z])); }
  }
  /** Con cuántos más está: entre varios no se ve a quién se la da. */
  const entran = (/** @type {any} */ k) => gente.filter((w) => w !== q && w !== k.w && w.anda < 0.05 && hypot(w.x - k.w.x, w.z - k.w.z) < 5).length;
  /** Los órdenes posibles, de tres o de dos: que camine, pero no todo el rato ni de espaldas, y que lo reciba quien está más a la vista. @type {{ l: any[], mal: number }[]} */
  const ordenes = [];
  for (const a of pueden) for (const b of pueden) {
    if (a === b || lejos(a, b) < 3.5) continue;
    for (const c of [null, ...pueden]) {
      if (c && (c === a || c === b || lejos(b, c) < 3.5)) continue;
      const l = c ? [a, b, c] : [a, b], va = l.map((k, i) => /** @type {{ dura: number, atras: number }} */ (tramos.get(i ? l[i - 1] : q)?.get(k))), suma = (/** @type {(x: any) => number} */ f, /** @type {any[]} */ de) => de.reduce((n, x) => n + f(x), 0);
      ordenes.push({ l, mal: abs(suma((x) => x.dura, va) - 12) * 0.25 + suma((x) => x.atras * 0.6 + max(0, x.dura - 6) * 0.6, va) + suma((k) => entran(k) ** 2 * 0.9 + k.tapan, l) + (c ? 0 : 3) });
    }
  }
  ordenes.sort((a, b) => a.mal - b.mal);
  /** @type {any} */
  const est = { fin: Infinity, u: -99 }, cartas = [], tenia = q.s.suelto.scale.x;
  // Sale cuando su paseo lo deje: ahora, o en unos segundos si así va con quien mejor se ve.
  for (const [luego, { l }] of ESPERA.flatMap((e) => ordenes.slice(0, 4).map((o) => /** @type {[number, any]} */ ([e, o]))).sort((a, b) => a[0] * 0.5 + a[1].mal - b[0] * 0.5 - b[1].mal)) {
    await new Promise((ya) => { v.alCuadro(ya); });
    if (v.apagado || !visitas.puede(q.s)) return null;
    const T0 = v.reloj + luego;
    /** @type {number[]} */
    let horas = [];
    const sitios = l.map(({ x, z, g, al }, i) => ({
      a: [x, z], hacia: [x + sin(g + 0.12 + al * 0.6), z + cos(g + 0.12 + al * 0.6)], queda: i < l.length - 1 ? QUEDA : 0,
      // Se la da estirando la patita, le dice adiós con la otra y saca de la bolsa la que sigue.
      gesto(/** @type {number} */ u) {
        const w = u - (horas[i] ?? Infinity), da = entre(DA, DA + 0.6, PASA[1] - 0.1, PASA[1] + 0.6, w), hola = entre(2.3, 2.7, 3.7, 4.1, w), ultima = i === l.length - 1, busca = ultima ? 0 : entre(OTRA - 0.5, OTRA, OTRA + 0.5, OTRA + 1.1, w), fin = ultima ? paso(4.6, 5.2, w) : 0;
        return { gira: 0.6 * entre(-0.6, 0.1, 3.9, 4.6, w), baja: 0.22 * da + 0.35 * busca, ladea: 0.05 * da, saluda: max(hola, fin * (0.5 + 0.5 * sin(u * 0.9))), brazo: -1, mece: 0.25 * sin(u * 1.3) + 0.35 * hola * sin(u * 5), manos: [null, { capas: [[TOMA.recibe, da], [TOMA.panza, busca]] }] };
      },
    }));
    const cuadro = (/** @type {number | null} */ u) => {
      if (u === null) { est.fin = min(est.fin, est.u); q.s.suelta(tenia); for (const c of cartas) c.removeFromParent(); cartas[0]?.geometry.dispose(); return; }
      est.u = u;
      const queda = est.fin < Infinity ? 1 - paso(est.fin, est.fin + 0.7, u) : 1;
      let lleva = mezcla(tenia, 1, paso(T0, T0 + 0.6, u));
      l.forEach((k, i) => {
        const w = u - horas[i], c = cartas[i], va = paso(PASA[0], PASA[1], w);
        c.visible = w > PASA[0] && queda > 0.01;
        if (w > PASA[0]) lleva = i === l.length - 1 ? 0 : paso(OTRA, OTRA + 0.4, w);
        if (!c.visible) return;
        ponEn(k.w.s, palma(k.w.s), P1, Q1);
        if (va < 1) { ponEn(q.s, q.s.suelto, P0, Q0, [22.5, 37.4, 27.4]); P1.lerpVectors(P0, P1.clone(), va); Q1.slerpQuaternions(Q0, Q1.clone(), va); }
        c.position.copy(P1); c.quaternion.copy(Q1); c.scale.setScalar(0.42 * (k.w.alto / 3.55) ** 0.5 * queda);
      });
      q.s.suelta(lleva);
    };
    const primero = sitios[0];
    if (visitas.manda(q.s, primero.a, primero.hacia, primero.gesto, luego, { queda: QUEDA, siguen: sitios.slice(1), cuadro }) === null) continue;
    horas = visitas.horas(q.s);
    est.fin = horas[horas.length - 1] + GUARDA;
    const papel = mate(), forma = sobre([1.36, 0.94]).geometria();
    l.forEach((k, i) => {
      const c = new T.Mesh(forma, papel); c.castShadow = true; c.visible = false; v.e.add(c); cartas.push(c);
      recibe(k.w.s, horas[i], est);
    });
    return { l, horas, sale: T0 };
  }
  return null;
}
const P0 = new T.Vector3(), P1 = new T.Vector3(), Q0 = new T.Quaternion(), Q1 = new T.Quaternion(), QM = new T.Quaternion().setFromEuler(new T.Euler(-0.2, -0.2, -0.12)), QN = new T.Quaternion();
/** Dónde está eso ahora, en el mundo. */
function ponEn(/** @type {any} */ s, /** @type {any} */ o, /** @type {T.Vector3} */ p, /** @type {T.Quaternion} */ q, /** @type {number[] | null} */ punto = null) {
  s.obj.updateMatrixWorld(true);
  o.getWorldQuaternion(q);
  if (punto) { q.multiply(QM); o.localToWorld(p.set(...punto)); } else o.getWorldPosition(p);
}
/** Lo ve venir, estira la patita, la recibe, brinca si es de los chicos, y se queda leyendo de quién es. */
function recibe(/** @type {any} */ s, /** @type {number} */ T1, /** @type {any} */ est) {
  s.suple = (/** @type {number} */ u, /** @type {any} */ o) => {
    const h = o.hace(u, o), w = u - T1, fuera = est.fin < Infinity ? paso(est.fin, est.fin + 0.9, u) : 0, k = (1 - fuera) * (1 - (h.anda ?? 0));
    if (fuera >= 1 || abs(u - (o.vioRep ?? u)) > 3) { s.suple = null; o.vioRep = undefined; return h; }
    o.vioRep = u;
    const ve = entre(-1.8, -0.8, 3.9, 4.8, w) * k, pide = entre(DA + 0.1, DA + 0.7, PASA[1] - 0.2, PASA[1] + 0.5, w) * k, tiene = paso(PASA[1] - 0.2, PASA[1] + 0.5, w) * k, gusto = entre(2, 2.4, 3.6, 4.2, w) * k, lee = entre(4.4, 5.2, 11, 12, w) * k;
    return { ...h, gira: mezcla(h.gira ?? 0, -0.6, ve) + 0.12 * lee * sin(w * 1.4), baja: mezcla(h.baja ?? 0, 0.1, max(ve, tiene)) + 0.55 * lee, cielo: (h.cielo ?? 0) * (1 - tiene) + 0.12 * gusto, mece: (h.mece ?? 0) + 0.5 * gusto * sin(u * 6), saluda: (h.saluda ?? 0) * (1 - max(ve, tiene)), manos: [encima(h.manos?.[0], [[TOMA.recibe, pide], [TOMA.vaso, tiene]]), h.manos?.[1] ?? null] };
  };
}
