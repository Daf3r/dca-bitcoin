// (653) El pueblo del reino. Sus casas están en ../pizarra.js, que también usa el mundo remendado (660); aquí queda lo que solo lleva este pueblo: la torre de los bomberos, el quiosco, la
// baranda del apeadero y lo de la plaza y la escuela. Toma el lugar de ../aldea.js; los colores de lo demás están en tintes.js.
import * as T from 'three';
import { piedra } from './canteria.js';
import { ANILES, cerco, chapitel, EMPINA, encala, hastial, muros, ORO, pendon, SILLAR, sillar, torreon, VIGA, vigas } from './pizarra.js';
import { PISO, puerta } from './pueblo.js';
import { altura } from './terreno.js';
import { mezcla, obra, semilla } from './util.js';

export * from './pizarra.js';
export const REFUGIO = null; // la cabaña de las postales es la de troncos, como en el valle
const { PI, floor, abs, atan2 } = Math;
const MAD = '#8a5230', CREMA = '#f3e6c8', VINO = '#8a2f45', FLORES = ['#8f7ad0', '#ffffff', '#e2ad45'];

/** Una fila de banderines entre dos puntos. */
function banderola(m, a, b, cae, n) {
  for (let i = 1; i < n; i++) {
    const t = i / n, q = [0, 1, 2].map((k) => mezcla(a[k], b[k], t));
    m.pon(new T.CircleGeometry(0.2, 3).rotateZ(-PI / 2), [ANILES[0], CREMA, VINO, ORO][i % 4], { x: q[0], y: q[1] - cae * 4 * t * (1 - t) - 0.14, z: q[2] + 0.02, sy: 1.5, ry: -atan2(b[2] - a[2], b[0] - a[0]) });
  }
}

// ── La piedra ──
/** Un mojón con su punta añil y su luz: marcan dónde empieza el camino del reino. */
function mojon(m, v, hal, x, z, alto = 2.5) {
  const y = altura(x, z) - 0.1;
  m.en({ x, y, z }, () => {
    m.bloque(0.95, 0.4, 0.95, SILLAR[1], { y: 0.2, r: 0.06 }).bloque(0.72, alto, 0.72, SILLAR[0], { y: alto / 2 + 0.3, r: 0.06 }).bloque(0.95, 0.2, 0.95, SILLAR[2], { y: alto + 0.36, r: 0.05 });
    m.pon(new T.ConeGeometry(0.62, 0.95, 4, 1).rotateY(PI / 4), ANILES[1], { y: alto + 0.94 }).esfera(0.1, ORO, { y: alto + 1.46, n: 8 });
  });
  v.caja(0.34, 0.5, 0.06, '#fff0c4', { x, y: y + alto - 0.2, z: z + 0.36 });
  hal.push([x, y + alto - 0.2, z + 0.5, 2]);
}
// ── Las casas que llegan con cada etapa (barrio.js) ──
/** El cuerpo de una casa nueva, con la misma obra que las de siempre. `hueco`: dónde está su puerta y cuánto se abre a cada lado. */
export function cuerpo(m, { w, h, d, alto, color, semi = 1, hueco }) {
  const [cal, lado] = encala(color);
  muros(m, { w, h, d, az: semilla(semi * 31 + 7), cal, lado, libre: (x) => abs(x - hueco[0]) < hueco[1] + 0.12 });
  vigas(m, w, h, d / 2, hueco);
  for (const s of [-1, 1]) hastial(m, s, { w, h, d, H: alto * EMPINA, lado });
}
/** En el hastial van las vigas a la vista: aquí no hay ojo de buey. */
export function ojo(_m, _v, _s, _c) {}
/** La puerta de una casa nueva, con su cerco de piedra: de dovelas si es de arco; si no, dos jambas y un dintel. */
export function portal(m, x, z, w, h, color, o) {
  puerta(m, x, z, w, h, color, { ...o, marco: '#8f7452' });
  if (o?.enArco) { cerco(m, x, z, w, h + 0.03); return; }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) sillar(m, 0.36 - (i % 2) * 0.1, h / 4 - 0.03, 0.2, SILLAR[(i + (s > 0 ? 1 : 0)) % 4], { x: x + s * (w / 2 + 0.3), y: ((i + 0.5) * h) / 4, z: z + 0.06, r: 0.03 });
  m.bloque(w + 0.96, 0.32, 0.24, SILLAR[2], { x, y: h + 0.26, z: z + 0.07, r: 0.04 });
}
/** La torre del cuartel, de piedra, hasta la altura `y`, y su punta de pizarra sobre la campana. */
export function torreDeVigia(m, y) {
  const az = semilla(119);
  m.caja(2.1, y + 1.5, 2.1, SILLAR[1], { y: (y - 1.5) / 2 });
  for (const ry of [0, PI / 2, PI, -PI / 2]) m.en({ ry }, () => { for (let i = 0; i < 9; i++) { const f = i * 0.85 + 0.35, x = (az() - 0.5) * 1.2; if (abs(f - 3.9) > 0.85 && abs(f - 6.9) > 0.85) sillar(m, 0.62, 0.36, 0.1, SILLAR[floor(az() * 4)], { x, y: f, z: 1.06, r: 0.04 }); } });
  m.bloque(2.4, 0.3, 2.4, SILLAR[2], { y: 8.1, r: 0.06 }).bloque(2.3, 0.26, 2.3, SILLAR[2], { y: 5.7, r: 0.06 });
}
export const puntaDeVigia = (m) => { m.en({ ry: PI / 4 }, () => chapitel(m, 1.75, 2.1, 4, 4, { y: 9.74 })); m.pon(new T.ConeGeometry(0.1, 0.5, 6), ORO, { y: 12 }); };
/** El carro de agua, asomado al portón del cuartel: un tonel con aros sobre dos ruedas de radios, su bomba de mano y dos faroles. */
export function cocheDeBomberos(m, v) {
  const R = VINO, HIERRO = '#33424e';
  m.bloque(1.7, 0.16, 2.3, VIGA, { y: 0.72, r: 0.04 });
  m.en({ y: 1.42, z: -0.1, rx: PI / 2 }, () => {
    m.torno([[0, -0.95], [0.5, -0.95], [0.62, -0.5], [0.66, 0], [0.62, 0.5], [0.5, 0.95], [0, 0.95]], R, { n: 22 });
    for (const y of [-0.72, -0.26, 0.26, 0.72]) { const r = 0.665 - 0.2 * abs(y) ** 2.2; m.torno([[r, y - 0.06], [r + 0.03, y], [r, y + 0.06]], ORO, { n: 22 }); }
  });
  m.cil(0.2, 0.2, 0.05, ORO, { y: 1.42, z: 0.87, rx: PI / 2, n: 14 }).cil(0.06, 0.06, 0.26, ORO, { y: 1.2, z: 0.96, rx: PI / 2, n: 8 });
  for (const s of [-1, 1]) {
    m.en({ x: s * 1, y: 0.56, z: 0.35, ry: PI / 2 }, () => {
      m.pon(new T.TorusGeometry(0.5, 0.07, 7, 24), HIERRO).cil(0.12, 0.12, 0.2, ORO, { rx: PI / 2, n: 10 });
      for (let i = 0; i < 4; i++) m.caja(0.07, 0.98, 0.07, MAD, { rz: (i * PI) / 4 });
    });
    m.cil(0.035, 0.035, 0.6, HIERRO, { x: s * 0.72, y: 1.05, z: 1.08, n: 6 }).torno([[0, 0.26], [0.16, 0.12], [0, 0.12]], HIERRO, { x: s * 0.72, y: 1.5, z: 1.08, n: 8 });
    v.cil(0.12, 0.09, 0.24, '#fff0b8', { x: s * 0.72, y: 1.48, z: 1.08, n: 8 });
  }
  // La bomba, encima: el cuerpo de bronce y el balancín.
  m.cil(0.15, 0.18, 0.44, ORO, { y: 2.24, z: -0.1, n: 12 }).bloque(1.7, 0.09, 0.09, VIGA, { y: 2.46, z: -0.1, rz: 0.12, r: 0.03 });
  for (const s of [-1, 1]) m.cil(0.05, 0.05, 0.5, ORO, { x: s * 0.82, y: 2.46 + s * 0.1, z: -0.1, rx: PI / 2, n: 8 });
}

// ── Lo demás del pueblo ──
/** El remate del campanario, sobre una torre de medio ancho `R`: la aguja de pizarra y sus cuatro pináculos. Devuelve cuánto más arriba que la cúpula quedan la esfera y la cruz. */
export function remate(m, R, _F) {
  chapitel(m, R * 1.24, 4.9, 7, 8, { y: 10.05, p: 1.08, ry: PI / 8 });
  for (const a of [-1, 1]) for (const b of [-1, 1]) m.bloque(0.42, 0.8, 0.42, SILLAR[2], { x: a * R, y: 10.35, z: b * R, r: 0.05 }).pon(new T.ConeGeometry(0.34, 1, 4, 1).rotateY(PI / 4), ORO, { x: a * R, y: 11.2, z: b * R });
  return 2.88;
}
/** El techo del kiosco, en punta: su perfil, para un kiosco de radio `R`, y cuánto más alta que la de siempre queda su punta. */
export const KIOSCO = { perfil: (R) => [[R + 0.75, 0], [R * 0.86, 0.72], [R * 0.5, 1.7], [R * 0.2, 2.9], [0.12, 3.7]], punta: 1.1, borde: '#e7b553', sello: estrella };
export const LOZA = { lados: 6, esmalte: '#293f8b', canto: '#bd8734', tabla: '#81533f', hierro: '#283363' };
/** La estrella del heraldo con un cabujón de esmalte sobre la cubierta de añil. */
function estrella(m) {
  const s = new T.Shape();
  for (let i = 0; i < 8; i++) {
    const a = Math.PI * i / 4, r = i % 2 ? 0.135 : 0.31;
    s[i ? 'lineTo' : 'moveTo'](r * Math.sin(a), r * Math.cos(a) * 1.45);
  }
  m.placa(s, 0.09, '#ffce60', { z: -0.05 }).cil(0.108, 0.07, 0.06, '#23bfb6', { z: 0.064, rx: Math.PI / 2, n: 6 });
}
/** El pretil almenado del puente del tren, a la distancia `z` de la vía y sobre un tramo de `L`: `y`, la altura de la vía. */
export function baranda(m, L, z, y, P, PC) {
  m.caja(L, 0.36, 0.2, PC, { y: y + 0.02, z });
  for (let k = 0; k < 6; k++) m.caja(0.5, 0.92, 0.26, P, { x: -L / 2 + (k + 0.5) * (L / 6), y: y + 0.03, z });
}
/** Las dos torres redondas de las orillas del pueblo, los banderines, los pendones de los faroles y los mojones donde empieza el camino. */
export function adornaPlaza(m, v, hal) {
  const y = PISO + 3.9;
  banderola(m, [-36.9, y, 95.7], [-29.1, y, 95.6], 0.75, 14);
  banderola(m, [-29.1, y, 95.6], [-22.4, y, 97.3], 0.65, 12);
  for (const [x, z] of [[-47.6, 95.6], [-36.9, 95.7], [-29.1, 95.6], [-22.4, 97.3], [-58.4, 107.5], [-19.2, 105.4]]) pendon(m, x + 0.62, PISO + 3.5, z + 0.05, 0.56, 1.35);
  for (const [x, z] of [[-11.5, 93.9], [-7.6, 97.4]]) mojon(m, v, hal, x, z);
  torreon(m, v, -13.2, 78.5, 1.9, 7.6, 0.1);
  torreon(m, v, -86.5, 69, 2, 8.4, 0.35);
}
/** Las dos torrecitas de los lados de la escuela, que mide `W` por `D`. */
export function adornaEscuela(m, W, D) {
  for (const s of [-1, 1]) {
    const x = s * (W / 2 + 0.1), z = D / 2 - 0.1;
    for (let f = 0; f < 5; f++) m.pon(new T.CylinderGeometry(0.66, 0.7, 1.1, 10, 1, true), SILLAR[f % 3], { x, y: -0.6 + f * 1.1, z });
    m.cil(0.86, 0.72, 0.3, SILLAR[2], { x, y: 4.5, z, n: 10 });
    m.en({ x, z }, () => chapitel(m, 0.88, 2.32, 4, 8, { y: 4.62 }));
    m.pon(new T.ConeGeometry(0.09, 0.5, 6), ORO, { x, y: 7.1, z });
  }
}
