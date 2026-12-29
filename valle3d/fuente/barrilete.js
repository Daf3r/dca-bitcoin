// (767) El barrilete, los meses de viento: el chiquitín lo alza, el guía corre con el hilo y sube; se lo presta al más chico y el viento se lo lleva a brincos, con los demás detrás. Después baja despacio, a las manos de quien lo echó.
// El viento sopla siempre hacia la derecha: el barrilete vuela a ese lado de quien lleva el hilo.
import * as T from 'three';
import { hilo, piscucha } from './enseres-ano.js';
import { ALCANZA, agacha, APLAUDE, juego, L, posa } from './juegos-base.js';
import { carrete } from './juegos-cosas.js';
import { TOMA as V } from './gestos.js';
import { entre, pisoAbajo } from './tres-lugares.js';
import { mezcla, paso, tope } from './util.js';

const { PI, atan2, cos, hypot, sin } = Math, D = PI / 2, LARGO = 66;
/** El barrilete por encima de la cabeza; el hilo en alto, y al tirar de él; y el que se lo da a otro. */
const ALZA = { en: [23, 89, -2], dedos: [-0.35, 0.9, 0.1], palma: [-0.7, 0.2, 0.3], polo: [48, 56, 0] }, TIRA = { en: [22, 46, 34], dedos: [-0.3, 0.4, 0.85], palma: [-0.85, 0, 0.35], polo: [43, 32, 4] };
const LE_DA = { en: [13, 31, 40], dedos: [-0.1, 0.1, 1], palma: [-0.9, 0.2, 0], polo: [38, 24, 4] }, LO_TOMA = { en: [13, 50, 38], dedos: [-0.1, 0.2, 1], palma: [-0.9, 0.2, 0], polo: [38, 32, 4] };
/** Cuándo lo sueltan, cuándo se lo da al más chico, cuándo lo jala el viento, cuándo se lo devuelve y cuándo baja. */
const SUELTA = 10, PRESTA = 23.4, JALA = [25.4, 30.6], DEVUELVE = 43, BAJA = [45.4, 51];
const tirones = (n) => (u) => posa(V.hilo, TIRA, 0.5 - 0.5 * cos(u * n));
const J = juego(LARGO, {
  guia: { anda: [[2.6, 6.4, [3.6, 104.6], [8.4, 106.6]], [SUELTA - 0.4, 13.6, [1.6, 107]], [26.8, 32, [10.3, 106.6]], [40.8, 42.2, [10.9, 106.6]], [53.2, 60.2, [7.4, 104.6], [1.29, 102.74]]], mira: [[6.4, 1.3], [13.6, 0.8], [21.4, 1.4], [24.8, 1.1], [32, 1.2], [44.4, 0.9], [59.8, -0.26]],
    hace: [[ALCANZA, 1, 2.3, 0.9, 1], ...agacha(1.9), [V.hilo, 1.8, 13.8, 1, 1], [tirones(2.1), 13.4, 22.8, 1, 1], ['baja', 14, 22, 0.1], [LE_DA, 22.4, PRESTA + 1.4, 1, 1], ['baja', 22.2, 24.8, 0.3], ['prepara', 22.2, 24.8, 0.3], [ALCANZA, 26.4, 31.8, 0.7], [V.panza, 32, 35], ['baila', 32, 35], [APLAUDE, 36, 40.4], [LE_DA, 42, DEVUELVE + 1.2, 1, 1], [tirones(4.6), 43.9, 52, 1, 1], ['baja', 44.6, 51.4, 0.12], [V.hilo, 51.6, 63.2, 1, 1], ...agacha(63.2)] },
  chiquitin: { anda: [[2.6, 8, [8, 104], [13.4, 104.6]], [15, 19, [8.6, 104.4]], [27.4, 32.6, [15, 103.8]], [53.4, 61.6, [9, 103.4], [4.06, 102.6]]], mira: [[7.8, -1], [14, -0.4], [19, -0.6], [32.4, -0.8], [45, -0.3], [61.2, -0.28]],
    hace: [[ALCANZA, 0.9, 2, 0.9], ...agacha(1.8), [ALZA, 1.6, SUELTA + 0.4], [V.sube, SUELTA + 0.2, 14.4], ['brinca', 10.6, 4], [APLAUDE, 19.4, 24.6], ['baila', 19.4, 24.6], [V.sube, 27, 32], [V.panza, 32.4, 35.4], ['baja', 32.4, 35.4, 0.2], [APLAUDE, 36, 41], [V.sube, 46, 50.6], [ALZA, 50.2, 63], ...agacha(63)] },
  peque: { anda: [[17, 21.4, [0.6, 104.8], [3, 105], [3.9, 106.7]], [...JALA, [13, 106.6]], [54.4, 61.6, [8, 107.2], [1, 106], [-1.29, 103.13]]], mira: [[21, -1.2], [24.8, 1.2], [30.6, 0.5], [41, -1.2], [44.6, 0.4], [61, -0.24]],
    hace: [['brinca', 11, 4], [V.sube, 10.6, 16.8], [LO_TOMA, 21.6, PRESTA + 1.2, 1, 1], [V.hilo, 24, 42, 1, 1], [LO_TOMA, 41.8, DEVUELVE + 1, 1, 1], [V.sube, 24.8, 31, 0.8, 0], ['prepara', 24.8, 26.4, 0.5], ['brinca', 32, 2], ['brinca', 34.6, 3], ['brinca', 38.2, 2], ['mece', 32, 41, 0.6], [V.sube, 44.4, 51], ['brinca', 45, 2], [APLAUDE, 51.2, 53]] },
  camisita: { anda: [[27.4, 32.6, [0.5, 104.4], [5.6, 104.6]], [52.2, 57, [0, 104.6], [-3.49, 103.82]]], mira: [[32.4, 1], [56.6, -0.21]],
    hace: [[V.senala, 11, 14.2, 1, 0], ['brinca', 11.2, 2], [APLAUDE, 14.6, 20], [V.sube, 27, 32.4], [V.panza, 33, 36.4], ['baja', 33, 36.4, 0.16], ['baila', 33, 36.4], [V.senala, 37, 41, 1, 0], [APLAUDE, 46, 51.6]] },
  peluche: { anda: [[3.2, 8, [-1, 106.6], [5.6, 104.2]], [27, 31.8, [9.4, 104.2]], [50.8, 58.4, [6.6, 106.4], [-1, 107], [-5, 105.38]]], mira: [[8, 1], [13, 0.6], [31.8, 0.9], [46, 0.5], [59.6, 0.02]],
    hace: [[V.sube, 9.4, 15], ['brinca', 10.4, 7], ['baila', 15.4, 22], [V.sube, 27, 33], ['brinca', 32.4, 3], [APLAUDE, 35, 40], [V.sube, 45.4, 51.4], ['brinca', 46, 7]] },
});
/** En el pasto: el barrilete, delante de quien lo alza; el carrete, delante del guía. */
const EN_EL_PASTO = [4.7, 104.5], CARRETE = [2, 104.1];
/** Quién lleva el hilo: 0, el guía; 1, el más chico. */
const prestado = (u) => paso(PRESTA - 0.4, PRESTA + 0.4, u) - paso(DEVUELVE - 0.4, DEVUELVE + 0.4, u);
/** El barrilete en el segundo `u`: cuánto está en el pasto, cuánto lo sostienen y, en el aire, dónde. */
export function cometa(u) {
  const g = J.va.guia.en(u), p = J.va.peque.en(u), c = J.va.chiquitin.en(u), k = prestado(u), sube = paso(SUELTA - 0.2, 15.4, u) * (1 - paso(...BAJA, u)), v = 4 * sube * (1 - sube), a = [mezcla(g.x, p.x, k) + 6 + 1.2 * sin(u * 0.43) + 0.5 * sin(u * 1.13), 9.4 + 0.9 * sin(u * 0.61) + 0.3 * sin(u * 1.9), 102.6 + 0.6 * sin(u * 0.5)], m = [c.x, pisoAbajo(c.x, c.z) + 0.9 * L.chiquitin + 0.5, c.z];
  return { pasto: 1 - entre(1.18, 2.48, 61.92, 63.52, u), manos: 1 - paso(SUELTA - 0.2, SUELTA + 0.9, u) + paso(BAJA[1] - 0.9, BAJA[1] + 0.1, u), sube, p: [mezcla(m[0], a[0], sube) + v * 0.8 * sin(u * 1.9), mezcla(m[1], a[1] + pisoAbajo(5, 105), sube), mezcla(m[2], a[2], sube)], g: 0.3 * cos(u * 0.43) + 0.1 * sin(u * 2.3) + v * 0.4 * sin(u * 2.6) };
}
/** Lo siguen con la mirada: hacia dónde voltean y cuánto alzan la cara. */
export const barrilete = { ...J, hace(q, u, resto) {
  const H = J.hace(q, u, resto), k = u < 0 || u > LARGO ? 0 : entre(SUELTA, SUELTA + 0.8, BAJA[1], BAJA[1] + 1, u);
  if (!k) return H;
  const d = J.va[q].en(u), { p } = cometa(u), x = p[0] - d.x, z = p[2] - d.z, n = Math.round((atan2(x, z) - d.ry) / (2 * PI));
  H.gira = (H.gira ?? 0) + 0.8 * k * tope(atan2(x, z) - d.ry - n * 2 * PI, -0.9, 0.9) * (1 - 0.5 * d.anda);
  H.cielo = (H.cielo ?? 0) + k * 0.6 * tope(atan2(p[1] - pisoAbajo(d.x, d.z) - 0.8 * L[q], hypot(x, z)) / 1.1) * (1 - 0.4 * d.anda);
  return H;
} };

const A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), P = new T.Quaternion(), Q = new T.Quaternion(), E = new T.Euler();
/** Lo que se ve: el barrilete, su hilo y el carrete (los-juegos.js: `COSAS`). */
export function cosasDelBarrilete() {
  const k = piscucha(), h = hilo(), r = carrete(), TAM = 0.62;
  return { que: [k, r], suelto: [h], sombra: [1], mueve(u, { palma, va, pisa, hay }) {
    const c = cometa(u), ch = va('chiquitin'), [x, z] = EN_EL_PASTO, [rx, rz] = CARRETE, y0 = pisoAbajo(x, z);
    palma('chiquitin', 0, ALZA).getWorldPosition(A).add(palma('chiquitin', 1, ALZA).getWorldPosition(B)).multiplyScalar(0.5);
    A.y += 0.5; A.x -= 0.26 * sin(ch.ry); A.z -= 0.26 * cos(ch.ry); // detrás de la cabeza y de pie, tomado de los lados
    k.position.set(...c.p).lerp(A, c.manos).lerp(C.set(x, y0 + 0.03, z), c.pasto);
    // La varilla baja describiendo un arco, sin clavar su punta al doblar las rodillas.
    k.position.y += 0.8 * c.pasto * (1 - c.pasto);
    k.quaternion.setFromEuler(E.set(-0.32, 0.2 * sin(u * 0.5), -c.g)).slerp(P.setFromEuler(E.set(-0.12, ch.ry, 0, 'YXZ')), c.manos).slerp(P.setFromEuler(E.set(-PI / 2, 0, 0.2, 'YXZ')), c.pasto);
    k.scale.setScalar(TAM * hay);
    // La cola pivota en el nudo. Al alzarla, los lazos se arrastran por el prado
    // hasta que el nudo está lo bastante alto para que cuelguen los seis.
    const cola = k.userData.cola;
    C.copy(cola.position).multiplyScalar(k.scale.x).applyQuaternion(k.quaternion).add(k.position);
    const cae = paso(0.12, 1.59, C.y - y0);
    cola.quaternion.copy(k.quaternion).invert().multiply(Q.copy(P).slerp(k.quaternion, cae));
    cola.children.forEach((l, i) => {
      const onda = sin(u * 2.4 - i * 0.7);
      l.position.set((0.05 * (1 - c.pasto) + 0.12 * c.sube) * (i + 1) * onda + c.g * i * 0.12 * c.sube,
        -0.34 * (i + 1), 0.1 * c.sube * cos(u * 2 - i) + 0.14 * (1 - cae));
      l.rotation.z = 0.5 * onda * c.sube;
    });
    // El carrete pasa de una patita a la otra; mientras no juegan, está en el pasto.
    const o = palma('guia', 1, V.hilo), o1 = palma('peque', 1, V.hilo), n = prestado(u), suelo = 1 - entre(1.5, 2.3, 62.8, 63.6, u);
    // Tenderlo con la salida del hilo arriba para conservar la comba sobre el pasto.
    r.position.copy(o.getWorldPosition(A)).lerp(o1.getWorldPosition(B), n).lerp(C.set(rx, pisoAbajo(rx, rz) + 0.162, rz), suelo);
    r.quaternion.copy(o.getWorldQuaternion(P)).slerp(o1.getWorldQuaternion(Q), n).slerp(P.setFromEuler(E.set(-D, 0, 0.7)), suelo);
    r.scale.setScalar(0.026 * hay);
    r.updateMatrixWorld(true); r.userData.punta.getWorldPosition(A);
    k.updateMatrixWorld(true); h.userData.tiende(A, k.localToWorld(B.set(0, 0.25, 0.14)));
    pisa(0, k.position.x, k.position.z, 0.7, k.position.y - y0);
  } };
}
