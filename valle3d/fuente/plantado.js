// (808) Lo que se lee en un recuerdo, plantado en la ladera: dónde cabe, cómo brota y cómo se va. Qué es lo pone cada mapa (recuerdo-mundo.js): un rótulo de madera, un libro en su atril o un paño tendido entre dos agujas.
// Nada va flotando: los pies bajan hasta el suelo de verdad, midan lo que midan.
import * as T from 'three';
import { AGUA, altura } from './terreno.js';
import { paso, tope } from './util.js';

const { abs, atan2, cos, max, min, PI, sin, tan } = Math;

/**
 * El sitio, buscado en el valle de ese día: un claro junto al camino donde quepa entero, con los pies cortos, sin taparle la cara a nadie ni el camino encendido. Se mira de a poco, unos cuantos por cuadro (`busca.next()`).
 * @param {{ F: any, as: number, centro: number[], medio: number, alto: number, gente: any[], camino: any[], tapa: any, orilla?: number, pie?: number }} op `centro`, el cielo libre de su toma: lo que se usa si no hay dónde; `alto`: su medio alto entre su medio ancho; `orilla`, lo que ocupa de lado a lado con sus pies; `pie`, a cuánto del centro queda cada uno
 * @returns {Generator<null, { donde: any, ancho: number }>}
 */
export function* sitioDe({ F, as, centro, medio, alto, gente, camino, tapa, orilla = 1, pie = 0 }) {
  const t = tan((F.fov * PI) / 360), m = new T.Object3D(), inv = new T.Quaternion(), q = new T.Vector3(), suelo = (/** @type {number} */ a, /** @type {number} */ b) => max(altura(a, b), AGUA);
  m.position.copy(F.p);
  m.lookAt(F.p.clone().multiplyScalar(2).sub(F.o));
  inv.copy(m.quaternion).invert();
  const en = (/** @type {number} */ u, /** @type {number} */ v, /** @type {number} */ l) => new T.Vector3(u * t * as * l, v * t * l, -l).applyQuaternion(m.quaternion).add(F.p);
  /** Dónde sale en la pantalla, y a qué distancia. */
  const ve = (/** @type {any} */ p, sube = 0) => { q.copy(p); q.y += sube; q.sub(F.p).applyQuaternion(inv); return [q.x / (-q.z * t * as), q.y / (-q.z * t), -q.z]; };
  const osos = gente.flatMap((p) => { const h = p.alto ?? 6; return [0.2, 0.7, 1.1].map((k) => [...ve(p, h * k), 0.35 * h + 0.8]); }).filter((p) => p[2] > 3), via = camino.map((p) => ve(p, 0.3)).filter((p) => p[2] > 3), H = medio * as * alto, L = [];
  for (let l = 24; l <= 66; l += 3) for (let u = -0.66; u <= 0.67; u += 0.06) for (let v = -0.42; v <= 0.63; v += 0.07) {
    if (abs(u) + medio * orilla > 0.93 || v + H * 1.25 > 0.97) continue;
    const c = en(u, v, l), w = medio * t * as * l, h = w * alto, g = atan2(F.p.x - c.x, F.p.z - c.z), pies = [-0.8, 0, 0.8].map((s) => c.y - suelo(c.x + s * w * cos(g), c.z - s * w * sin(g))), corto = min(...pies), largo = max(...pies);
    if (corto < h * 1.12 || largo > w * 3.2) continue; // o entra en la ladera, o los pies serían de circo
    const dentro = (/** @type {number[]} */ p, mx = 0.03, my = 0.05) => abs(p[0] - u) < medio + mx && p[1] < v + H * 1.2 + my && p[1] > v - H - my;
    let nota = (largo - h) / w * 0.9 + (largo - corto) / w * 0.5 + abs(l - 38) * 0.008 + abs(v - 0.1) * 0.35;
    for (const p of osos) if (dentro(p, p[3] / (p[2] * t * as), 0.08)) nota += 4; // con lo que lleva en la mano
    for (const p of via) if (dentro(p) && p[2] > l - 2) nota += 0.16;
    L.push({ nota, c, w, h, g, largo });
  }
  L.sort((a, b) => a.nota - b.nota);
  const P = Array.from({ length: 13 }, (_, i) => i / 6 - 1).flatMap((a) => [-1, -0.55, -0.1, 0.35, 0.8, 1.2].map((b) => [a, b])); // un pino delgado también cuenta
  if (orilla > 1) for (const a of [0.14 - orilla, orilla - 0.14]) for (const b of [-1.4, -0.8, 0, 0.8, 1.2]) P.push([a, b]);
  // El primero que esté libre ya sirve; si además no tiene una casa pegada detrás, mejor: se buscan unos cuantos más.
  // Y si no hay ninguno del todo libre, el que menos pierda: antes una rama encima de una punta que el pie escondido detrás de un techo, que parece que flota.
  /** @type {any} */
  let vale = null;
  /** @type {any} */
  let casi = null;
  for (const [i, { c, w, h, g }] of L.slice(0, 2400).entries()) {
    if (vale && i > vale.i + 240) break;
    if (i % 14 === 13) yield null;
    const x = (/** @type {number} */ a, d = 0) => c.x + a * w * cos(g) + d * sin(g), z = (/** @type {number} */ a, d = 0) => c.z - a * w * sin(g) + d * cos(g);
    // Que nada lo atraviese, ni le crezca pegado, ni se le ponga delante.
    if (P.some(([a, b]) => tapa.hay(x(a * 1.04), c.y + b * h, z(a * 1.04), 0.35) || tapa.hay(x(a, 1.4), c.y + b * h, z(a, 1.4)))) continue;
    let pierde = 0;
    for (const [a, b] of P) if (!tapa.llega(F.p, x(a), c.y + b * h, z(a), 1.6) && ++pierde > 5) break;
    if (pierde > 5) continue;
    // Los pies: que se les vea casi todo, hasta el suelo.
    for (const a of pie ? [-pie, pie] : [0]) { const s = suelo(x(a), z(a)), n = [0.1, 0.35, 0.6, 0.85].filter((k) => tapa.llega(F.p, x(a), s + (c.y - h - s) * k, z(a), 1.6)).length; pierde += n > 2 ? 0 : 8 * (3 - n); }
    if (pierde) { if (!casi || pierde < casi.pierde) casi = { donde: c, ancho: w, pierde }; continue; }
    if (!P.some(([a, b]) => b > -0.6 && [-3, -6, -9].some((d) => tapa.hay(x(a, d), c.y + b * h, z(a, d))))) return { donde: c, ancho: w };
    vale ??= { i, donde: c, ancho: w };
  }
  if (vale ?? casi) return vale ?? casi;
  const borde = 0.93 - medio * orilla, c = en(max(-borde, min(borde, centro[0])), centro[1] - 0.12, 40);
  return { donde: c, ancho: medio * t * as * 40 };
}

/**
 * Lo planta: `arma(pies)` hace su cuerpo, en unidades de medio ancho igual a diez, con lo que baja el suelo a la izquierda, en medio y a la derecha; `asoma(va, fuera, t)` mueve lo suyo (las letras, las hojas).
 * @param {{ medio: number, alto: number, P: number, arma: (pies: number[]) => any, asoma?: (va: number, fuera: number, t: number) => void, listo?: (sale: any[]) => void }} op `P`: a cuánto queda cada pie del centro
 */
export function plantado({ medio, alto, P, arma, asoma, listo }) {
  const G = new T.Group(), en = new T.Vector3();
  /** @type {any} */
  let cuerpo = null, giro = 0, hondo = 30, busca = null;
  const quita = () => { if (!cuerpo) return; cuerpo.removeFromParent(); cuerpo.traverse((/** @type {any} */ o) => o.geometry?.dispose()); cuerpo = null; };
  function pone(/** @type {any} */ F, /** @type {any} */ donde, /** @type {number} */ ancho, /** @type {any[]} */ sale) {
    const k = ancho / 10;
    en.copy(donde);
    giro = atan2(F.p.x - donde.x, F.p.z - donde.z);
    quita();
    const pies = [-P, 0, P].map((x) => max(alto * 10 + 0.8, (donde.y - max(altura(donde.x + x * k * cos(giro), donde.z - x * k * sin(giro)), AGUA)) / k + 0.5));
    G.add((cuerpo = arma(pies)));
    hondo = (max(...pies) + alto * 13 + 2) * k;
    G.position.copy(donde);
    G.rotation.set(0, giro, 0);
    G.scale.setScalar(k);
    G.updateMatrixWorld(true);
    listo?.(sale);
  }
  G.visible = false;
  return Object.assign(G, {
    /** De cara a la cámara `F`. Lo busca de a poco; en una pantalla parada va más ancho. `sale`: de dónde vienen las luces. */
    coloca(/** @type {any} */ op) { busca = { F: op.F, sale: op.sale, g: sitioDe({ ...op, medio: op.as < 1.2 ? 0.72 : medio, alto, orilla: max(1, (P + 1.4) / 10), pie: P / 10 }) }; },
    /** Un paso de la búsqueda; con `ya`, hasta el final. Devuelve si ya está puesto. */
    halla(ya = false) {
      while (busca) { const r = busca.g.next(); if (r.done) { const { F, sale } = busca; busca = null; pone(F, r.value.donde, r.value.ancho, sale); } else if (!ya) break; }
      return Boolean(cuerpo) && !busca;
    },
    get puesto() { return cuerpo && !busca ? { x: en.x, y: en.y, z: en.z, k: G.scale.x, giro } : null; },
    /** `va`, de 0 a 1: brota con un poco de más, se asienta y ya se lee. `fuera`: se borra lo escrito y se hunde. */
    pon(/** @type {number} */ va, /** @type {number} */ fuera, t = 0) {
      G.visible = Boolean(cuerpo) && va > 0 && fuera < 1;
      if (!G.visible) return;
      const u = tope(va / 0.42), b = 1 - u, sale = 1 - b * b * b + 0.03 * sin(PI * tope((u - 0.55) / 0.45)), f = paso(0.4, 1, fuera);
      G.position.set(en.x, en.y - hondo * (1 - sale * (1 - f * f)), en.z);
      G.rotation.set(0.02 * sin(u * 16) * b, giro, 0.03 * sin(u * 21) * b + 0.0012 * sin(t * 0.8));
      asoma?.(tope((va - 0.4) / 0.6), fuera, t);
    },
    quita,
  });
}
