// (861) La casa de la guardia, junto a la puerta grande: zócalo de piedra suelta, muros encalados con sus vigas, puerta de tablones, ventanas metidas en el muro y un techo de
// escamas de barro. Va en la malla del rincón (rincon.js), que le pone la veta a la madera y el grano a la cal. Sus vidrios y su farol siguen en la peña: se prenden con los del castillo.
import * as T from 'three';
import { piedra } from './canteria.js';
import { arbusto, Cintas } from './hierbas-vivas.js';
import { farolon, todos, ventanita } from './taller.js';
import { rellanos } from './terreno.js';

/** De qué es cada pieza (`hueso`), para el sombreador del rincón. */
export const CAL = 1, PALO = 2, TABLA = 2.5, PIEDRA = 3, HIERRO = 3.5, BARRO = 0.3, LUZ = 6.5, AGUA = 7;
const { PI, cos, sin, hypot, atan2 } = Math;
const W = 5.6, D = 4.2, H = 4.5, ALTO = 4, Z = D / 2, PX = -1.25, VX = 1.35;
/** Dónde nace el asta de la bandera, vista desde la casa. */
const ASTA = [3.8 * cos(0.16), 3.8 * sin(0.16)];
/** Dónde está: la misma planta que tenía. */
export const CASA = { x: rellanos.cabana.x + 0.1, y: rellanos.cabana.y + 0.1, z: rellanos.cabana.z - 0.9, ry: 0.16 };
/** Lo que se queda en la peña: los dos vidrios y el farol de la puerta. */
export const luces = () => todos(CASA, () => { ventanita(0, H + ALTO * 0.34, Z - 0.16, 0.86, 1.2); ventanita(VX, 2.35, Z - 0.16, 1.14, 1.6); farolon(PX + 1.42, 3.2, Z + 0.5, 0.17); });

const GRISES = ['#b9ad92', '#a89c84', '#c9bd9f', '#978e7c', '#d6c9a8'];
/** Una hilada de piedras, de [x, z] a [x, z]; cada una de su largo. */
export function hilada(m, [x0, z0], [x1, z1], y, h, hondo, az, tonos = GRISES) {
  const L = hypot(x1 - x0, z1 - z0), ry = -atan2(z1 - z0, x1 - x0);
  m.hueso = PIEDRA;
  for (let u = 0; u < L - 0.05; ) {
    let w = Math.round((0.5 + az() * 0.5) * 10) / 10;
    if (L - u - w < 0.4) w = L - u;
    const t = (u + w / 2) / L;
    m.pon(piedra(Math.round((w - 0.03) * 100) / 100, h - 0.03, hondo, 0.05, true), tonos[Math.floor(az() * tonos.length)], { x: x0 + (x1 - x0) * t, y: y + h / 2, z: z0 + (z1 - z0) * t, ry: ry + (az() - 0.5) * 0.03, sz: 0.94 + az() * 0.12 });
    u += w;
  }
}
/** Una viga de (x, y) a (x, y), en la fachada. */
const viga = (m, x0, y0, x1, y1, g = 0.24, z = Z + 0.05) => { const L = hypot(x1 - x0, y1 - y0), a = atan2(y1 - y0, x1 - x0), de = Math.abs(a) > 0.8; m.hueso = de ? PALO : TABLA; m.bloque(L, g, 0.2, de ? '#6a4a33' : '#60422d', { x: (x0 + x1) / 2, y: (y0 + y1) / 2, z, rz: a, r: 0.045 }); };
/** Un agua del techo, de escamas que se montan. El alero, abajo; `v`, hacia arriba. */
function escamas(m, largo, ancho, az) {
  const p = [], c = [], ix = [], F = Math.round(largo / 0.46), N = Math.round(ancho / 0.42), w = ancho / N, k = new T.Color(), T0 = ['#a8432c', '#c25a3a', '#933724', '#d0704a', '#b54e33'];
  for (let f = 0; f < F; f++) for (let i = -1; i < N; i++) {
    const x = (i + 0.5 + (f % 2) * 0.5) * w - ancho / 2 + w / 2, y = (f * largo) / F, b = p.length / 3, alza = 0.07 + az() * 0.03, gira = (az() - 0.5) * 0.06;
    if (Math.abs(x) > ancho / 2 + 0.01) continue;
    k.set(T0[Math.floor(az() * 5)]).multiplyScalar(0.86 + az() * 0.26);
    const borde = [[-0.48, 0.62], [-0.48, 0.16], [-0.3, -0.04], [0, -0.12], [0.3, -0.04], [0.48, 0.16], [0.48, 0.62]];
    for (const [u, v] of borde) for (const h of [1, 0]) { p.push(x + u * w + v * gira, h * alza * (1 - v * 0.9) + 0.02, -(y + v * (largo / F) * 1.6)); c.push(k.r * (h ? 1 : 0.55), k.g * (h ? 1 : 0.55), k.b * (h ? 1 : 0.55)); }
    for (let j = 1; j < 6; j++) ix.push(b, b + j * 2, b + j * 2 + 2);
    for (let j = 0; j < 6; j++) { const a = b + j * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix);
  const q = g.toNonIndexed(); q.computeVertexNormals();
  m.hueso = BARRO;
  m.pon(q, new Float32Array(ix.flatMap((i) => [c[i * 3], c[i * 3 + 1], c[i * 3 + 2]])));
}
const hueco = (x, y, w, h) => { const q = new T.Path(), r = w / 2; q.moveTo(x - r, y); q.lineTo(x - r, y + h - r); q.absarc(x, y + h - r, r, PI, 0, true); q.lineTo(x + r, y); q.lineTo(x - r, y); return q; };
/** Las dovelas de un arco de medio punto, y sus jambas. */
export function marco(m, x, y, z, w, h, g, az, n = 9) {
  const r = w / 2; m.hueso = PIEDRA;
  for (let i = 0; i < n; i++) { const a = PI - ((i + 0.5) / n) * PI, clave = i === (n - 1) / 2 ? 0.08 : 0; m.pon(piedra(Math.round((PI * (r + g / 2)) / n * 100) / 100 - 0.02, g + clave, 0.34, 0.04, true), GRISES[(i * 3) % 5], { x: x + cos(a) * (r + g / 2 + clave / 2), y: y + h - r + sin(a) * (r + g / 2 + clave / 2), z, rz: a - PI / 2 }); }
  const k = Math.max(1, Math.round((h - r) / 0.46)), e = (h - r) / k;
  for (const l of [-1, 1]) for (let i = 0; i < k; i++) { const a = g + ((i + (l > 0 ? 1 : 0)) % 2 ? 0.16 : 0); m.pon(piedra(Math.round(a * 100) / 100, Math.round((e - 0.03) * 100) / 100, 0.34, 0.04, true), GRISES[Math.floor(az() * 5)], { x: x + l * (r + a / 2), y: y + (i + 0.5) * e, z }); }
}
export function guardia(m, az) {
  m.en(CASA, () => {
    // El muro de enfrente, de una pieza y con sus huecos de verdad; detrás, el cuerpo.
    const f = new T.Shape([[-W / 2, 0.3], [W / 2, 0.3], [W / 2, H], [0, H + ALTO - 0.12], [-W / 2, H]].map((q) => new T.Vector2(...q)));
    f.holes.push(hueco(PX, 0.31, 1.64, 2.95), hueco(VX, 1.55, 1.14, 1.62), hueco(0, H + ALTO * 0.34 - 0.6, 0.86, 1.22));
    m.hueso = CAL;
    m.placa(f, 0.34, '#efc98a', { z: Z - 0.34, curva: 8 });
    m.caja(W - 0.02, H - 0.2, D - 0.4, '#e6bd7c', { y: H / 2 + 0.1, z: -0.2 });
    const g = new T.Shape([[-W / 2, H], [W / 2, H], [0, H + ALTO - 0.14]].map((q) => new T.Vector2(...q)));
    m.placa(g, 0.2, '#e6bd7c', { z: -Z });
    // Por detrás, el mismo entramado, más sencillo.
    for (const l of [-1, 1]) { viga(m, l * (W / 2 - 0.1), 0.9, l * (W / 2 - 0.1), H, 0.28, -Z - 0.05); viga(m, l * 0.75, 0.9, l * 0.75, H, 0.2, -Z - 0.03); viga(m, l * 1.95, H + 0.1, l * 0.1, H + ALTO * 0.62, 0.2, -Z - 0.02); }
    viga(m, -W / 2 - 0.12, H, W / 2 + 0.12, H, 0.32, -Z - 0.08); viga(m, 0, H + 0.1, 0, H + ALTO * 0.8, 0.22, -Z - 0.04); viga(m, -W / 2 + 0.1, 2.6, W / 2 - 0.1, 2.6, 0.2, -Z - 0.03);
    for (let i = 0; i < 3; i++) hilada(m, [-W / 2 - 0.12, -Z - 0.02], [W / 2 + 0.12, -Z - 0.02], -0.42 + i * 0.44, 0.44, 0.34, az);
    m.hueso = 0; m.caja(W - 0.4, H - 0.4, 0.04, '#2a1d16', { y: H / 2 + 0.2, z: Z - 0.36 }).caja(1.3, 1.9, 0.04, '#2a1d16', { y: H + 1.35, z: Z - 0.36 }); // lo oscuro de adentro
    // El zócalo: tres hiladas, y se interrumpe en la puerta.
    for (let i = 0; i < 3; i++) { const y = -0.42 + i * 0.44, s = 0.16 - i * 0.03; hilada(m, [-W / 2 - s, Z + 0.02], [PX - 1.12, Z + 0.02], y, 0.44, 0.34, az); hilada(m, [PX + 1.12, Z + 0.02], [W / 2 + s, Z + 0.02], y, 0.44, 0.34, az); for (const l of [-1, 1]) hilada(m, [l * (W / 2 + 0.02), Z - 0.2], [l * (W / 2 + 0.02), -Z], y, 0.44, 0.34, az); }
    // El entramado.
    for (const l of [-1, 1]) {
      viga(m, l * (W / 2 - 0.1), 0.9, l * (W / 2 - 0.1), H, 0.28); viga(m, l * 0.62, H + 0.1, l * 0.62, H + ALTO * 0.72, 0.2, Z + 0.03); viga(m, l * (W / 2 - 0.3), H + 0.12, l * 0.66, H + 1.5, 0.2, Z + 0.02);
      m.hueso = PALO; for (const z of [-Z + 0.14, 0, Z - 0.3]) m.bloque(0.16, H - 0.9, 0.26, '#60422d', { x: l * (W / 2 + 0.03), y: H / 2 + 0.45, z, r: 0.04 });
      m.hueso = TABLA; m.bloque(0.2, 0.26, D - 0.1, '#6a4a33', { x: l * (W / 2 + 0.03), y: H - 0.12, r: 0.04 }).bloque(0.18, 0.2, D - 0.1, '#6a4a33', { x: l * (W / 2 + 0.02), y: 2.6, r: 0.04 });
    }
    viga(m, -W / 2 - 0.12, H, W / 2 + 0.12, H, 0.32, Z + 0.08); viga(m, -1.3, H + ALTO * 0.6, 1.3, H + ALTO * 0.6, 0.2, Z + 0.04); viga(m, 0.1, 1.28, W / 2 - 0.1, 1.28, 0.2, Z + 0.03); viga(m, 0.3, 3.62, W / 2 - 0.1, 3.62, 0.2, Z + 0.03); viga(m, 0.38, 1.3, 0.38, 3.6, 0.2, Z + 0.03);
    m.hueso = TABLA; for (let i = 0; i < 6; i++) m.bloque(0.2, 0.2, 0.42, '#54392a', { x: -2.3 + i * 0.92, y: H - 0.24, z: Z + 0.18, r: 0.04 }); // las cabezas de las vigas del piso
    // La puerta: tablones, dos bisagras de hierro y su aro. El arco, de piedra.
    marco(m, PX, 0, Z + 0.06, 1.64, 3.26, 0.3, az);
    m.hueso = PALO;
    for (let i = 0; i < 5; i++) { const x = -0.66 + i * 0.33, h = 2.42 + Math.sqrt(Math.max(0, 0.82 ** 2 - x * x)); m.bloque(0.31, h, 0.1, ['#2f6f66', '#2a645f', '#377a6e', '#296059', '#33736a'][i], { x: PX + x, y: 0.06 + h / 2, z: Z - 0.16, r: 0.02 }); }
    m.hueso = HIERRO;
    for (const y of [0.75, 2.25]) { m.bloque(1.2, 0.12, 0.05, '#3a3d44', { x: PX - 0.2, y, z: Z - 0.09, r: 0.02 }).cil(0.12, 0.12, 0.05, '#3a3d44', { x: PX + 0.42, y, z: Z - 0.09, rx: PI / 2, n: 10 }); for (let i = 0; i < 4; i++) m.esfera(0.035, '#565b66', { x: PX - 0.68 + i * 0.33, y, z: Z - 0.055, n: 6 }); }
    m.pon(new T.TorusGeometry(0.12, 0.025, 6, 14), '#565b66', { x: PX + 0.6, y: 1.5, z: Z - 0.07 });
    m.pon(new T.BoxGeometry(0.06, 0.06, 0.52), '#3a3d44', { x: PX + 1.42, y: 3.52, z: Z + 0.28 }).tubo([[PX + 1.42, 3.1, Z + 0.06], [PX + 1.42, 3.2, Z + 0.3], [PX + 1.42, 3.5, Z + 0.4]], 0.025, '#3a3d44', { n: 5, tramos: 6, tapas: false });
    m.pon(new T.ConeGeometry(0.26, 0.22, 6), '#3a3d44', { x: PX + 1.42, y: 3.5, z: Z + 0.5 }).cil(0.2, 0.14, 0.05, '#3a3d44', { x: PX + 1.42, y: 2.98, z: Z + 0.5, n: 6 });
    m.hueso = PIEDRA; m.pon(piedra(2.3, 0.24, 0.9, 0.05, true), '#c9bd9f', { x: PX, y: -0.02, z: Z + 0.5 }).pon(piedra(2.9, 0.2, 1.3, 0.05, true), '#a89c84', { x: PX, y: -0.2, z: Z + 0.7 });
    // La ventana: marco, repisa con flores y sus dos hojas abiertas.
    m.hueso = PALO; for (const l of [-1, 1]) { m.bloque(0.12, 1.2, 0.3, '#6a4a33', { x: VX + l * 0.59, y: 2.12, z: Z - 0.06, r: 0.03 }); for (let i = 0; i < 2; i++) m.bloque(0.24, 1.5, 0.07, i ? '#2f6f66' : '#377a6e', { x: VX + l * (0.8 + i * 0.25), y: 2.3, z: Z + 0.17, r: 0.02 }); }
    m.hueso = HIERRO; for (const l of [-1, 1]) for (const y of [1.85, 2.75]) m.bloque(0.46, 0.06, 0.03, '#3a3d44', { x: VX + l * 0.92, y, z: Z + 0.215, r: 0.01 });
    m.hueso = TABLA; m.bloque(1.5, 0.1, 0.5, '#6a4a33', { x: VX, y: 1.5, z: Z + 0.2, r: 0.03 }).bloque(1.36, 0.26, 0.3, '#7d5637', { x: VX, y: 1.68, z: Z + 0.34, r: 0.04 });
    // El techo: las dos aguas, su cumbrera y las tablas del hastial.
    const a = atan2(ALTO, W / 2), L = hypot(ALTO, W / 2) + 0.7, F = D + 1.15;
    for (const l of [-1, 1]) {
      m.en({ x: l * (W / 2 + 0.7 * cos(a)), y: H - 0.7 * sin(a) + 0.1, z: 0.12, ry: (l * PI) / 2 }, () => m.en({ rx: a }, () => { escamas(m, L, F, az); m.hueso = TABLA; m.caja(F - 0.02, 0.14, L, '#5a3d2a', { y: -0.05, z: -L / 2 }); }));
      m.hueso = TABLA; m.bloque(L + 0.1, 0.34, 0.12, '#6a4a33', { x: l * (W / 4 + 0.35 * cos(a)), y: H + ALTO / 2 - 0.35 * sin(a) + 0.02, z: Z + 0.72, rz: -l * a, r: 0.04 });
    }
    m.hueso = BARRO; for (let i = 0; i < 12; i++) m.cil(0.2, 0.17, F / 12 + 0.06, i % 2 ? '#a8432c' : '#bd5637', { y: H + ALTO + 0.14, z: 0.12 - F / 2 + ((i + 0.5) * F) / 12, rx: PI / 2, n: 9 });
    // La chimenea, de piedra menuda.
    for (let i = 0; i < 7; i++) { const y = H + 1.3 + i * 0.4; for (const l of [-1, 1]) { hilada(m, [1.35, -0.9 + l * 0.32], [2.25, -0.9 + l * 0.32], y, 0.4, 0.3, az); hilada(m, [1.8 + l * 0.32, -1.1], [1.8 + l * 0.32, -0.7], y, 0.4, 0.3, az); } }
    m.pon(piedra(1.2, 0.16, 1.2, 0.05, true), '#c9bd9f', { x: 1.8, y: H + 4.16, z: -0.9 }); m.hueso = BARRO; m.cil(0.2, 0.26, 0.5, '#a8432c', { x: 1.8, y: H + 4.46, z: -0.9, n: 10 });
    // La basa del asta (ladera.js: `banderas`), de dos hiladas, y a la otra punta un barril.
    m.hueso = PIEDRA; m.en({ x: ASTA[0], z: ASTA[1], ry: 0.4 }, () => { m.cil(0.66, 0.6, 0.5, '#a89c84', { y: 0, n: 8 }).cil(0.44, 0.38, 0.42, '#c9bd9f', { y: 0.42, n: 8 }).cil(0.24, 0.17, 0.2, '#b9ad92', { y: 0.7, n: 8 }); });
    // Atrás, el cobertizo de la leña y la ventana de la cocina.
    const X0 = -W / 2 + 0.25, X1 = 0.35, XM = (X0 + X1) / 2, AL = X1 - X0;
    m.hueso = PALO; for (const x of [X0, X1]) m.bloque(0.18, 2.9, 0.18, '#60422d', { x, y: 0.55, z: -Z - 1.5, r: 0.03 });
    m.hueso = TABLA; m.bloque(AL + 0.3, 0.18, 0.18, '#6a4a33', { x: XM, y: 1.98, z: -Z - 1.5, r: 0.03 }).bloque(AL + 0.2, 0.18, 0.14, '#6a4a33', { x: XM, y: 2.72, z: -Z - 0.16, r: 0.03 });
    for (const x of [X0, X1]) m.bloque(0.12, 0.12, 1.75, '#54392a', { x, y: 2.36, z: -Z - 0.82, rx: -0.45, r: 0.02 });
    for (let i = 0; i < 9; i++) m.bloque(AL / 8 - 0.02, 0.06, 2.1, ['#7d5637', '#8c6240', '#6f4c31'][(i * 2) % 3], { x: X0 - 0.12 + (i * (AL + 0.24)) / 8, y: 2.42 + (i % 2) * 0.025, z: -Z - 0.92, rx: -0.45, r: 0.01 });
    for (let f = 0; f < 5; f++) for (let i = 0; i < 8 - (f > 3 ? 2 : 0); i++) m.cil(0.145, 0.145, 0.85 + az() * 0.12, ['#a8794c', '#8c6240', '#b98a5a'][(i + f) % 3], { x: X0 + 0.28 + (i + (f % 2) / 2) * 0.285, y: 0 + f * 0.25, z: -Z - 0.8, rx: PI / 2, n: 7 });
    marco(m, 1.55, 1.7, -Z - 0.1, 0.9, 1.2, 0.2, az, 5);
    m.hueso = HIERRO; m.caja(0.86, 1.16, 0.05, '#22303a', { x: 1.55, y: 2.28, z: -Z - 0.03 }); m.hueso = PALO; m.caja(0.06, 1.1, 0.07, '#6a4a33', { x: 1.55, y: 2.26, z: -Z - 0.07 }).caja(0.86, 0.06, 0.07, '#6a4a33', { x: 1.55, y: 2.24, z: -Z - 0.07 });
    m.hueso = TABLA; m.bloque(1.3, 0.12, 0.4, '#6a4a33', { x: 1.55, y: 1.66, z: -Z - 0.2, r: 0.03 });
    m.hueso = PALO; m.torno([[0, 0], [0.34, 0], [0.42, 0.3], [0.44, 0.52], [0.42, 0.74], [0.34, 1.04], [0.3, 1.04], [0.3, 0.98], [0, 0.98]], '#8c6240', { x: -W / 2 - 0.1, y: -0.2, z: Z + 0.75, n: 14 });
    m.hueso = HIERRO; for (const y of [0.02, 0.62]) m.cil(0.42, 0.42, 0.07, '#4a4d55', { x: -W / 2 - 0.1, y, z: Z + 0.75, n: 14, abierto: true });
    m.hueso = 0;
  });
  // Las flores de la repisa.
  const p = new T.Vector3(), c = new Cintas(), en = (x, y, z) => p.set(x, y, z).applyMatrix4(new T.Matrix4().makeRotationY(CASA.ry).setPosition(CASA.x, CASA.y, CASA.z));
  for (const x of [-0.42, 0, 0.42]) { const q = en(VX + x, 1.72, Z + 0.36); arbusto(m, q.x, q.y, q.z, 0.42, az, ['#3a7a3a', '#8cc152']); for (let i = 0; i < 9; i++) { const g = az() * 6.3, r = az() * 0.24, o = [q.x + cos(g) * r, q.y + 0.26 + az() * 0.1, q.z + sin(g) * r + 0.06]; for (let k = 0; k < 5; k++) { const b = (k / 5) * 2 * PI + g; c.hojita(o, [cos(b) * 0.9, 0.3, sin(b) * 0.9], 0.1, 0.045, ['#e84d6f', '#ffd35a', '#fff1e6'][(i + Math.round(x * 3) + 3) % 3], 1); } } }
  m.hueso = -10 - (CASA.y + 2.4); c.en(m); m.hueso = 0;
}
