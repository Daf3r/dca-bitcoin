// (667) El dedal, el hito de las etapas: una torre de plata boca abajo, con la escalera por dentro dándole la vuelta a un carrete. «Tú» entra por la puerta, se le ve subir por dos ventanas inclinadas y sale
// al balcón a saludar. Mide 36 metros de orilla, como el arco y la escalinata.
import * as T from 'three';
import { lamina } from '../enseres-ano.js';
import { TOMA } from '../gestos.js';
import { luces, ovalo } from '../obra-orilla.js';
import { P } from '../plantas.js';
import { arranca, mezcla, paso, tope } from '../util.js';
import { botonGrande, carreteDeLuz, entera, hebra, ORO, VERDE } from './hilo-suelto.js';
import { ACERO, gira, HIERRO, suela } from './pasos.js';

const { abs, atan2, cos, exp, floor, hypot, max, min, PI, round, sin, sqrt } = Math, CB = new T.Color();
/** Su sitio, su radio abajo y donde empieza la cúpula, a qué altura; lo que sube una vuelta de escalera, y desde dónde y a qué distancia del eje va. */
const DEDAL = { z: -3.6, R: 4.9, RT: 4.05, h: 13.1, vuelta: 5.3, y0: 0.16, desde: 2.62, r: 2.86 };
/** La escalera: `k`, vueltas desde la puerta → ángulo y altura (sobre el piso de la torre). */
const peldano = (k) => [DEDAL.desde - k * 2 * PI, DEDAL.y0 + k * DEDAL.vuelta];
/** ¿Esa parte del muro es ventana? Dos ranuras que siguen la escalera, la puerta de abajo y la del balcón. `a`, el ángulo; `y`, la altura. */
function hueco(a, y) {
  const D = DEDAL, s = sin(a); if (s < 0.05) return false;
  let d = (D.desde - a) / (2 * PI); d -= floor(d); // cuánto de la vuelta va
  if (y < 3.95 && abs(a - 2.36) < 0.25 * sqrt(max(0, 1 - (max(0, y - 2.8) / 1.15) ** 2))) return true;
  if (y > D.y0 + 2.167 * D.vuelta && abs(a - PI / 2) < 0.26 * sqrt(max(0, 1 - (max(0, y - 14.0) / 1.1) ** 2)) && y < 15.1) return true;
  for (const n of [0, 1]) { const e = D.y0 + (n + d) * D.vuelta, m = (y - e - (n ? 2.72 : 2.86)) / (n ? 1.68 : 1.84), l = n ? (a - 1.56) / 1.1 : (a - 1.1) / 0.72; if (abs(m) < 1 && abs(l) < 1 && abs(m) ** 5 + abs(l) ** 11 < 1) return true; }
  return false;
}
const radio = (y) => { const D = DEDAL; return y <= D.h ? mezcla(D.R, D.RT, (y / D.h) ** 1.25) : D.RT * sqrt(max(0, 1 - ((y - D.h) / 3.9) ** 2.3)); };
/** Las vueltas de la escalera, de la puerta al balcón, y el segundo en que empieza la salida. */
const K0 = (DEDAL.desde - 2.36) / (2 * PI), K1 = 2 + (DEDAL.desde - PI / 2) / (2 * PI), SALE = 40;
/** El pie de la puerta y, ya adentro, el del primer peldaño y un sitio que el muro tapa. */
const PUERTA = [cos(2.36) * (DEDAL.R + 1.5), DEDAL.z + sin(2.36) * (DEDAL.R + 1.5)], DENTRO = [cos(2.36) * DEDAL.r, DEDAL.z + sin(2.36) * DEDAL.r], TAPADO = [cos(3.3) * DEDAL.r, DEDAL.z + sin(3.3) * DEDAL.r];
export const dedal = {
  va: [0.2, 2.7, ...DENTRO],
  /** Por dónde se va: si apenas subía, se devuelve; si ya iba arriba, desanda hasta donde el muro lo tapa y sale por la puerta de abajo. Tapado queda por detrás (a los 4.95 y a los 8.5) y antes del balcón. */
  salida: (s) => (s <= 4.95 ? [[s, 0.2]] : [s > 9.5 ? [min(s, 11.2), 9.5] : s > 8.5 ? null : [s, 4.95], [SALE + 1, SALE], [2.45, 0.2]].filter(Boolean)),
  ramal: [-4.0, 1.4, 1.6], estorba: [[0, -3.6, 8.4], [-4.4, 2.4, 3.2], [3.6, 3.2, 3.6], [9.6, 1.6, 3.4], [-10.6, 1.4, 3.6]], faroles: [[-15.6, 5.8], [15.6, 5.8]], arbol: [-14.2, 3.2], menos: { arbol: 0.7 },
  suelo: (x, z, y) => mezcla(y, 0.86, ovalo(x, z, 0, -2.6, 12.4, 8.4, 0.78, 1)),
  tinte: (c, x, z, _y, { g }) => { const d = hypot(x / 7.6, (z + 2.4) / 6.6), a = atan2(z + 2.4, x), q = (d * 4.2) % 1, r = ((a * 14) / PI + (floor(d * 4.2) % 2) * 0.5 + 40) % 1; if (d < 1.04) c.lerp(CB.set(q < 0.09 || r < 0.05 ? '#f4ead0' : ['#9aa79f', '#a8b3ac', '#8b9a90'][(floor((a * 14) / PI + 40 + (floor(d * 4.2) % 2) * 0.5) + floor(d * 4.2)) % 3]), 0.93 * paso(1.03, 0.98, d + (g - 0.5) * 0.03)); },
  /** Entra por la puerta, sube por dentro y sale al balcón a saludar. */
  gesto(w, c, de = [0, 8.7]) {
    const D = DEDAL, y0 = c.y(0, 4) + 0.02, piso = y0 + peldano(K0)[1];
    // Por donde sale: de detrás del muro, abajo, a la puerta.
    if (w >= SALE) { const f = this.gesto(2.45, c, de), l = w - SALE, x = mezcla(f.x, TAPADO[0], l), z = mezcla(f.z, TAPADO[1], l); return { x, z, y: piso, ry: gira(f.ry, atan2(TAPADO[0] - f.x, TAPADO[1] - f.z), paso(0, 0.6, l)), alza: 1, pose: { anda: 1, zanco: f.pose.zanco + hypot(x - f.x, z - f.z) / 1.815 } }; }
    // Hasta la puerta y adentro, de una sola vez.
    const l1 = hypot(PUERTA[0] - de[0], PUERTA[1] - de[1]), l2 = hypot(DENTRO[0] - PUERTA[0], DENTRO[1] - PUERTA[1]), va = (l1 + l2) * arranca(tope((w - 0.2) / 2.5), 0.14, 0.12), e2 = max(0, va - l1) / l2, ry1 = atan2(PUERTA[0] - de[0], PUERTA[1] - de[1]), ry2 = atan2(DENTRO[0] - PUERTA[0], DENTRO[1] - PUERTA[1]), hacia = gira(gira(0.55, ry1, paso(0.2, 0.65, w)), ry2, paso(l1 - 0.9, l1 + 0.7, va));
    const u = tope((w - 2.7) / 7.6), k = mezcla(K0, K1, arranca(u, 0.06, 0.08)), [a, y] = peldano(k), tg = atan2(sin(a), -cos(a)), ry = gira(gira(hacia, tg, paso(2.45, 3.05, w)), 0, paso(10.2, 10.7, w)); // `tg`, hacia dónde sube
    if (w < 2.7) { let x = 0, z = 0; for (let i = -3; i < 4; i++) { const d = va + i * 0.35, q = d < l1 ? d / l1 : (d - l1) / l2, [A, B] = d < l1 ? [de, PUERTA] : [PUERTA, DENTRO]; x += mezcla(A[0], B[0], q) / 7; z += mezcla(A[1], B[1], q) / 7; } return { x, z, y: mezcla(suela(c, x, z), piso, paso(0, 1, e2)), ry, alza: tope((w - 2.2) * 2), pose: { anda: paso(0.2, 0.5, w), zanco: va / 1.815 } }; }
    const sale = paso(10.3, 11.2, w), r = mezcla(min(D.r, radio(y + 3.5) - 1.62), D.RT + 0.86, sale), hola = paso(11.4, 11.8, w) * (1 - paso(15, 15.5, w));
    return { x: cos(a) * r, z: D.z + sin(a) * r, y: y0 + y + 0.05 * paso(2.7, 3, w), ry, alza: 1, pose: { anda: 1 - paso(10.95, 11.3, w), zanco: (l1 + l2) / 1.815 + ((k - K0) * 2 * PI * D.r) / 1.5 + sale * 1.2, saluda: hola, brazo: 0, gira: 0.35 * sin(a) * paso(2.7, 3.2, w) * (1 - paso(10.1, 10.6, w)), brinca: w > 11.8 && w < 15.13 ? ((w - 11.8) * 1.5) % 1 : 0 } };
  },
  haz(c) {
    const { m, v, h, az } = c, D = DEDAL, y0 = c.y(0, 4) + 0.02, T0 = 16.98, NU = 112, NV = 62, K = new T.Color(), K2 = new T.Color();
    // El muro, por fuera y por dentro, con sus huecos. La plata va pintada: franjas de luz que siguen la curva.
    const FOCO_ = [0.2, 0.36, 1.12, 1.3, 2.0].map((k) => { const [a, y] = peldano(k); return [cos(a) * 1.5, y + 3.4, sin(a) * 1.5]; });
    const muro = (dentro) => {
      const pos = [], col = [], ix = [], id = new Int32Array((NU + 1) * (NV + 1)).fill(-1), P_ = (i, j) => { const k = j * (NU + 1) + i; if (id[k] >= 0) return id[k]; const a = (i / NU) * 2 * PI, y = (j / NV) ** 0.94 * (T0 - 0.02), r = max(0.02, radio(y) - (dentro ? 0.42 : 0)); pos.push(cos(a) * r, y - (dentro && y > D.h ? 0.35 : 0), sin(a) * r); if (dentro) { let k = 0; for (const q of FOCO_) k += exp(-((cos(a) * r - q[0]) ** 2 + (y - q[1]) ** 2 + (sin(a) * r - q[2]) ** 2) / 9); K.set('#9a6530').lerp(K2.set('#ffd694'), min(1, 0.12 + k * 0.95)); K.r += 2; K.g += 2; K.b += 2; } else { const b = 0.5 + 0.5 * sin(a * 3 + 0.7), q = 0.5 + 0.5 * cos((a - 2.05) * 2); K.set('#7d8b96').lerp(K2.set('#f4f8fa'), 0.28 + 0.4 * b * b + 0.3 * q ** 6); } col.push(K.r, K.g, K.b); return (id[k] = pos.length / 3 - 1); };
      for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = ((i + 0.5) / NU) * 2 * PI, y = ((j + 0.5) / NV) ** 0.94 * T0; if (hueco(a, y) || (dentro && sin(a) > 0.2 && y > D.h + 0.6)) continue; const q = [P_(i, j), P_(i, j + 1), P_(i + 1, j), P_(i + 1, j + 1)]; ix.push(...(dentro ? [q[0], q[2], q[1], q[2], q[3], q[1]] : [q[0], q[1], q[2], q[2], q[1], q[3]])); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); (dentro ? v : m).pon(g, new Float32Array(col), { y: y0, z: D.z });
    };
    muro(false); muro(true);
    // El canto de cada hueco: se busca su orilla punto por punto, y por ahí va un ribete de oro.
    const orilla = (a0, y1) => { const L = []; for (let i = 0; i <= 120; i++) { const t = (i / 120) * 2 * PI, dx = cos(t), dy = sin(t); let lo = 0, hi = 5; for (let q = 0; q < 18; q++) { const e = (lo + hi) / 2; if (hueco(a0 + (dx * e) / 4.5, y1 + dy * e)) lo = e; else hi = e; } const a = a0 + (dx * lo) / 4.5, y = max(0.02, y1 + dy * lo), r = radio(y) - 0.12; L.push([cos(a) * r, y0 + y, D.z + sin(a) * r]); } return L; };
    for (const [a, y] of [[2.36, 1.8], [1.1, D.y0 + ((D.desde - 1.1) / (2 * PI)) * D.vuelta + 2.86], [1.56, D.y0 + (1 + (D.desde - 1.56) / (2 * PI)) * D.vuelta + 2.72], [PI / 2, 13.4]]) m.tubo(orilla(a, y), 0.17, [ORO, '#ffdc8a'], { n: 6, tramos: 110, tapas: false });
    // Los hoyitos del dedal, en hileras corridas, y la franja lisa de abajo con su cenefa.
    const gh = new T.SphereGeometry(1, 8, 2, 0, PI * 2, 0, PI / 2); for (let j = 0; j < 19; j++) { const y = 3.1 + j * 0.6; if (y > 13.5) break; const r = radio(y), n = round((2 * PI * r) / 0.66); for (let i = 0; i < n; i++) { const a = ((i + (j % 2) * 0.5) / n) * 2 * PI; if (sin(a) < -0.45) continue; if ([0, 1, -1].some((e) => [0, 1, -1].some((q) => hueco(a + e * 0.12, y + q * 0.5)))) continue; m.en({ x: cos(a) * (r - 0.01), y: y0 + y, z: D.z + sin(a) * (r - 0.01), ry: PI / 2 - a }, () => m.pon(gh, ['#66757f', '#94a3ad'], { rx: PI / 2, sx: 0.19, sy: 0.035, sz: 0.19 })); } }
    for (const [y, r, t] of [[0.18, 0.36, ORO], [2.2, 0.12, ORO], [0.92, 0.09, '#c98f34']]) { const g = new T.TorusGeometry(radio(y) + 0.02, r, 10, 90).rotateX(PI / 2), q = g.attributes.position; if (y > 0.5) { const ix = g.index.array, S = []; for (let i = 0; i < ix.length; i += 3) { const a = atan2(q.getZ(ix[i]), q.getX(ix[i])); if (!hueco(a, y) || y < 0) S.push(ix[i], ix[i + 1], ix[i + 2]); } g.setIndex(S); } else { const ix = g.index.array, S = []; for (let i = 0; i < ix.length; i += 3) { const a = atan2(q.getZ(ix[i]), q.getX(ix[i])); if (!hueco(a, 1)) S.push(ix[i], ix[i + 1], ix[i + 2]); } g.setIndex(S); } m.pon(g, t, { y: y0 + y, z: D.z }); }
    for (let i = 0; i < 34; i++) { const a = ((i + 0.5) / 34) * 2 * PI; if (hueco(a, 1.55) || hueco(a + 0.09, 1.55) || hueco(a - 0.09, 1.55) || sin(a) < -0.45) continue; m.en({ x: cos(a) * (radio(1.55) + 0.02), y: y0 + 1.55, z: D.z + sin(a) * (radio(1.55) + 0.02), ry: PI / 2 - a }, () => { for (const q of [-1, 1]) m.bloque(0.1, 0.72, 0.09, '#2a8a60', { rz: q * 0.72, r: 0.03 }); }); }
    // Por dentro: el eje, los peldaños y la luz. El eje es un carrete altísimo, con su hilo enrollado.
    m.cil(0.95, 0.95, D.vuelta * 2.3, '#a86a44', { y: y0 + D.vuelta * 1.15, z: D.z, n: 18 }); { const g = new T.CylinderGeometry(1.06, 1.06, D.vuelta * 2.2, 26, 1, true); v.pon(g, entera(g, VERDE), { y: y0 + D.vuelta * 1.12, z: D.z }); } for (let i = 0; i < 40; i++) m.pon(new T.TorusGeometry(1.07, 0.03, 3, 20).rotateX(PI / 2), '#1c7a50', { y: y0 + 0.3 + i * 0.29, z: D.z });
    const KF = 2 + (D.desde - PI / 2) / (2 * PI); for (let i = 0; i < 74; i++) { const k = (i / 73) * (KF + 0.05), [a, y] = peldano(k); m.en({ y: y0 + y, z: D.z, ry: -a }, () => { const q = 2 * PI * (KF + 0.05) / 73, r0 = 0.98, r1 = min(4.4, radio(y + 1) - 0.4), f = new T.Shape(); f.moveTo(r0, -r0 * q * 0.6).lineTo(r1, -r1 * q * 0.6).lineTo(r1, r1 * q * 0.6).lineTo(r0, r0 * q * 0.6).lineTo(r0, -r0 * q * 0.6); m.placa(f, 0.16, i % 2 ? '#f0e4c8' : '#dccfae', { y: -0.1, rx: -PI / 2 }); }); }
    for (const [k, r] of [[0.2, 1.6], [0.36, 1.6], [1.12, 1.6], [1.3, 1.6], [2.0, 1.4]]) { const [a, y] = peldano(k); v.esfera(0.24, '#ffe2ae', { x: cos(a) * 1.5, y: y0 + y + 3.7, z: D.z + sin(a) * 1.5, n: 12 }); c.hal(cos(a) * 1.5, y0 + y + 3.7, D.z + sin(a) * 1.5 + 0.3, r); } c.lamp(0.6, y0 + 3.6, D.z + 2.6, 6.5); c.lamp(-0.4, y0 + 8.8, D.z + 2.6, 7);
    // El balcón de arriba: media luna de oro, con baranda de hilo; y en la punta, la bandera.
    { const y = y0 + D.y0 + KF * D.vuelta, R0 = D.RT - 0.5, R1 = D.RT + 1.75, f = new T.Shape(), n = 26, A0 = PI / 2 - 0.72, A1 = PI / 2 + 0.72; for (let i = 0; i <= n; i++) { const a = mezcla(A0, A1, i / n); f[i ? 'lineTo' : 'moveTo'](cos(a) * R1, -sin(a) * R1); } for (let i = n; i >= 0; i--) { const a = mezcla(A0, A1, i / n); f.lineTo(cos(a) * R0, -sin(a) * R0); } m.placa(f, 0.24, ['#c98f34', '#ffdc8a'], { y: y - 0.16, z: D.z, rx: -PI / 2, bisel: 0.04 });
      for (let i = 0; i <= 8; i++) { const a = mezcla(A0 + 0.03, A1 - 0.03, i / 8); m.cil(0.075, 0.06, 1.0, HIERRO[0], { x: cos(a) * (R1 - 0.16), y: y + 0.52, z: D.z + sin(a) * (R1 - 0.16), n: 8 }).esfera(0.1, ORO, { x: cos(a) * (R1 - 0.16), y: y + 1.06, z: D.z + sin(a) * (R1 - 0.16), n: 9 }); } for (const [q, r] of [[0.94, 0.055], [0.5, 0.035]]) hebra(v, Array.from({ length: 17 }, (_, i) => { const a = mezcla(A0 + 0.03, A1 - 0.03, i / 16); return [cos(a) * (R1 - 0.16), y + q - 0.05 * abs(sin(i * PI / 2)), D.z + sin(a) * (R1 - 0.16)]; }), r, 50);
      for (const s of [-1, 1]) m.tubo([[s * 1.6, y - 0.2, D.z + R1 - 0.75], [s * 1.5, y - 0.9, D.z + D.RT + 0.35], [s * 1.35, y - 1.5, D.z + D.RT - 0.1]], 0.13, HIERRO[0], { n: 8, tramos: 8 }); c.lamp(0, y + 2.4, D.z + D.RT + 1.8, 6.5); c.hal(0, y + 2.6, D.z + D.RT, 1.8); }
    { const y = y0 + T0 - 0.1; m.cil(0.5, 0.36, 0.34, ORO, { y, z: D.z, n: 18 }).cil(0.1, 0.07, 3.4, '#cfd8de', { y: y + 1.8, z: D.z, n: 9 }).esfera(0.19, ORO, { y: y + 3.6, z: D.z, n: 12 }); lamina(m, 14, 6, (u, w) => [0.07 + u * 2.7 - 0.36 * (1 - abs(w - 0.5) * 2) * paso(0.55, 1, u), y + 3.4 - w * 1.45 - u * 0.12, D.z + sin(u * 6) * 0.2 * u], '#ff8420', 0.03); }
    // El hilo: sale del ojo de una aguja clavada, da la vuelta a la torre y baja a un carrete.
    { const ax = 9.4, az_ = 1.2, ya = c.y(ax, az_); m.tubo([[ax + 0.25, ya - 0.9, az_], [ax - 0.5, ya + 7.2, az_ - 0.4]], (t) => 0.05 + 0.17 * t, ACERO, { n: 9, tramos: 2 }).pon(new T.TorusGeometry(0.36, 0.13, 7, 22), ACERO, { x: ax - 0.56, y: ya + 7.95, z: az_ - 0.44, sy: 2.3, rz: 0.09 });
      hebra(v, [[ax + 1.5, ya + 4.2, az_ - 0.2], [ax + 0.4, ya + 7.0, az_ - 0.5], [ax - 0.56, ya + 8.0, az_ - 0.44], [ax - 2.2, ya + 7.5, az_ - 1.4], [D.RT + 0.9, y0 + 7.2, D.z + 1.2], [D.R + 0.25, y0 + 3.4, D.z + 1.4], [D.R + 1.3, c.y(D.R + 1.3, -0.6) + 0.12, -0.6], [7.0, c.y(7.0, 1.4) + 0.1, 1.4], [7.6, c.y(7.6, 3.2) + 0.9, 3.2]], 0.09, 110); carreteDeLuz(m, v, 8.0, c.y(8.0, 3.4) - 0.05, 3.4, 1.9); c.hal(8.0, c.y(8, 3.4) + 1.5, 4.4, 2.6); c.lamp(8.4, c.y(8, 3.4) + 2.4, 5.2, 6.5); }
    // A los lados: dedales chicos con flores, botones para sentarse y una cinta métrica que hace de bordillo.
    for (const [x, z, s] of [[-9.6, 1.4, 1.5], [-11.6, 0.4, 2.1], [11.9, 0.2, 1.7], [-7.9, 3.4, 0.9]]) { const y = c.y(x, z) - 0.05; m.torno([[0, 0], [0.62, 0], [0.62, 0.1], [0.55, 0.16], [0.5, 1.0], [0.42, 1.0], [0.44, 0.8], [0, 0.78]], ['#9aa7b2', '#f2f6f8'], { x, y, z, s, n: 26 }); m.pon(new T.TorusGeometry(0.6 * s, 0.05 * s, 6, 26).rotateX(PI / 2), ORO, { x, y: y + 0.06 * s, z }); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = (0.06 + 0.024 * i) * s; m.esfera(0.12 * s, ['#ff9ec4', '#ffce5a', '#fff4de', '#c79bea'][i % 4], { x: x + cos(a) * r, y: y + (1.05 + (i % 3) * 0.1) * s, z: z + sin(a) * r, n: 8 }); h.pon(new T.SphereGeometry(1, 7, 5), ['#3f8a4a', '#8fce5f'], { x: x + cos(a) * r, y: y + 0.92 * s, z: z + sin(a) * r, s: 0.14 * s }); } }
    for (const [x, z, r, t] of [[4.6, 4.6, 0.95, ['#54439c', '#a99be0']], [6.4, 5.3, 0.75, ['#c98f34', '#ffe09a']], [2.7, 5.0, 0.7, ['#1f6b4a', '#7cc98a']]]) { const y = c.y(x, z); m.cil(r * 0.42, r * 0.5, 0.52, HIERRO, { x, y: y + 0.24, z, n: 14 }); botonGrande(m, x, y + 0.6, z, r, t, { ry: x }); }
    P.arbol(h, -14.2, c.y(-14.2, -3.4), -3.4, 1.6, az); P.arbol(h, 14.4, c.y(14.4, -3.6), -3.6, 1.5, az);
    c.oso('dama', -8.2, 5.2, { alto: 2.35, ry: 0.5, t: 1.4, pose: { manos: [null, TOMA.senala], cielo: 0.4 } }); /* Encima de los botones: abajo los tapa el letrero. */ c.oso('osezno', 4.5, 4.6, { y: c.y(4.6, 4.6) + 0.71, alto: 1.95, ry: -0.35, t: 1.0, guarda: true, pose: { cielo: 0.3, manos: [null, TOMA.senala] } }); c.oso('osezna', 6.4, 5.3, { y: c.y(6.4, 5.3) + 0.69, alto: 1.95, ry: -0.55, t: 1.7, guarda: true, pose: { saluda: 1, brazo: 0 } });
    luces(c, Array.from({ length: 9 }, (_, i) => { const a = mezcla(0.15, 2.99, i / 8); return [cos(a) * (radio(13.0) + 0.12), y0 + 13.5, D.z + sin(a) * (radio(13.0) + 0.12)]; }).filter(([x]) => abs(x) > 1.2), 0.2, 0.34); luces(c, Array.from({ length: 11 }, (_, i) => { const a = mezcla(0.05, 3.09, i / 10); return [cos(a) * (radio(2.2) + 0.2), y0 + 2.55, D.z + sin(a) * (radio(2.2) + 0.2)]; }), 0.16, 0.34);
  },
};
