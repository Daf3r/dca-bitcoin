// (675) Lo que los tres hermanos llevan en las manos y sueltan: la bandeja del té, el lápiz de la escuela, el paquete del cartero y lo que comen. Cada cosa sale de un sitio (la banda del guía, el plato, la canasta de la panadera),
// pasa a una mano y ahí se queda; de una mano a otra va por el aire un momento. Dónde está cada una lo dice el reloj, como todo lo demás.
import * as T from 'three';
import { arma, EN_MANO } from './enseres.js';
import { TOMA as V } from './gestos.js';
import { bandeja } from './tres-cosas.js';
import { bocado, conBandeja, delPan, MESA, MUERDE, PAN, pisoAbajo, PUESTOS, RATOS } from './tres-lugares.js';
import { mezcla, Modelo, paso } from './util.js';

const { PI, max, sin } = Math, P1 = new T.Vector3(), Q1 = new T.Quaternion(), S1 = new T.Vector3(), M1 = new T.Matrix4(), ARRIBA = new T.Vector3(0, 1, 0);
const hecho = (f) => { const m = new Modelo(); f(m); return arma(m); };
/** El lápiz con que se marca la altura, en medidas de oso: la punta mira hacia el marco de la puerta. */
const lapiz = (m) => m.en({ rz: 1.2, rx: 0.2 }, () => m.cil(2.2, 2.2, 26, '#e0493c', { y: 4, n: 6 }).pon(new T.ConeGeometry(2.2, 6, 6), '#f0d9a8', { y: 20 }).pon(new T.ConeGeometry(0.8, 2.2, 6), '#23262b', { y: 22 }).cil(2.3, 2.3, 3, '#f3b8b0', { y: -10, n: 8 }));
/** Un pan dulce, con su cuadrícula de azúcar. En metros. */
export function panDulce(m, k = 0.034) {
  m.en({ s: k }, () => {
    m.esfera(8.6, '#d9964a', { sy: 0.56, n: 22 }).esfera(8.1, '#fbe3b0', { y: 1.1, sy: 0.5, n: 22 });
    for (const q of [-4, 0, 4]) for (const g of [0.6, -0.6]) m.en({ ry: g }, () => m.tubo([[q, 2.6, -6.4], [q, 5.3 - Math.abs(q) * 0.12, 0], [q, 2.6, 6.4]], 0.45, '#d9964a', { n: 5, tramos: 8 }));
  });
}
/** Una pupusa recién hecha. En metros. */
export const pupusa = (m) => m.cil(0.25, 0.26, 0.07, '#e3ab52', { n: 20 }).esfera(0.06, '#a86a2a', { x: 0.09, y: 0.03, z: 0.07, sy: 0.25, n: 8 }).esfera(0.045, '#a86a2a', { x: -0.08, y: 0.03, z: -0.05, sy: 0.25, n: 8 });

/**
 * @param {(q: string) => any} quien uno de los tres por su nombre
 * @param {(q: string) => any} vecino uno del pueblo
 */
export function utiles(quien, vecino) {
  const G = new T.Group(), suelta = (o) => { o.visible = false; G.add(o); return o; };
  const te = hecho(bandeja), pan = suelta(hecho(panDulce)), pupusas = { chiquitin: suelta(hecho(pupusa)), camisita: suelta(hecho(pupusa)) };
  /** El paquete, contado desde su centro: así lo mismo está en el suelo que entre las dos manos. */
  const paquete = suelta(new T.Group()), caja = EN_MANO.caja('#c98d4b', '#fff1dc'), B = new T.Box3().setFromObject(caja), centro = B.getCenter(new T.Vector3()), alto = (B.max.y - B.min.y) / 2;
  caja.position.copy(centro).negate();
  caja.traverse((o) => o.layers.set(0));
  paquete.add(caja);
  te.scale.setScalar(0.92);
  G.add(te);
  const enManos = new T.Group(), elLapiz = hecho(lapiz);
  let puesto = false;
  const viste = () => { if (puesto) return; puesto = true; quien('guia').da(1, enManos, V.caja); quien('guia').da(0, elLapiz, V.senala); };
  /** Dónde queda lo que agarra esa patita (`i`: 0 izquierda, 1 derecha), en el mundo. */
  const palmas = new Map();
  const mano = (s, i, v) => {
    const k = s.quien + i;
    if (!palmas.has(k)) palmas.set(k, s.da(i, new T.Object3D(), MUERDE));
    s.obj.updateMatrixWorld(true);
    return palmas.get(k).getWorldPosition(v);
  };
  const D = new T.Vector3(), A = new T.Vector3();
  /** Una pupusa: del plato a las dos patitas, y de ahí a la boca, mordida a mordida. */
  function come(q, c, dura, n, x) {
    const o = pupusas[q], { sube, queda } = bocado(c, dura, n);
    o.visible = queda > 0.02;
    if (!o.visible) return;
    const s = quien(q);
    mano(s, 1, A);
    if (q === 'chiquitin') A.add(mano(s, 0, D)).multiplyScalar(0.5);
    D.set(x, MESA.tabla + 0.3, MESA.z - 0.42);
    o.position.lerpVectors(D, A, sube);
    o.position.y += 0.35 * sin(PI * sube);
    o.rotation.set(0.9 * paso(0.3, 1, sube), s.obj.rotation.y, 0);
    o.scale.setScalar(max(0.01, paso(0, 0.5, queda) * mezcla(0.42, 1, queda)));
  }
  return {
    grupo: G,
    /** @param {(q: string) => { rato: string, c: number, dura: number } | null} en en qué rato va cada uno y cuánto lleva @param {{ paquete: { a: number, c: number, fin: number } | null, seg: number }} hoy */
    mueve(en, { seg, reparto }) {
      const g = en('guia'), k = en('chiquitin'), m = en('camisita');
      if (reparto || g?.rato === 'escuela') viste();
      const saca = g?.rato === 'escuela' ? RATOS.escuela.hace.guia(g.c, g.dura).lapiz : 0;
      if (puesto) { elLapiz.visible = saca > 0.3; elLapiz.scale.setScalar(max(0.01, paso(0.3, 0.8, saca))); }
      // El paquete: lo deja el cartero en el suelo, el guía lo levanta y al final lo arrima a la puerta.
      paquete.visible = false;
      if (reparto) {
        const { de, a, toma, deja } = RATOS.cartero.paquete, { desde, llega, sale, hasta } = reparto, e = paso(desde, desde + 0.7, seg) * (1 - paso(hasta - 0.7, hasta, seg)), L = 0.035, coge = paso(llega + toma - 0.1, llega + toma + 0.75, seg), suelta1 = paso(sale - deja + 0.5, sale - deja + 1.4, seg), lleva = coge * (1 - suelta1), [x, z, r] = seg > sale - deja ? a : de;
        paquete.visible = e > 0.01;
        P1.set(x, pisoAbajo(x, z) + alto * L, z);
        Q1.setFromAxisAngle(ARRIBA, r);
        S1.setScalar(L);
        if (lleva > 0) {
          quien('guia').obj.updateMatrixWorld(true);
          M1.copy(enManos.matrixWorld).multiply(new T.Matrix4().makeTranslation(centro.x, centro.y, centro.z));
          const q = new T.Quaternion(), s = new T.Vector3();
          M1.decompose(D, q, s);
          P1.lerp(D, lleva);
          Q1.slerp(q, lleva);
        }
        paquete.position.copy(P1);
        paquete.quaternion.copy(Q1);
        paquete.scale.setScalar(L * max(0.01, e));
      }
      // El té: en la manta y, en casa, en las manos del guía.
      const lleva = g?.rato === 'arriba' ? conBandeja(g.c, g.dura) : 0, [bx, by, bz, br] = PUESTOS.bandeja;
      te.position.set(bx, by, bz);
      te.rotation.y = br;
      if (lleva > 0) {
        const s = quien('guia');
        mano(s, 0, D).add(mano(s, 1, A)).multiplyScalar(0.5);
        te.position.lerp(D, lleva);
        te.rotation.y = mezcla(br, s.obj.rotation.y, lleva);
      }
      // El pan: de la canasta de la panadera a su patita, de ahí a la del guía y a la boca.
      pan.visible = pupusas.chiquitin.visible = pupusas.camisita.visible = false;
      const p = vecino('panadera');
      if (g?.rato === 'comen' && p?.obj.visible) {
        const { w } = delPan(g.c, g.dura), sale = paso(1.2, 1.9, w), pasa = paso(PAN.da, PAN.da + PAN.pasa, w), queda = 1 - PAN.muerde.reduce((n, u) => n + paso(u, u + 0.15, w), 0) / PAN.muerde.length;
        pan.visible = w > 0 && sale > 0.02 && queda > 0.02;
        if (pan.visible) {
          mano(p, 0, D);
          mano(quien('guia'), 1, A);
          pan.position.lerpVectors(D, A, pasa);
          pan.position.y += 0.06 + 0.16 * sin(PI * pasa);
          pan.rotation.set(0, mezcla(p.obj.rotation.y, quien('guia').obj.rotation.y, pasa), 0);
          pan.scale.setScalar(max(0.01, sale * mezcla(0.4, 1, queda)));
        }
      }
      if (k?.rato === 'comen') come('chiquitin', k.c + 6, k.dura + 6, 17, -33.7);
      if (m?.rato === 'comen') come('camisita', m.c + 13, m.dura + 13, 21, -36);
    },
  };
}
