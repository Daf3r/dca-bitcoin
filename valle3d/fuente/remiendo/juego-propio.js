// (767) El juego propio del remendado: brincar de retazo en retazo. En el pasto hay un óvalo de telas cosidas y van los cinco en fila, de una en una, sin pisar lo verde. A media vuelta se quedan como estatuas.
import * as T from 'three';
import { actua, ALCANZA, APLAUDE, CINCO, enVuelta, FILA, L, METRO, pasos, respira, tramo, VUELTA } from './juegos-base.js';
import { pieza } from './juegos-cosas.js';
import { TOMA as V } from './gestos.js';
import { pisoAbajo } from './tres-lugares.js';
import { paso, tope } from './util.js';

const { PI, atan2, ceil, cos, sin } = Math, N = 26, PASO = VUELTA / N, BRINCO = 0.62, VUELA = 0.76 * BRINCO;
/** En qué retazo empieza cada uno, contados desde el del guía: siempre hay uno vacío entre dos. */
const CUAL = { chiquitin: -2, guia: 0, peque: 2, camisita: 4, peluche: 6 }, PRIMERO = METRO.guia + 0.7, metro = (q, n) => PRIMERO + (CUAL[q] + n) * PASO;
/** Las tandas: [cuándo, cuántos brincos, cada cuánto]. La última es más aprisa. */
const TANDAS = [[4.4, 6, 1], [13, 6, 0.92], [24, 6, 0.92], [31.6, 6, 0.74]], ESTATUA = [19.2, 23.2], ACABA = 37, DURA = 46;
/** A qué segundo sale cada brinco de `q`: uno tras otro, como una ola que empieza por el de adelante. */
const ORDEN = Object.fromEntries(['peluche', 'camisita', 'peque', 'guia', 'chiquitin'].map((q, i) => [q, i * 0.11])), sale = (q) => TANDAS.flatMap(([a, n, c]) => Array.from({ length: n }, (_, i) => a + i * c + ORDEN[q])), SALE = Object.fromEntries(CINCO.map((q) => [q, sale(q)]));
const va = Object.fromEntries(CINCO.map((q) => {
  const lado = (s) => { const [a, b] = enVuelta(s - 0.4), [c, d] = enVuelta(s + 0.4); return atan2(c - a, d - b); }, f0 = FILA[q][2];
  return [q, pasos((u) => {
    // De la ronda a su retazo, dando unos pasitos; los brincos; y de regreso a la ronda.
    const n = SALE[q].reduce((m, t) => m + tope((u - t) / VUELA), 0), s = u < 4.2 ? tramo(METRO[q], metro(q, 0), 1, 3, u) : u > ACABA + 2 ? tramo(metro(q, 24), METRO[q] + VUELTA, ACABA + 3.4, ACABA + 5.6, u) : metro(q, n), [x, z] = enVuelta(s);
    return [x, z, u < 2.6 || u > ACABA + 5 ? f0 : lado(s)];
  }, DURA, L[q])];
}));
const enBrinco = (q, u) => { for (const t of SALE[q]) if (u >= t && u < t + BRINCO) return (u - t) / BRINCO; return 0; };
/** Como se quedó cada uno: con las alas abiertas, saludando, tapándose la risa… */
const ESTATUAS = { guia: [V.alas], camisita: [V.asombra], chiquitin: [V.sube], peque: [V.alas], peluche: [ALCANZA] };
export const PROPIO = { retazos: { T: DURA, va,
  /** En el aire no da pasos: va con las patas juntas y cae en medio de la tela. */
  cambia(q, u, d) { const b = enBrinco(q, u), en = u > TANDAS[0][0] && u < ACABA + 0.6; return en ? { anda: 0, y: pisoAbajo(d.x, d.z) + 0.05 + 0.22 * sin(PI * tope(b / 0.76)) ** 2 } : null; },
  hace(q, u, resto) {
    if (u < 0 || u >= DURA) return respira(q, u, DURA, resto);
    const i = CINCO.indexOf(q), [a, b] = ESTATUA, H = actua(u, [[V.sube, 2.8, 4.2, 0.8, i % 2], ...TANDAS.map(([t, n, c]) => [V.alas, t - 0.3, t + n * c + 0.4, 0.75]), ...ESTATUAS[q].map((p) => [p, a + 0.05, b]), ['ladea', a, b, i % 2 ? 0.12 : -0.12], ['prepara', a, b, 0.2], [V.panza, 10.6, 12.6], ['baila', 10.6, 12.6], [V.sube, ACABA, ACABA + 3.4], ['brinca', ACABA + 0.8 + 0.1 * i, 3], [APLAUDE, ACABA + 5.6, DURA - 0.2], ['baila', ACABA, DURA]]), c = enBrinco(q, u);
    if (c) H.brinca = c;
    if (u > a && u < b) H.cola = 0;
    return H;
  },
} };

/** Los retazos: cuadros de tela con las esquinas redondas, cada uno de otro mapa, con su puntada alrededor. Se tienden uno tras otro. */
const TELAS = [['#d9574a', '#f3e2bd'], ['#3f7fd0', '#dbe9f7'], ['#f0b03a', '#a8322c'], ['#7a55b0', '#efe2c6'], ['#2a8a60', '#f7d774'], ['#e88aa8', '#fff4de'], ['#2f9aa6', '#f4e3c0']], LADO = 0.62;
const retazo = ([c, h], i) => (m) => {
  const f = new T.Shape(), r = 0.16, a = LADO;
  f.moveTo(-a + r, -a).lineTo(a - r, -a).quadraticCurveTo(a, -a, a, -a + r).lineTo(a, a - r).quadraticCurveTo(a, a, a - r, a).lineTo(-a + r, a).quadraticCurveTo(-a, a, -a, a - r).lineTo(-a, -a + r).quadraticCurveTo(-a, -a, -a + r, -a).closePath();
  m.en({ rx: -PI / 2 }, () => {
    m.placa(f, 0.03, c, { bisel: 0.014 });
    // Lunares, rayas o cuadros; y las puntadas del borde.
    if (i % 3 === 0) for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) m.cil(0.07, 0.07, 0.01, h, { x: x * 0.31, y: y * 0.31, z: 0.048, rx: PI / 2, n: 10 });
    else for (let x = -1; x < 2; x++) { m.bloque(0.09, 0.86, 0.01, h, { x: x * 0.29, z: 0.048, r: 0.004 }); if (i % 3 === 2) m.bloque(0.86, 0.09, 0.01, h, { y: x * 0.29, z: 0.05, r: 0.004 }); }
    for (let k = 0; k < 24; k++) { const l = k % 6, w = -0.44 + l * 0.176, e = LADO - 0.075, s = ceil((k + 1) / 6); m.bloque(s % 2 ? 0.1 : 0.024, s % 2 ? 0.024 : 0.1, 0.014, '#fff4de', { x: s % 2 ? w : s === 2 ? e : -e, y: s % 2 ? (s === 1 ? -e : e) : w, z: 0.05, r: 0.005 }); }
  });
};
const M = new T.Matrix4(), Q = new T.Quaternion(), X = new T.Vector3(), Y = new T.Vector3(0, 1, 0), S = new T.Vector3();
export const SUYAS = { retazos() {
  const cada = TELAS.map((_, i) => ceil((N - i) / TELAS.length)), que = TELAS.map((c, i) => { const o = pieza(retazo(c, i)), g = new T.Group(); for (const x of o.children) { const im = new T.InstancedMesh(x.geometry, x.material, cada[i]); im.receiveShadow = true; im.frustumCulled = false; im.layers.set(1); g.add(im); } return g; });
  return { que, sombra: [], mueve(_u, { hay, c }) {
    for (let j = 0; j < N; j++) {
      const s = PRIMERO + j * PASO, [x, z] = enVuelta(s), [a, b] = enVuelta(s + 0.3), k = hay * paso(j * 0.05, j * 0.05 + 0.5, c), i = j % TELAS.length;
      M.compose(X.set(x, pisoAbajo(x, z) + 0.012, z), Q.setFromAxisAngle(Y, atan2(a - x, b - z) + 0.12 * sin(j * 2.6)), S.setScalar(Math.max(1e-3, k * (0.96 + 0.06 * cos(j * 3)))));
      for (const im of que[i].children) im.setMatrixAt((j - i) / TELAS.length, M);
    }
    for (const g of que) for (const im of g.children) im.instanceMatrix.needsUpdate = true;
  } };
} };
