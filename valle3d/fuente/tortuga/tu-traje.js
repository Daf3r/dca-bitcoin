// «Tú» en la tortuga: exploradora o explorador del arrecife. Licra mango con costados tinta, cinturón de corchos, botitas de coral, sombrero de lona con el ala alzada al frente, un palo que dejó el mar con punta de caracol
// y, en la mochila, dos aletas de buceo. De noche alumbra la boya de vidrio que cuelga del palo.
import * as T from 'three';
import { caracol, estrella, valva } from './piezas-mar.js';
import { alumbra, CABEZA, CUERPO, mezcla, palo, paso, PIES, pieza } from './tu-comun.js';
import { brinquitos, COMPRA, conLaOtra, entre, HUESOS, lleva } from './tu-motor.js';

const MANGO = '#ffc21c', MANGO2 = '#ee7f1c', MANGO3 = '#ffd23a', TINTA = '#33233f', CORCHO = '#c98f58', SOGA = '#f3e2bd', SOGA2 = '#cfae74', MADERA = '#a58868', MADERA2 = '#cdb592', CAL = '#fff3e0', LUMBRE = '#ffce73';
const { PI, sin, cos, abs, max, round } = Math, ARO = PI * 2;

/** Un corcho: un taco gordito, de pocos cortes. */
const corcho = (m, w, h, d, c, o) => { const g = new T.SphereGeometry(1, 10, 5), P = g.attributes.position, q = (v) => Math.sign(v) * abs(v) ** 0.55; for (let i = 0; i < P.count; i++) P.setXYZ(i, (q(P.getX(i)) * w) / 2, (q(P.getY(i)) * h) / 2, (q(P.getZ(i)) * d) / 2); g.computeVertexNormals(); return m.pon(g, c, o); };
/**
 * Una aleta de buceo, de hule: pala larga y recta que se ensancha poco a poco y acaba en una punta plana de esquinas redondas. Dos nervios rectos en tinta y un borde gordo del mismo hule; entre los nervios, la membrana clara.
 * Nace en la punta de su calza (0, 0, 0) y sube hacia +y. La calza baja hasta y = -24 y enseña a -z el hueco del pie y la tira del talón: por ese lado se ve desde atrás. `L`, lo largo de la pala; `w0` y `w1`, su medio ancho abajo y arriba. Los colores: ALETA.
 */
const ALETA = { pala: '#b6e036', brillo: '#d6f46e', nervio: '#33233f', filo: '#33233f', hule: '#33233f', boca: '#d6f46e' };
function aleta(m, sabana, L = 60, w0 = 8.6, w1 = 16.4) {
  const RC = 6.5, VS = [0, 0.3, 0.6, 1 - RC / L, 1 - (RC * 0.62) / L, 1 - (RC * 0.29) / L, 1 - (RC * 0.08) / L, 1], NV = VS.length - 1, US = [-1, -0.4, 0.4, 1], NU = 3;
  const ancho = (v) => { const h = max(0, v * L - (L - RC)); return mezcla(w0, w1, v) - RC + Math.sqrt(max(0, RC * RC - h * h)); }, comba = (v) => 5 * v * v; // recta, apenas vencida hacia adelante
  const en = (u, v, k = 0) => [u * ancho(v), L * v, comba(v) + k], tono = (_x, _y, _z, i) => { const u = Math.floor(i / (NV + 1)); return u === 1 || u === 2 ? ALETA.brillo : ALETA.pala; };
  for (const k of [1, -1]) m.pon(sabana(NU, NV, (u, v) => en(US[round((k > 0 ? 1 - u : u) * NU)], VS[round(v * NV)], k * 0.8)), tono, { de: 'hule' });
  // Los dos nervios: rectos, salen de la calza y se adelgazan antes de la punta. Pasan de lado a lado de la pala: se ven igual por las dos caras.
  m.sin(() => { for (const l of [-1, 1]) m.tubo([0, 0.27, 0.54, 0.8].map((v) => [l * mezcla(3.2, 6, v), L * v, comba(v)]), (t) => 2.1 - 0.9 * t, ALETA.nervio, { n: 5, tramos: 3 }); });
  // El borde de hule: sube por un canto, da la vuelta a la punta y baja por el otro.
  // Los cantos, casi rectos, llevan pocos cortes; la punta, los que piden sus esquinas.
  const VP = [0.86, ...VS.slice(3)], gr = 1.8; for (const l of [-1, 1]) m.tubo([0.01, 0.3, 0.6, 0.86].map((v) => en(l, v)), (t) => 2.5 - 0.7 * t, ALETA.filo, { n: 5, tramos: 3 }); m.tubo([...VP.map((v) => en(-1, v)), en(0, 1), ...VP.reverse().map((v) => en(1, v))], gr, ALETA.filo, { n: 5, tramos: 16 });
  // La calza: un zapato de hule, ancho adelante y abierto por el empeine, con su boca de orilla clara y la tira que abraza el talón.
  m.torno([[0, -22], [5.4, -21.4], [7.6, -18], [8.2, -11], [8.9, -3], [8.4, 3], [5.6, 7.4], [0, 9]], ALETA.hule, { sz: 0.7, n: 10 });
  m.en({ y: -12.4, z: -4.9, rx: PI / 2 - 0.1 }, () => { m.torno([[0, 0.6], [4.6, 0.6], [5.1, -0.9]], '#120b1c', { sz: 1.42, n: 12 }); m.pon(new T.TorusGeometry(5.2, 0.8, 4, 14), ALETA.boca, { rx: PI / 2, sy: 1.4 }); });
  m.tubo([[-7.8, -14, -1], [-7.4, -22, -2], [-4.4, -27, -2.4], [0, -28.4, -2.4], [4.4, -27, -2.4], [7.4, -22, -2], [7.8, -14, -1]], 1.5, ALETA.hule, { n: 5, tramos: 9 });
  m.sin(() => { for (const l of [-1, 1]) m.esfera(1, ALETA.boca, { x: 7.9 * l, y: -17, z: -2.6, sx: 1.5, sy: 2.3, sz: 1.6, n: 5 }); }); // la hebilla
}
/** Las aletas: sin moverse de donde se dibujan, y hacia dónde se guardan. */
const UNO = new T.Matrix4(), DENTRO = [-3, 34, -28];
export const traje = (c) => {
  const { prenda, enRopa, enTorso, anchoTorso, FONDO, sabana, pano, ala } = c, SZ = FONDO + 0.02;
  return {
    capote: { tela: MANGO, forro: TINTA, orilla: TINTA, sube: 6, pecho: 5.4, broche: (m) => m.en({ s: 6.4, y: -3.4, z: -0.6 }, () => valva(m, { rayos: 5, n: 3, filas: 4, onda: 0.05, C: [MANGO3, CAL, CAL, SOGA] })) },
    gesto, gira: 0.4, seQuita: 1,
    base: { pantalon: TINTA, bota: TINTA, suela: SOGA2, canaMas: 4, orejas: 'ala' }, mangas: [MANGO], puno: TINTA,
    encima(m) {
      // La toalla enrollada, de rayas, y las dos aletas. Llevan su propio hueso: con el capote puesto se guardan, que paradas lo atravesarían.
      const Y = 54.4, Z = -28.4;
      m.torno(Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [i % 12 ? 5.9 : 0.01, mezcla(-19, 19, t)]; }), (_x, y) => (Math.floor((y + 40) / 3.4) % 3 ? CAL : MANGO2), { y: Y, z: Z, rz: PI / 2, n: 14 });
      m.sin(() => { for (const l of [-1, 1]) m.cil(4, 4, 0.5, SOGA2, { x: 19.2 * l, y: Y, z: Z, rz: PI / 2, n: 12 }).cil(2, 2, 0.7, CAL, { x: 19.3 * l, y: Y, z: Z, rz: PI / 2, n: 10 }); });
      for (const x of [-9, 9]) m.pon(new T.TorusGeometry(6.4, 1.05, 5, 16), '#7a4526', { x, y: Y, z: Z, ry: PI / 2 });
      // Las dos juntas, casi paralelas y al lado contrario del palo: en V, una a cada lado de la cabeza, de lejos se leían como orejas o cuernos. Van por la calza, sujetas a la mochila con una correa.
      pieza(m, UNO, () => { for (const [x, y, z, rz, L] of [[7, 60, -42.6, 0.48, 60], [-14, 47, -42.2, 0.84, 60]]) m.en({ x, y, z, rz }, () => { aleta(m, sabana, L); m.torno([[8.6, -7.4], [9.7, -7], [9.9, -3.6], [9, -3.2]], '#7a4526', { sz: 0.74, n: 12 }); m.esfera(1, SOGA2, { y: -5.3, z: -7.4, sx: 2, sy: 2.6, sz: 0.8, n: 5 }); }); });
    },
    ropa(m) {
      [-1, 1].forEach((l, i) => { // Botitas de coral: puntera mango y cinta de soga en el tobillo.
        m.hueso = PIES[i];
        m.pon(new T.SphereGeometry(1, 12, 6, 0, ARO, 0, 1.5), MANGO, { x: 10.2 * l, y: 2.6, z: 8.6, sx: 8.3, sy: 5.8, sz: 8.2 });
        m.torno([[8.2, 12.6], [9.5, 13], [9.5, 15], [8.2, 15.4]], SOGA, { x: 9.6 * l, n: 14 });
      });
      m.hueso = CUERPO; prenda(m, MANGO, 14);
      // Los costados y el canesú, en tinta: recortan el mango y lo separan de la mochila.
      for (const l of [-1, 1]) pano(m, l > 0 ? 0.74 : -2.3, l > 0 ? 2.3 : -0.74, () => 46, () => 15, 0.7, TINTA, 9, 6);
      m.torno([[0, 7.2], [10, 7.2], [18, 9.2], [22.8, 13.2], [25, 18.4], [24.8, 22], [0, 22]], TINTA, { sz: SZ, n: 28 }); // el pantalón, en tinta: el bloque oscuro que lo separa del sendero
      m.torno([[anchoTorso(42) + 1.9, 42.4], [anchoTorso(43) + 2.7, 43], [anchoTorso(46) + 2.6, 46.6], [13.4, 51], [12, 52.8]], TINTA, { sz: SZ, n: 30 });
      m.sin(() => m.tubo([24, 30, 36, 42].map((y) => [0, y, enTorso(0.5)(0, y)]), 0.75, TINTA, { n: 5, tramos: 6 }));
      // El cinturón de corchos: ocho flotadores ensartados en dos sogas.
      for (let i = 0; i < 9; i++) { const a = ((i + 0.5) / 9) * ARO - PI; if (abs(a) > 2.5) continue; const p = enRopa(a, 21.8, 2.6); corcho(m, 11.4, 10.4, 6.4, i % 2 ? CORCHO : '#dcaa72', { x: p[0], y: p[1], z: p[2], ry: a }); }
      m.sin(() => { for (const y of [19.4, 24.2]) m.torno([[anchoTorso(y) + 5.6, y - 0.75], [anchoTorso(y) + 7.5, y], [anchoTorso(y) + 5.6, y + 0.75]], SOGA, { sz: SZ, n: 24 }); });
      // Colgada del cuello, una concha de abanico.
      m.sin(() => m.tubo([[-0.85, 47.6], [-0.42, 43.4], [0, 40.2], [0.42, 43.4], [0.85, 47.6]].map(([a, y]) => enRopa(a, y, 1.5)), 0.6, SOGA, { n: 5, tramos: 12 }));
      m.en({ y: 33.6, z: enTorso(1)(0, 36) + 0.4, rx: -0.12, s: 7.4 }, () => valva(m, { rayos: 7, n: 2, filas: 4, onda: 0.05, hondo: 0.3, C: ['#e98a5a', CAL, CAL, SOGA] }));
    },
    gorro(m) {
      // De lona: copa redonda, el ala corta, caída por detrás y alzada al frente: ahí se le ve la estrella de mar que la prende, igual a la que lleva la tortuga en la frente.
      m.hueso = CABEZA;
      const alza = (a, v) => max(0, v - 0.5) * 2 * (15 * max(0, cos(a)) ** 2.2 - 6 * max(0, -cos(a)) - 1.2 * abs(sin(a)));
      m.en({ y: 86.2, z: -1.4, rx: -0.13 }, () => {
        m.de = 'neopreno'; ala(m, (_x, _y, _z, i) => (i % 7 < 3 ? MANGO3 : MANGO), { r0: 14, r1: 39, sz: 0.93, grueso: 2.4, n: 34, alza }); m.de = undefined;
        // El ribete del ala, en tinta: un borde oscuro que la recorta contra el sendero y el filo crema.
        m.tubo(Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * ARO; return [sin(a) * 38.6, alza(a, 1), cos(a) * 38.6 * 0.93]; }), 1.5, TINTA, { n: 5, tramos: 32 });
        m.torno([[25, -0.6], [25.8, 1], [25.2, 9], [23.4, 14.6], [18.8, 18.8], [10, 20.8], [0, 21.2]], MANGO, { sz: 0.94, n: 32 });
        m.torno([[25.6, 0.2], [27, 0.9], [26.4, 9.4], [24.8, 10]], TINTA, { sz: 0.94, n: 32 });
        m.sin(() => m.en({ y: 6.6, z: 31.6, rx: 2.19 }, () => m.en({ ry: PI }, () => estrella(m, 8.2, '#ff6a2a', '#ffe08a'))));
        m.sin(() => { for (let i = 0; i < 6; i++) { const a = (i / 6) * ARO + 0.52; m.tubo([[25.9, 8.4], [23.8, 14.6], [19, 19.1], [10, 21.2], [1, 21.7]].map(([r, y]) => [sin(a) * r, y, cos(a) * r * 0.94]), 0.5, MANGO2, { n: 4, tramos: 7, tapas: false }); } for (const l of [-1, 1]) m.esfera(1.5, TINTA, { x: 24.4 * l * 0.9, y: 12.4, z: 9.6, n: 7, sz: 0.6 }); });
      });
    },
    mano(m) {
      // El palo que dejó el mar: torcido apenas, claro y con sus vetas. Arriba lleva un caracol y, colgando de una soga, la boya de vidrio.
      m.tubo([palo(-0.6), palo(14, 0.7), palo(32.6), palo(48, 0.8, 0.5), palo(66, 0.2)], (t) => 2.3 - 0.35 * t + 0.16 * sin(t * 23), (_x, _y, _z, i) => (i % 9 < 5 ? MADERA2 : MADERA), { n: 8, tramos: 16 });
      m.tubo([palo(19, 0.6), palo(21.5, 3.4, -0.6), palo(24.4, 4.6, -1)], (t) => 1.5 - 0.6 * t, MADERA, { n: 6, tramos: 4 });
      for (const y of [52.6, 54.8, 57]) m.torno([[1.9, -1.15], [2.9, 0], [1.9, 1.15]], SOGA, { x: palo(y)[0] + 0.7, y, z: palo(y)[2] + 0.3, rz: -0.2, rx: 0.12, n: 9 });
      const [x, y, z] = palo(63);
      m.en({ x, y, z, rz: -0.2, rx: 0.12 }, () => { m.torno([[2.2, -2], [4.4, -1.4], [4.8, 0.4], [3.4, 1.6]], TINTA, { n: 12 }); caracol(m, { R: 7.6, H: 22, grueso: 0.56, n: 7, porVuelta: 8, vuelta0: -1.35, picos: 5, pico: 0.32, C: ['#f2803a', CAL, '#b8502a'], labio: '#ffd9a8', fin: 0.12 }); });
      // La boya: cuelga hacia afuera, lejos de la cara.
      const [bx, by, bz] = palo(50.5, 10.4, 1.6);
      m.tubo([palo(60.5, 1, 0.6), palo(61.6, 6, 1.2), palo(59.4, 9.6, 1.6), [bx, by + 5.4, bz]], (t) => 1.35 - 0.65 * t, MADERA, { n: 5, tramos: 9 });
      alumbra(m, () => m.esfera(5, '#fff', { x: bx, y: by, z: bz, n: 12 }), LUMBRE, 1.02); alumbra(m, () => m.esfera(1, '#fff', { x: bx - 1.7, y: by + 2, z: bz + 4.1, sx: 1.2, sy: 0.9, sz: 0.5, n: 6 }), '#fffbe8', 1.15);
      m.sin(() => { for (let i = 0; i < 3; i++) m.pon(new T.TorusGeometry(5.35, 0.55, 4, 12), SOGA2, { x: bx, y: by, z: bz, ...(i < 2 ? { ry: (i * PI) / 2 + 0.6 } : { rx: PI / 2 }) }); });
      m.cil(1.2, 1.8, 2, SOGA, { x: bx, y: by + 5.6, z: bz, n: 7 });
    },
  };
};
/** (834) La patita en la correa, junto al hombro, y en el asa. */
const CORREA = { dedos: [-0.35, 0.7, 0.62], palma: [-0.3, 0.45, -0.84] }, ASA = { dedos: [0.2, -0.95, 0.2], palma: [-0.9, -0.2, 0.3] };
/** Las posturas de la patita libre (en espejo: `x`, hacia afuera): arriba y abierta, y sobre la concha del pecho. */
const ARRIBA = { en: [47, 68, 7], dedos: [0.35, 0.93, 0.12], palma: [-0.2, -0.05, 0.98], polo: [47, 42, -4] };
const frota = (w) => ({ en: [8 + 1.9 * sin(w), 34.4 + 1.6 * cos(w), 28.4], dedos: [-0.93, 0.22, 0.28], palma: [-0.24, 0, -0.97], polo: [42, 24, 8] });
/** Al llegar de una compra alza el palo, lo agita como quien llama desde lo alto y da dos brinquitos. Parado, cada 34 segundos le quita la arena a la concha del pecho, mirándola. */
const gesto = (b, _art, anima) => {
  const [, cu] = b, alto = cu.position.y, M = new T.Matrix4(), N = new T.Matrix4(), P = new T.Vector3(), P2 = new T.Vector3(), Q = new T.Quaternion(), Q2 = new T.Quaternion(), UNA = new T.Vector3(1, 1, 1);
  /** (834) La mochila, de la espalda a la arena: primero toma la correa, después la saca por ese costado (`l`: -1, el izquierdo) y la baja del asa; al final la suelta. `k`, de 0 a 1; de vuelta, lo mismo al revés. */
  function alSuelo({ k, M: al, l }) {
    const e = paso(0.22, 0.78, k), lado = sin(PI * e), toma = paso(0, 0.24, k) * (1 - paso(0.72, 1, k)), asa = paso(0.14, 0.58, k), a = anima.brazos[l < 0 ? 0 : 1];
    P.set(0, 30, -27).applyMatrix4(M).lerp(P2.set(0, 30, -27).applyMatrix4(al), e); P.x += l * 27 * lado; P.y += 5 * lado;
    M.compose(P, Q.setFromRotationMatrix(M).slerp(Q2.setFromRotationMatrix(al), e), UNA).multiply(N.makeTranslation(0, -30, 27));
    if (toma < 0.001) return;
    P.set(l * 6, 50, -19).applyMatrix4(M); N.copy(cu.matrix).invert(); P.applyMatrix4(N); P.y += alto;
    P2.set(l * 17.5, 45, 15.5).lerp(P, asa);
    const largo = P.copy(P2).sub(a.h).length(), cabe = (a.L1 + a.L2) * 1.16;
    if (largo > cabe) P2.copy(a.h).addScaledVector(P, cabe / largo);
    a.meta.lerp(P2, toma); a.pone.slerp(Q.copy(anima.giroDe(l < 0 ? 0 : 1, CORREA)).slerp(anima.giroDe(l < 0 ? 0 : 1, ASA), asa), toma); a.polo.lerp(P2.set(l * 44, 30, -6), toma);
    anima.llega(a);
  }
  return {
    antes(t, op, quieto) {
      const u = op.compra ?? 99, k = entre(u, 0.15, 0.85, 3.2, COMPRA - 0.1) * quieto, r = ((t % 34) + 34) % 34, f = op.compra === undefined && !op.manos && !op.saluda ? entre(r, 21, 21.9, 25.2, 26.1) * quieto : 0;
      if (f) return { op: { ...conLaOtra(op, frota((r - 21) * 4.2), paso(0, 1, f)), baja: (op.baja ?? 0) + 0.3 * f } };
      if (!k) return { op };
      const sacude = sin((u - 0.8) * 7) * entre(u, 0.8, 1.1, 2.7, 3.1);
      return { op: { ...conLaOtra(op, ARRIBA, entre(u, 0.4, 1.05, 3, COMPRA - 0.3) * quieto), brinca: brinquitos(u, 0.95), cielo: 0.4 * k }, alza: k, en: [40.5, 54 + 2.4 * sacude, 15.5], eje: [0.44 + 0.07 * sacude, 0.9, 0] };
    },
    despues(_t, op) {
      // Las aletas van con la mochila, y con el capote se guardan en ella antes de que la tela les pase por encima.
      const s = max(1e-4, 1 - paso(0, 0.3, op.cubre ?? 0)), q = op.deja?.mochila;
      cu.updateMatrix();
      M.copy(cu.matrix).multiply(N.makeTranslation(0, -alto, 0));
      if (q?.k) alSuelo(q);
      lleva(b[HUESOS], N.makeScale(s, s, s).setPosition(DENTRO[0] * (1 - s), DENTRO[1] * (1 - s), DENTRO[2] * (1 - s)).premultiply(M), UNO);
      if (b.length < HUESOS + 3) return;
      // (834) En la orilla se la puede quitar: las correas se recogen hacia ella en cuanto se despega.
      const e = 1 - 0.94 * paso(0.2, 0.42, q?.k ?? 0);
      lleva(b[HUESOS + 1], M, UNO);
      lleva(b[HUESOS + 2], N.makeScale(0.8 + 0.2 * e, 1, e).setPosition(0, 0, -18.4 * (1 - e)).premultiply(M), UNO);
    },
  };
};
/** La luz que da de noche: la boya de vidrio, que va con el palo (la segunda pieza con hueso propio; la primera son las aletas). En qué hueso, dónde, de qué tamaño y de qué color. */
export const luzTu = [HUESOS + 1, [...palo(50.5, 10.4, 1.6), 52], '#ffb95a', 0.95];
/** Dónde se posa el búho: en la punta del caracol. */
export const posaTu = [41.6, 85, 25.2];
/** Lo que ocupa el sombrero más allá del cuerpo, en metros: [medio ancho, desde qué altura, hasta cuál]. Quien se le para detrás no puede quedar tapado (tres-camino.js). */
export const GORRO_TU = [[3.3, 5.9, 8.4]];
/** De frente, saludando o con el gesto de una compra, en metros desde sus pies: hasta dónde llega a la izquierda y a la derecha, y su silueta en cajas, [de, a, abajo, arriba]. Con esto se encuadra en la tele (vuelo-tele.js). */
export const CONTORNO = [-5.5, 5.1, [[-2.7, 2.7, -0.7, 4], [-3.3, 3.1, 3.6, 8.5], [-4.1, -2, 3, 6.4], [-5.4, -1, 3.6, 7.6], [-3.2, 0, 7, 9.3], [1.6, 3.9, -0.4, 6.6]]];
