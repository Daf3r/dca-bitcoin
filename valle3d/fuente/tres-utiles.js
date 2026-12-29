// (675) Lo que los tres hermanos llevan en las manos y sueltan: la bandeja del té, el lápiz de la escuela, el paquete y la última carta del cartero y lo que comen. Cada cosa sale de un sitio (la banda del guía, el plato, la canasta de la panadera),
// pasa a una mano y ahí se queda; de una mano a otra va por el aire un momento. Dónde está cada una lo dice el reloj, como todo lo demás.
import * as T from 'three';
import { buzonDePlaza } from './buzon-de-plaza.js';
import { arma, EN_MANO } from './enseres.js';
import { TOMA as V } from './gestos.js';
import { bandeja, cobija, libroGrande, paraguas } from './tres-cosas.js';
import { bocado, CARTA, conBandeja, delPan, lectura, MESA, MUERDE, PAN, pisoAbajo, PUESTOS, RATOS, TABLADO, vuelta } from './tres-lugares.js';
import { cama, libro } from './tres-noche.js';
import { mezcla, Modelo, paso } from './util.js';

const { PI } = Math;
/** (765) Las cobijitas de los dos de abajo: dónde empiezan, contado desde su cama, y lo que tapan. */
const SUELO1 = PUESTOS.manta[1] + 0.01 - TABLADO.baja, ABAJO = [{ q: 'peque', bajo: 0.72, dx: -0.7, z: 0.9, da: PI / 2, largo: 2.25, alto: 2.02, ancho: 1.42, colores: ['#2fb3bb', '#fff1dc'] }, { q: 'peluche', dx: 0, z: -0.5, da: PI, largo: 0.85, alto: 1.05, ancho: 1.5, colores: ['#d9573a', '#fff1dc'] }];
const { max, sin } = Math, P1 = new T.Vector3(), Q1 = new T.Quaternion(), S1 = new T.Vector3(), M1 = new T.Matrix4(), ARRIBA = new T.Vector3(0, 1, 0);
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

/** El sobre, como los del cartero (osos.js), y la hoja que lleva dentro. En medidas de oso. */
const sobre = (m) => m.bloque(17, 11.5, 1, '#fffaf0', { r: 0.4 }).sin(() => m.tubo([[-7.6, 5, 0.6], [0, -1.4, 0.6], [7.6, 5, 0.6]], 0.45, '#c9ab8a', { n: 5, tramos: 8 }).esfera(1, '#d9432f', { y: -1.4, z: 0.8, sx: 1.9, sy: 1.9, sz: 0.5, n: 10 }));
const pliego = (m) => m.sin(() => { m.bloque(15, 10, 0.4, '#fff1d0', { r: 0.15 }); for (let i = 0; i < 4; i++) m.bloque(i === 3 ? 6 : 12, 0.7, 0.15, '#b9a583', { x: i === 3 ? 3 : 0, y: 3.6 - i * 1.9, z: -0.25, r: 0.05 }); });

/**
 * @param {(q: string) => any} quien uno de los tres por su nombre
 * @param {(q: string) => any} vecino uno del pueblo
 */
export function utiles(quien, vecino) {
  const G = new T.Group(), suelta = (o) => { o.visible = false; G.add(o); return o; };
  const te = hecho(bandeja), pan = suelta(hecho(panDulce)), pupusas = { chiquitin: suelta(hecho(pupusa)), camisita: suelta(hecho(pupusa)) };
  /** El paquete, contado desde su centro: así lo mismo está en el suelo que entre las dos manos. */
  const paquete = suelta(new T.Group()), caja = EN_MANO.caja('#c98d4b', '#fff1dc'), B = new T.Box3().setFromObject(caja), centro = B.getCenter(new T.Vector3()), alto = (B.max.y - B.min.y) / 2;
  const AL_CENTRO = new T.Matrix4().makeTranslation(centro.x, centro.y, centro.z);
  caja.position.copy(centro).negate();
  caja.traverse((o) => o.layers.set(0));
  paquete.add(caja);
  let buzon;
  const carta = suelta(new T.Group()), hoja = hecho(pliego);
  carta.add(hecho(sobre), hoja);
  carta.scale.setScalar(0.0355);
  te.scale.setScalar(0.92);
  G.add(te);
  // ── La noche ── El libro, la cobija y, si llueve, el paraguas.
  const cuento = libroGrande(), sombrilla = paraguas(), [ax, ay, az] = PUESTOS.almohada, manto = cobija(te.children[0].material, { doblada: [ax + 0.19, ay + 0.5, az], echada: [RATOS.duermen.cama[0] + 0.42, ay + 0.02, RATOS.duermen.cama[2]], largo: 2.2, alto: 2.2, ancho: 1.3, chicas: ABAJO.map(({ q, dx, z, ...m }) => ({ ...m, cojin: [TABLADO.x + TABLADO.lugar[q], SUELO1 + 0.09, TABLADO.z + TABLADO.fondo - 0.72], pies: [TABLADO.x + TABLADO.cama[q] + dx, SUELO1, TABLADO.z + TABLADO.fondo - z] })) });
  cuento.grupo.scale.setScalar(0.054);
  sombrilla.grupo.position.set(...PUESTOS.paraguas.slice(0, 3));
  G.add(cuento.grupo, manto.malla, sombrilla.grupo);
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
  // ── La última carta ──
  const DE = [new T.Vector3(), new T.Quaternion()], A1 = [new T.Vector3(), new T.Quaternion()], E1 = new T.Euler(), Q2 = new T.Quaternion();
  /** En la patita `i` de `s`: derecha, delante de los dedos, mirando hacia donde mira quien la lleva; `l`, cuántos metros hacia el centro de su cuerpo. */
  const enPata = (s, i, [p, q], l = 0) => { mano(s, i, p).y += 0.17; const r = s.obj.rotation.y, d = i ? -l : l; p.x += 0.04 * sin(r) + d * Math.cos(r); p.z += 0.04 * Math.cos(r) - d * sin(r); q.setFromEuler(E1.set(-0.2, r, i ? -0.1 : 0.1, 'YXZ')); };
  /** En lo que lleva siempre ese vecino: el sobre del cartero, o el libro de la maestra, con la carta asomada entre las páginas. */
  const enLoSuyo = (s, [p, q], x, y, z, rx, ry, rz) => { s.obj.updateMatrixWorld(true); s.suelto.getWorldQuaternion(q).multiply(Q2.setFromEuler(E1.set(rx, ry, rz))); s.suelto.localToWorld(p.set(x, y, z)); };
  function mueveCarta(c, seg) {
    const k = vecino('cartero'), a = vecino('maestra'), m = quien('camisita');
    // Se queda en el libro hasta que la maestra se va a almorzar.
    carta.visible = Boolean(c && k && a) && seg >= c.sale && seg < 14 * 3600 && (seg < c.llega || a.obj.visible);
    if (!carta.visible) return;
    const u = seg - c.c0, l = lectura(u, c.dura), cede = paso(c.llega, c.llega + CARTA.pasa, seg), recibe = paso(c.sale, c.sale + CARTA.pasa, seg);
    if (cede < 1) {
      if (recibe < 1) enLoSuyo(k, DE, 0, 0, 0, -0.2, -0.2, -0.12);
      enPata(m, 0, A1);
      if (recibe < 1) { A1[0].lerpVectors(DE[0], A1[0], recibe); A1[1].slerpQuaternions(DE[1], A1[1].clone(), recibe); }
      if (cede > 0) { DE[0].copy(A1[0]); DE[1].copy(A1[1]); enPata(a, 1, A1); A1[0].lerpVectors(DE[0], A1[0], cede); A1[1].slerpQuaternions(DE[1], A1[1].clone(), cede); }
    } else {
      const en = u > c.dura ? 0 : l.mano;
      enPata(a, 1, A1, 0.14);
      if (en < 1) { enLoSuyo(a, DE, -4.6, 28.6, 25.2, -0.35, 0.2, 0.08); A1[0].lerpVectors(DE[0], A1[0], en); A1[1].slerpQuaternions(DE[1], A1[1].clone(), en); }
    }
    carta.position.copy(A1[0]);
    carta.quaternion.copy(A1[1]);
    hoja.position.y = 6.6 * l.abierta;
  }
  // Cerrado y parado, con la pasta de adelante a la vista y el lomo a la izquierda.
  const Q3 = new T.Quaternion(), PARADO = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0, 0, -1), new T.Vector3(1, 0, 0), new T.Vector3(0, -1, 0)));
  /** El libro: recostado en el poste de la tablita o en las patitas del guía, inclinado hacia él; para enseñarles el dibujo lo voltea hacia afuera. */
  function mueveLibro({ mano: k, abre, muestra }) {
    const [x, y, z, r] = PUESTOS.libro, o = cuento.grupo;
    cuento.mueve(abre);
    o.position.set(x, y, z);
    o.quaternion.setFromEuler(E1.set(-0.24, r, 0, 'YXZ')).multiply(PARADO);
    if (k <= 0) return;
    const s = quien('guia'), g = s.obj.rotation.y;
    mano(s, 0, D).add(mano(s, 1, A)).multiplyScalar(0.5);
    D.x += 0.16 * sin(g); D.z += 0.16 * Math.cos(g); D.y += 0.16 - 0.1 * muestra;
    Q3.setFromEuler(E1.set(mezcla(-0.5, 0.95, muestra), g, 0, 'YXZ'));
    o.position.lerp(D, k); o.position.y += 0.5 * sin(PI * k);
    o.quaternion.slerp(Q3, k);
  }
  return {
    grupo: G,
    /** @param {(q: string) => { rato: string, c: number, dura: number } | null} en en qué rato va cada uno y cuánto lleva @param {{ reparto: any, carta: any, seg: number, moja: number }} hoy `moja`, cuánto llueve */
    mueve(en, { seg, reparto, carta: c, moja }) {
      const g = en('guia'), k = en('chiquitin'), m = en('camisita');
      if (reparto || g?.rato === 'escuela') viste();
      const saca = g?.rato === 'escuela' ? RATOS.escuela.hace.guia(g.c, g.dura).lapiz : 0;
      if (puesto) { elLapiz.visible = saca > 0.3; elLapiz.scale.setScalar(max(0.01, paso(0.3, 0.8, saca))); }
      // El paquete: lo deja el cartero en el suelo, el guía lo levanta y al final lo deja junto al destino.
      paquete.visible = false;
      if (buzon) buzon.grupo.visible = false;
      const suyo = reparto?.trae && vecino(reparto.trae)?.paquete;
      if (suyo) {
        // Lo trae un vecino en las manos: de las suyas pasa a las del guía y, al final, vuelve.
        const { toma, deja, llega, sale } = reparto, k = paso(llega + toma, llega + toma + 0.7, seg) * (1 - paso(sale - deja, sale - deja + 0.8, seg));
        paquete.visible = seg >= llega + toma && seg <= sale - deja + 0.8;
        if (paquete.visible) {
          const en = (o, p, q, e) => M1.copy(o.matrixWorld).multiply(AL_CENTRO).decompose(p, q, e);
          vecino(reparto.trae).obj.updateMatrixWorld(true); quien('guia').obj.updateMatrixWorld(true);
          en(suyo, paquete.position, paquete.quaternion, paquete.scale);
          en(enManos, P1, Q1, S1);
          paquete.position.lerp(P1, k); paquete.quaternion.slerp(Q1, k); paquete.scale.lerp(S1, k);
        }
      } else if (reparto?.de) {
        const { de, a, toma, deja, desde, llega, sale, hasta } = reparto, e = paso(desde, desde + 0.7, seg) * (1 - paso(hasta - 0.7, hasta, seg)), L = 0.035, coge = paso(llega + toma - 0.1, llega + toma + 0.75, seg), suelta1 = paso(sale - deja + 0.5, sale - deja + 1.4, seg), lleva = coge * (1 - suelta1), [x, z, r] = seg > sale - deja ? a : de;
        paquete.visible = e > 0.01;
        if (paquete.visible && reparto.rato === 'cartero') {
          if (!buzon) {
            buzon = buzonDePlaza();
            G.add(buzon.grupo);
            const [bx, bz] = RATOS.cartero.buzon;
            buzon.grupo.position.set(bx, pisoAbajo(bx, bz), bz);
          }
          const [w] = m?.rato === 'cartero' ? vuelta(m.c, 13, m.dura - 12) : [-1];
          const sube = paso(1.6, 2.2, w) * (1 - paso(9.3, 10.6, w));
          buzon.grupo.visible = true;
          buzon.grupo.scale.setScalar(e);
          buzon.bandera.rotation.x = 1.3 * (1 - sube) + 0.14 * sube * sin(w * 11) * (1 - paso(4.3, 5.1, w));
        }
        P1.set(x, pisoAbajo(x, z) + alto * L, z);
        Q1.setFromAxisAngle(ARRIBA, r);
        S1.setScalar(L);
        if (lleva > 0) {
          quien('guia').obj.updateMatrixWorld(true);
          M1.copy(enManos.matrixWorld).multiply(AL_CENTRO);
          const q = new T.Quaternion(), s = new T.Vector3();
          M1.decompose(D, q, s);
          P1.lerp(D, lleva);
          Q1.slerp(q, lleva);
        }
        paquete.position.copy(P1);
        paquete.quaternion.copy(Q1);
        paquete.scale.setScalar(L * max(0.01, e));
      }
      mueveCarta(c, seg);
      mueveLibro(g ? libro(g.rato, g.c, g.dura) : libro('', 0, 0));
      manto.mueve(k ? cama(k.rato, k.c, k.dura).tapa : 0, k ? RATOS[k.rato].abajo?.(k.c, k.dura) : 0);
      sombrilla.mueve(moja);
      // El té: debajo de la tablita y, en casa, en las manos del guía.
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
          pan.position.y += 0.06 + 0.55 * sin(PI * pasa);
          pan.rotation.set(0, mezcla(p.obj.rotation.y, quien('guia').obj.rotation.y, pasa), 0);
          pan.scale.setScalar(max(0.01, sale * mezcla(0.4, 1, queda)));
        }
      }
      if (k?.rato === 'comen') come('chiquitin', k.c + 6, k.dura + 6, 17, -33.7);
      if (m?.rato === 'comen') come('camisita', m.c + 13, m.dura + 13, 21, -36);
    },
  };
}
