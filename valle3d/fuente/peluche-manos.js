// (730) Lo que comparten la cena (peluche-cena.js) y la cocina (peluche-cocina.js) del cachorrito: las posturas con que se da, se recibe y se sostiene un tazón, cómo se come de él con cuchara, y los tazones mismos, que van de una patita a
// otra sin soltarse. Las posturas van en medidas de oso; los tazones, en metros.
import * as T from 'three';
import { gira } from './camina.js';
import { cuchara, HONDO, sopa, tazon } from './chef.js';
import { arma } from './enseres.js';
import { mezcla, Modelo, paso, tope } from './util.js';

const { PI, cos, hypot, sin } = Math;
export const entre = (a, b, c, d, x) => paso(a, b, x) * (1 - paso(c, d, x)), seno = (a, b, x) => (x <= a || x >= b ? 0 : sin((PI * (x - a)) / (b - a)) ** 2);
export const capas = (...l) => { const c = l.filter(([, k]) => k > 0.001); return c.length ? { capas: c } : null; };
/** (730) Nada de lo suyo se refleja en la laguna: desde tan lejos no se nota, y en la misma capa que lo demás de la plaza se dibuja todo junto (una-pieza.js). */
export const enSeco = (o) => { o.traverse((h) => { if (!h.isLight) h.layers.set(1); }); return o; };
export const hecho = (f, ...x) => { const m = new Modelo(); f(m, ...x); return enSeco(arma(m)); };

// ── Las posturas ──
/** El tazón, delante de la barriga: dónde queda su base. Las dos patitas lo abrazan; al comer, una lo sostiene por debajo y la otra lleva la cuchara. */
export const BASE = [0, 28.5, 35], ABRAZA = { en: [13, 29.6, 31.5], dedos: [-0.32, 0.02, 0.95], palma: [-0.92, 0.35, 0], polo: [38, 20, 2] }, SOSTEN = { en: [10, 25.6, 30.6], dedos: [-0.35, 0, 0.95], palma: [-0.6, 0.8, 0], polo: [38, 18, 2] };
/** Dónde agarra la patita respecto de la muñeca (gestos.js: AGARRE). */
const A_DEDOS = 4.6, A_PALMA = 4.8;
/** Una postura para que esa patita agarre en `g`, dicho para la derecha. */
export function agarra(g, dedos, palma, polo) {
  const y = new T.Vector3(...dedos).normalize(), z = new T.Vector3(...palma);
  z.addScaledVector(y, -z.dot(y)).normalize();
  return { en: [0, 1, 2].map((k) => g[k] - A_DEDOS * y.getComponent(k) - A_PALMA * z.getComponent(k)), dedos, palma, polo };
}
/** Un punto del mundo, visto desde quien está parado en `p` = [x, y, z, hacia dónde mira] y mide `L`; con `l` = −1, en el espejo de la izquierda. */
export const desdeEl = ([px, py, pz, r], L, [x, y, z], l = 1) => { const e = 100 / L, dx = x - px, dz = z - pz; return [(dx * cos(r) - dz * sin(r)) * e * l, (y - py) * e, (dx * sin(r) + dz * cos(r)) * e]; };
/** La cuchara: lo que mide, en radios del tazón; cómo descansa en él; y dónde agarra la patita cuando la mete en la sopa y cuando se la lleva a la boca. */
const LARGO = 19, BOCA = [0, 10, 27], DIR = { cae: [0.8, 0.42, -0.42], sopa: [0.66, 0.66, -0.36], boca: [0.86, -0.46, 0.22] };
export const CUCHARA = 2.4;
for (const k in DIR) { const n = hypot(...DIR[k]); DIR[k] = DIR[k].map((v) => v / n); }
/** Lo que le sale de más el hocico, que es de cachorrito: la cuchara y la patita le quedan más adelante que a un oso. */
export const TROMPA = { peluche: 8, peque: 9 };
/** Las posturas de la patita de la cuchara, para quien mide `L` con un tazón de `r0` metros de radio. `sale`, su hocico. */
export function conCuchara(r0, L, sale = 0) {
  const r = (r0 / L) * 100, l = CUCHARA * r * 0.95, de = ([x, y, z], d) => [x + d[0] * l, y + d[1] * l, z + d[2] * l], P = [-0.4, -0.25, 0.9], Z = [-0.45, -0.85, 0];
  return { reposo: agarra(de([-0.1 * r, BASE[1] + 0.45 * r, BASE[2]], DIR.cae), P, Z, [40, 28, 2]), sopa: agarra(de([0, BASE[1] + 0.62 * r, BASE[2]], DIR.sopa), P, Z, [40, 30, 2]), boca: agarra(de([0, 58, 28 + sale], DIR.boca), [-0.55, 0.2, 0.75], Z, [42, 30, 4]) };
}

// ── Comer ──
/**
 * En qué va de su cucharada: `e`, de 0 (en la sopa) a 1 (en la boca); `llena`, si trae sopa; `mastica`; `w1`, cuánto tiene ya la patita en la cuchara, y `toma`, si ya la lleva. `c`, los segundos que lleva comiendo; `queda`, los que faltan
 * para acabar. Cada quien a su paso: `cada` cuánto se lleva una, y desde cuándo.
 */
export function cucharada([cada, sale], c, queda) {
  const w0 = c - 1.4 - sale, n = Math.floor(w0 / cada), w = w0 - n * cada, vale = w0 > 0 && queda > cada - w + 2, w1 = paso(-1, 0, c) * paso(-1, 0, queda), toma = paso(0.2, 1, c) * paso(0.2, 1, queda);
  if (!vale) return { e: 0, llena: 0, mastica: 0, w: -1, w1, toma };
  return { w, w1, toma, e: entre(0.7, 1.7, 2.3, 3.2, w), llena: w > 0.75 && w < 2 ? 1 - paso(1.75, 2, w) : 0, mastica: entre(2.2, 2.5, 3.6, 4.2, w) };
}
/** Las capas de las dos patitas al comer. */
export const alComer = (I, D, P, e) => { if (e.w1 > 0) { I.push([SOSTEN, e.w1]); D.push([P.reposo, e.w1], [P.sopa, e.toma], [P.boca, e.e]); } };

// ── Los tazones ──
const LISTA = { dedos: [0, 1, 0], palma: [0, 0, 1] }, YO = new T.Vector3(0, 1, 0);
/** Los tazones de `ORDEN`, cada uno con su sopa y su cuchara, colgados de `G`. */
export function vajilla(G, ORDEN) {
  const palmas = new Map(), A = new T.Vector3(), B = new T.Vector3(), Z = new T.Vector3(), Y = new T.Vector3(), X = new T.Vector3(), M = new T.Matrix4(), D0 = new T.Vector3(), D1 = new T.Vector3(), P0 = new T.Vector3(), P1 = new T.Vector3();
  const C = Object.fromEntries(ORDEN.map((q) => [q, { tazon: hecho(tazon, 10), sopa: hecho(sopa, 10), cuchara: hecho(cuchara, LARGO), trago: hecho((m) => m.sin(() => { sopa(m, 10); })), p: new T.Vector3(), ry: 0, r: 0 }]));
  for (const o of Object.values(C)) G.add(o.tazon, o.sopa, o.cuchara, o.trago);
  const palma = (o, i) => { const k = `${o.quien}${i}`; if (!palmas.has(k)) { const g = o.da(i, new T.Object3D(), LISTA); g.updateWorldMatrix(true, false); palmas.set(k, g); } return palmas.get(k); };
  /** La cuchara, con la palita en `punta` y el mango hacia `dir`. */
  function ponCuchara(o, punta, dir, r) {
    Z.copy(dir).negate();
    X.crossVectors(YO, Z).normalize(); Y.crossVectors(Z, X);
    o.quaternion.setFromRotationMatrix(M.makeBasis(X, Y, Z));
    o.position.copy(punta).addScaledVector(dir, CUCHARA * r * 0.95);
    o.scale.setScalar((CUCHARA * r) / LARGO);
  }
  return {
    C, palma,
    /** Dónde queda la base de un tazón de radio `r` en esa patita: encima si la palma mira hacia arriba, y a un lado si lo toma de lado. */
    enLaPatita(o, i, r, v) {
      const g = palma(o, i).matrixWorld, n = Z.setFromMatrixColumn(g, 2).normalize(), k = tope(n.y);
      v.setFromMatrixPosition(g);
      v.x += n.x * 0.85 * r * (1 - k); v.z += n.z * 0.85 * r * (1 - k); v.y -= mezcla(0.42 * r, 0.012 * o.alto, k);
      return v;
    },
    enElCuerpo: (o, [x, y, z], v) => o.huesos[1].localToWorld(v.set(x, y - 12, z)),
    /** El tazón `o` va un tanto `k` de donde está a donde diga `pone`. */
    va(o, k, pone, r, ry, arco = 0) { if (k <= 0) return; pone(A); o.p.lerp(A, k); o.p.y += arco * sin(PI * k); o.r = mezcla(o.r, r, k); o.ry = gira(o.ry, ry, k); },
    /** Ya con el tazón en su sitio, lo demás: la sopa, que baja al comer (`lleno`, de 1 a 0), y la cuchara, recostada en la orilla o en la patita de `o1`. */
    sirve(q, lleno, e, o1) {
      const o = C[q], ry = o.ry, gir = ([x, y, z], d) => d.set(x * cos(ry) + z * sin(ry), y, z * cos(ry) - x * sin(ry)), alto = mezcla(HONDO.alto[1], HONDO.alto[0], lleno) * o.r, ancho = mezcla(HONDO.ancho[1], HONDO.ancho[0], lleno);
      o.tazon.visible = o.cuchara.visible = o.r > 0.004;
      o.tazon.position.copy(o.p); o.tazon.rotation.y = ry; o.tazon.scale.setScalar(o.r / 10);
      o.sopa.position.copy(o.p); o.sopa.position.y += alto; o.sopa.rotation.y = ry; o.sopa.scale.set(ancho, 1, ancho).multiplyScalar(lleno > 0.02 && o.tazon.visible ? o.r / 10 : 0); // lo que va y viene se encoge en vez de esconderse: así sigue en el mismo dibujo que lo demás
      P0.copy(o.p).add(gir([-0.1 * o.r, 0.45 * o.r, 0], P1)); gir(DIR.cae, D0);
      o.lleva = e?.toma > 0.99 ? palma(o1, 1) : null;
      if (e?.toma > 0) {
        const a = o1.huesos[2].localToWorld(B.set(...BOCA).setZ(BOCA[2] + (TROMPA[o1.quien] ?? 0)));
        P1.copy(o.p); P1.y += alto - 0.05 * o.r;
        if (e.w >= 0) { const g = e.w * 5, m = 0.3 * o.r * (1 - paso(0.4, 0.8, e.w)) * paso(0, 0.2, e.w); P1.x += m * sin(g); P1.z += m * cos(g); }
        P1.lerp(a, e.e); P1.y += 0.1 * o.r * sin(PI * e.e);
        P0.lerp(P1, e.toma);
        // Si la patita se queda un poco más lejos que el mango, la cuchara se va con ella.
        D1.setFromMatrixPosition(palma(o1, 1).matrixWorld).sub(P0); const sobra = D1.length() - 1.33 * CUCHARA * o.r; D1.normalize();
        if (sobra > 0) P0.addScaledVector(D1, sobra * e.toma);
        D0.lerp(D1, e.toma).normalize();
      }
      ponCuchara(o.cuchara, P0, D0, o.r);
      o.trago.position.copy(P0); o.trago.position.y += 0.03 * o.r; o.trago.scale.setScalar(e?.llena > 0.02 ? (o.r * 0.24 * e.llena) / 10 : 0);
    },
    /** Para movimiento.mjs: dónde va cada cosa; de los tazones, su radio; de las cucharas, cuánto se aparta de su mango la patita que la lleva. */
    revisa: () => ORDEN.filter((q) => C[q].tazon.visible).flatMap((q) => { const o = C[q]; return [{ que: `el tazón de ${q}`, p: o.p, r: o.r }, { que: `la cuchara de ${q}`, p: o.cuchara.position, de: q, mide: o.lleva ? Math.max(0, A.setFromMatrixPosition(o.lleva.matrixWorld).distanceTo(o.cuchara.position) - 0.4 * CUCHARA * o.r) : 0 }]; }),
  };
}
/** Cuánto queda en el tazón a los `c` segundos de comer, si faltan `queda`. */
export const nivel = ([cada], c, queda) => tope(1 - (c - 6 * cada) / Math.max(60, c + queda - 14 * cada));
/** Hacia dónde apuntan los dedos de una patita que se estira hacia ese lado del mundo. */
export const hacia = (r, [x, z], l) => [(x * cos(r) - z * sin(r)) * l, 0.05, x * sin(r) + z * cos(r)];
