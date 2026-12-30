// El peluche: un cachorrito de felpa celeste, con el mismo esqueleto que los osos, así que camina, saluda y se sienta como ellos. No lleva pelo sino costuras: el
// hocico grande con su pinza, las orejas largas caídas (de un azul más fuerte por delante), dos botones por ojos, el lazo plateado y el bordado del pecho.
import * as T from 'three';
import { gorro, TRAJE } from './chef.js';
import { puntada } from './chef-comun.js';
import { mezcla, paso, tabla, tope } from './util.js';

const FELPA = '#9bd0ea', CLARA = '#b0dbf0', AZUL = '#4a9dc8', HILO = '#64a5c3', PLATA = '#dfe8ee', PLATA_O = '#a9bac6', BOTON = '#120f12';
const AMARILLO = '#f6cf3a', ROSA = '#f59db0', FUCSIA = '#e2437c', CIELO = '#7fbfd8';
const OJOS = 7, SUELTO = 8, OREJA_I = 15, OREJA_D = 16, OJO_Y = 73.2, OJO_Z = 20;
const { abs, cos, exp, max, PI, sin, sqrt } = Math;

// El cuerpo, de pera: angosto arriba y con la panza abajo.
const PERFIL = [[0, 9], [9, 8.4], [17.5, 10.4], [23.4, 15.4], [25.4, 22], [24.6, 29], [21.6, 36], [17.6, 42.6], [14, 47.4], [12.4, 51], [0, 55]], HONDO = 0.86;
const ancho = tabla([[8.4, 9], [10.4, 17.5], [15.4, 23.4], [22, 25.4], [29, 24.6], [36, 21.6], [42.6, 17.6], [47.4, 14], [51, 12.4]]);
const panza = (x, y) => HONDO * sqrt(max(0, ancho(y) ** 2 - x * x));
// La cabeza, un poco más baja y larga que la de un oso, y el hocico que le sale.
const C = { y: 71, rx: 26.5, ry: 24, rz: 27 }, H = { y: 64.4, z: 18, rx: 19.4, ry: 16.4, rz: 21 };
const craneo = (x, y) => C.rz * sqrt(max(0, 1 - (x / C.rx) ** 2 - ((y - C.y) / C.ry) ** 2));
/** La pinza del hocico: donde se juntan las dos telas, arriba y al frente, se levanta un piquito. */
const pinza = (nx, ny, nz) => exp(-((nx / 0.26) ** 2) - (((ny - 0.62) / 0.3) ** 2)) * paso(0.1, 0.7, nz);
/** De frente es como un tulipán: ancho abajo y cada vez más angosto hacia la pinza. */
const tulipan = (ny) => mezcla(1.05, 0.74, paso(-0.35, 1, ny));
const hocico = (x, y) => {
  const ny = (y - H.y) / H.ry, nx = x / (H.rx * tulipan(ny)), nz = sqrt(max(0, 1 - nx * nx - ny * ny));
  return H.z + H.rz * nz + 3.4 * pinza(nx, ny, nz);
};
/** Las letras del bordado, en una cuadrícula de 2 × 3 (la colita de la p y la y bajan una más). */
const LETRAS = {
  P: [[[0, 0], [0, 3], [1.5, 3], [1.9, 2.3], [1.5, 1.5], [0, 1.5]]], u: [[[0, 2], [0.1, 0.5], [0.8, 0], [1.5, 0.5], [1.6, 2]], [[1.6, 0.6], [1.7, 0]]], p: [[[0, 2], [0, -1.2]], [[0, 1.8], [1.1, 2], [1.6, 1], [1.1, 0], [0, 0.2]]],
  y: [[[0, 2], [0.8, 0.3]], [[1.6, 2], [0.8, 0.3], [0.1, -1.2]]], l: [[[0.4, 3], [0.4, 0]]], o: [[[0.8, 2], [0.1, 1.5], [0.1, 0.5], [0.8, 0], [1.5, 0.5], [1.5, 1.5], [0.8, 2]]], v: [[[0, 2], [0.8, 0], [1.6, 2]]], e: [[[0.1, 1], [1.5, 1.1], [1.1, 2], [0.4, 1.8], [0.1, 1], [0.5, 0.1], [1.5, 0.3]]],
};
const LETRA = '#2f86ad'; // el celeste del bordado, más hondo: sobre la felpa celeste se perdía
const FRASE = [['P', LETRA], ['u', FUCSIA], ['p', AMARILLO], ['p', LETRA], ['y', FUCSIA], [' '], ['l', AMARILLO], ['o', LETRA], ['v', FUCSIA], ['e', AMARILLO]];

/** Menea la cola: a ratos, y con ganas cuando camina, brinca o se lo piden (`cola`, de 0 a 1). */
const meneaCola = (anima, _quien, b) => Object.assign((t, h = {}) => {
  anima(t, h);
  const ganas = max(0.25 + 0.55 * paso(0.35, 0.75, 0.5 + 0.5 * sin(t * 0.47)), h.anda ?? 0, h.brinca ? 1 : 0, h.cola ?? 0), m = sin(t * 11) * 0.62 * ganas;
  b[SUELTO].rotation.set(-0.12 * ganas, m * 0.5, m);
  // (776) Se abren por su costura, sobre el balanceo normal de la cabeza.
  if (h.escucha) {
    b[OREJA_I].rotation.z -= 0.57 * h.escucha[0];
    b[OREJA_D].rotation.z += 0.57 * h.escucha[1];
  }
}, anima);

export function vistenPeluche({ base, ovalo, trazo, PATA_I, PATA_D, PIE_I, PIE_D, CUERPO, CABEZA }) {
  /** Una manopla: sin dedos, con sus dos costuras. */
  const manopla = (m, l, gr) => {
    m.esfera(1, FELPA, { y: 5 * gr, sx: 7.4 * gr, sy: 9 * gr, sz: 5.8 * gr, n: 18 });
    m.esfera(1, FELPA, { x: -l * 6 * gr, y: 3.4 * gr, z: 1.6 * gr, sx: 3.6 * gr, sy: 4.8 * gr, sz: 3.6 * gr, rz: l * 0.5, n: 12 });
    m.sin(() => { for (const lado of [-1, 1]) for (const x of [-2.5, 2.5]) m.tubo([0.34, 0.62, 0.88, 1.12].map((a) => [x * gr * (1.1 - 0.25 * a), (5 + 9.05 * sin(a) * 0.98) * gr, lado * 5.85 * gr * cos(a)]), 0.42 * gr, HILO, { n: 5, tramos: 6 }); });
  };
  const patas = (sentado) => (m) => {
    for (const l of [-1, 1]) {
      m.hueso = l < 0 ? PATA_I : PATA_D;
      if (sentado) m.tubo([[11 * l, 12, 4], [17 * l, 9.4, 12], [21 * l, 8.4, 19]], (t) => 9.6 - 0.8 * t, FELPA, { n: 14, tramos: 8 });
      else m.cil(9.4, 9, 15, FELPA, { x: 11 * l, y: 13.4, n: 18 });
      m.hueso = l < 0 ? PIE_I : PIE_D;
      const pie = () => {
        m.sin(() => m.torno([[8.6, -0.5], [9.5, 0], [8.6, 0.5]], HILO, { y: 8.6, n: 22 }));
        // De pie, la felpa se aplana contra el piso hasta la primera costura.
        // Al sentarse conserva la planta redonda y su giro hacia delante.
        const g = new T.SphereGeometry(1, 28, 18);
        if (!sentado) {
          const p = g.attributes.position;
          for (let i = 0; i < p.count; i++) p.setY(i, max(p.getY(i), -4.9 / 6.2));
          g.computeVertexNormals();
        }
        m.pon(g, FELPA, { y: 4.9, z: 3.2, sx: 9.7, sy: 6.2, sz: 11.8 });
        m.sin(() => { for (const x of [-3.2, 3.2]) m.tubo([0.12, 0.42, 0.75, 1.05].map((a) => { const r = sqrt(1 - (x / 9.7) ** 2); return [x, 4.9 + 6.25 * r * sin(a), 3.2 + 11.9 * r * cos(a)]; }), 0.45, HILO, { n: 5, tramos: 8 }); });
      };
      if (sentado) m.en({ x: 22 * l, y: 7.2, z: 25, rx: -PI / 2 + 0.2, rz: 0.26 * l, s: 0.86 }, pie); else m.en({ x: 11 * l, ry: 0.14 * l }, pie);
    }
  };
  /** Una oreja: una gota larga que cae por el lado, con vuelo hacia fuera. */
  const oreja = (m, l) => {
    m.hueso = l < 0 ? OREJA_I : OREJA_D;
    const g = new T.SphereGeometry(1, 20, 20), p = g.attributes.position, N = [];
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], u = (1 - y) / 2, gordo = mezcla(0.62, 1.12, paso(0.05, 0.75, u));
      N.push(z);
      p.setXYZ(i, x * 10.4 * gordo + 7.5 * sin(u * 1.9), -36 * u + 1, z * 2.6 - 4 * u * u + 3.2 * x * x * (z > 0 ? -1 : -1) * 0.5);
    }
    g.computeVertexNormals();
    m.en({ x: 21.5 * l, y: 86, z: -1, sx: l, ry: 0.34 * l, rz: -0.06 * l }, () => m.pon(g, (_x, _y, _z, i) => (N[i] > 0.16 ? AZUL : FELPA)));
  };
  const cabeza = (m) => {
    m.hueso = CABEZA;
    m.pon(new T.SphereGeometry(1, 32, 22), FELPA, { y: C.y, sx: C.rx, sy: C.ry, sz: C.rz });
    const g = new T.SphereGeometry(1, 40, 28), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], k = pinza(x, y, z); p.setXYZ(i, x * H.rx * tulipan(y), H.y + y * H.ry + 1.8 * k, H.z + z * H.rz + 3.4 * k); }
    g.computeVertexNormals();
    m.pon(g, CLARA);
    m.sin(() => {
      // La costura del medio, de la pinza a la barbilla, y las dos puntadas de la sonrisa.
      trazo(m, [[0, 78.2], [0, 75], [0, 71], [0, 66], [0, 61], [0, 56.4]], 0.42, hocico, -0.05, HILO);
      for (const l of [-1, 1]) trazo(m, [[0, 58.6], [3 * l, 56.7], [6.4 * l, 57.2], [9 * l, 60.2]], 0.5, hocico, 0, '#3d7d9c');
    });
    for (const l of [-1, 1]) {
      oreja(m, l);
      const x = 12 * l, y = 79.4, z = craneo(x, y);
      m.hueso = OJOS;
      m.sin(() => {
        m.tubo([[-4, 0.5], [-2.2, -1.3], [0, -1.9], [2.2, -1.3], [4, 0.5]].map(([a, b]) => [x + a, 2 * OJO_Y - y - b, 2 * OJO_Z - craneo(x + a, y + b) - 0.45]), 0.85, BOTON, { n: 6, tramos: 10 });
        m.en({ x, y, z: z - 0.2, ry: 0.44 * l, rx: -0.3 }, () => {
          m.pon(new T.SphereGeometry(1, 18, 14), BOTON, { sx: 3.9, sy: 4.3, sz: 2.6 });
          m.pon(new T.SphereGeometry(1, 10, 8), '#ffffff', { x: -1.2, y: 1.6, z: 2, sx: 1.35, sy: 1.5, sz: 0.7 }).pon(new T.SphereGeometry(1, 8, 6), '#cfe6f2', { x: 1.3, y: -1.8, z: 1.9, sx: 0.7, sy: 0.7, sz: 0.5 });
        });
      });
    }
    m.orejas = [[-21, 85, -1], [21, 85, -1]];
  };
  /** Los dos perritos y las letras, bordados. */
  const bordado = (m) => m.sin(() => {
    const X = 0.5, Y = 33.2, s = panza, h = 0.35, hebra = (l, r, c, dz = h) => trazo(m, l.map(([x, y]) => [X + x, Y + y]), r, s, dz, c), o = (x, y, a, b, c, dz = h) => ovalo(m, X + x, Y + y, a, b, s, dz, c);
    // El amarillo, con sus orejas celestes y su mancha.
    o(-0.8, 5.2, 1.9, 2.5, CIELO); o(5, 5.2, 1.9, 2.5, CIELO);
    hebra([[9.8, 3], [10.8, 5.4]], 0.6, AMARILLO);
    o(6.6, 0.6, 4.3, 3.1, AMARILLO, h + 0.1);
    for (const x of [3.6, 5.6, 8, 9.8]) hebra([[x, -0.6], [x, -3.8]], 0.95, AMARILLO);
    o(2, 3.4, 3.5, 3.4, AMARILLO, h + 0.4);
    o(7.4, 1.4, 1.5, 1.2, '#fff0a8', h + 0.3);
    for (const x of [0.6, 3]) o(x, 3.6, 0.42, 0.5, '#5a4a20', h + 0.7);
    // La rosada, chiquita, que lo mira.
    o(-9.2, -1.4, 2.8, 2, ROSA, h + 0.1);
    for (const x of [-11, -9.6, -8.2, -7]) hebra([[x, -2.2], [x, -4]], 0.62, ROSA);
    hebra([[-11.8, -0.6], [-12.6, 0.8]], 0.5, ROSA);
    o(-6.6, 0.6, 2.1, 2, ROSA, h + 0.4);
    o(-7.4, 2.6, 0.9, 1.5, CIELO, h + 0.5);
    o(-9.4, -1, 1, 0.9, CIELO, h + 0.3);
    o(-5.9, 0.8, 0.32, 0.4, '#7c3a4a', h + 0.7);
    // Las letras, cada una de un color y un poco en arco.
    const paso1 = 2.75, x0 = -((FRASE.length - 1) * paso1) / 2 - 1.6;
    FRASE.forEach(([q, c], i) => { for (const l of LETRAS[q] ?? []) hebra(l.map(([x, y]) => { const u = x0 + i * paso1 + x * 1.08; return [u, -9.4 + y * 1.18 + 0.012 * u * u]; }), 0.4, c, h + 0.05); });
  });
  const lazo = (m) => {
    m.torno([[13, 48.4], [15.2, 49.2], [15.4, 50.4], [13, 51.2]], PLATA, { sz: 0.92, n: 28 });
    m.en({ y: 48.6, z: 15.4, rx: -0.2, s: 0.92 }, () => {
      for (const l of [-1, 1]) {
        m.tubo([[0, 0, 0], [3.6 * l, 2.4, 1.2], [7.6 * l, 2, 0.4], [7 * l, -1.2, 0.2], [3 * l, -0.8, 1.4], [0, 0, 0.6]], 0.95, PLATA, { n: 7, tramos: 20 });
        m.tubo([[0, 0, 0.6], [2 * l, -1.7, 1.6], [3.7 * l, -3.2, 1.5], [5.4 * l, -4, 1.3]], 0.85, l < 0 ? PLATA : PLATA_O, { n: 7, tramos: 12 });
      }
      m.esfera(1.9, PLATA, { z: 1, sz: 0.8, n: 12 });
    });
  };
  const arma = (sentado) => (m) => {
    base(m, { sentado, patas: patas(sentado), careta: true, orejas: 'no', ojos: 'no', cejas: false, cola: false, sinMechones: true, brazos: [-1, 1].map((l) => ({ guante: FELPA, grueso: 1.08, hierro: manopla, ...(sentado && { codo: [28 * l, 32, 2], mano: [28.5 * l, 24, 9], dedos: [-0.05 * l, -0.35, 0.9], palma: [0, -1, -0.3] }) })) }, () => {
      m.partes.length -= 2; // el torso y el cuello de un oso: el suyo es de pera
      m.hueso = CUERPO;
      m.torno(PERFIL, FELPA, { sz: HONDO, n: 34 });
      m.hueso = SUELTO; // la colita: la menea `meneaCola`
      m.tubo([[0, 15, -17], [0, 19, -24], [0, 26, -27]], (t) => 3.7 - 1 * t, FELPA, { n: 12, tramos: 10 });
      m.hueso = CUERPO;
      m.sin(() => trazo(m, [[0, 10.4], [0, 13], [0, 16], [0, 19.5]], 0.42, panza, 0.05, HILO));
      bordado(m);
      lazo(m);
    });
    // La felpa cede antes que la punta y el talón de la bota del oso.
    if (!sentado) m.pisada = { punta: 10.4, talon: -4.5 };
    m.partes.pop(); // y la cabeza
    m.en({ y: sentado ? -9 : 0 }, () => cabeza(m));
    m.hueso = CUERPO;
    m.mueve = meneaCola;
  };
  return { peluche: arma(false), pelucheSentado: arma(true) };
}


const BLANCO = '#fffdf8', CREMA = '#ece6da';
/** La copa de un gorro: el perfil, sus tablas y hacia dónde se cae. */
export const copa = (m, perfil, { N = 14, hondo = 0.075, color, cae = () => [0, 0, 0], cortes = 84 }) => {
  let g = new T.LatheGeometry(perfil.map(([x, y]) => new T.Vector2(x, y)), cortes);
  const p = g.attributes.position, [, y0] = perfil[0], y1 = perfil.at(-1)[1];
  for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], r = Math.hypot(x, z), a = Math.atan2(x, z), k = 1 + hondo * (abs(sin((a * N) / 2)) - 0.6) * paso(y0, y0 + 5, y) * paso(4, 15, r), [dx, dy, dz] = cae((y - y0) / (y1 - y0), x, z); p.setXYZ(i, x * k + dx, y + 0.8 * sin(a * 2 + 0.6) * paso(y0 + 12, y1, y) + dy, z * k * 0.96 + dz); }
  g.computeVertexNormals();
  if (color) { const n = perfil.length; g = g.toNonIndexed(); const por = 6 * (n - 1); m.pon(g, (_x, _y, _z, i) => color(Math.floor(i / por) / cortes, Math.floor((i % por) / 6) / (n - 1))); return; }
  m.pon(g, (x, y, z) => (abs(sin((Math.atan2(x, z) * N) / 2)) < 0.16 && y < y1 - 3 ? CREMA : BLANCO));
};
/** Su uniforme, el de este mapa (chef.js): el gorro y el mandil. El mandil es de cintura: el bordado se queda a la vista. */
export function prendasPeluche({ sabana, CUERPO, CABEZA }) {
  const mandil = (m, baja) => {
    m.hueso = CUERPO;
    m.en({ y: baja }, () => {
      const A = 1.34, alto = 22.2, en = (a, y, k = 0) => { const r = (y > 20 ? ancho(y) : mezcla(25.4, 27, (20 - y) / 13)) + 1.1 + k; return [sin(a) * r, y, cos(a) * r * (HONDO + 0.02)]; };
      const orilla = (u) => 6.6 + 5.5 * abs(u * 2 - 1) ** 3 + (TRAJE.ondas ? 1.1 * abs(sin(u * 7 * PI)) - 0.6 : 0), NU = TRAJE.puntadas ? 40 : 34, NV = 8;
      const g = sabana(NU, NV, (u, v) => en(mezcla(A, -A, u), mezcla(orilla(1 - u), alto, v)));
      if (TRAJE.puntadas) {
        // Cada retazo de su tela: las caras no comparten puntos, para que el color cambie de golpe.
        const q = g.toNonIndexed(), n = q.attributes.position.count, C = [];
        for (let i = 0; i < n; i += 3) { const k = Math.floor(i / 6), u = (Math.floor(k / NV) + 0.5) / NU, v = ((k % NV) + 0.5) / NV; for (let j = 0; j < 3; j++) C.push(TRAJE.tela(u, v)); }
        m.pon(q, (_x, _y, _z, i) => C[i]);
      } else m.pon(g, TRAJE.tela());
      m.pon(sabana(20, 5, (u, v) => en(mezcla(-A, A, u), mezcla(orilla(u), alto, v), -0.7)), TRAJE.reves);
      m.sin(() => {
        m.tubo(Array.from({ length: 29 }, (_, i) => { const u = i / 28; return en(mezcla(-A, A, u), orilla(u) + 1.5, 0.25); }), 0.6, TRAJE.filo, { n: 5, tramos: 56 });
        if (TRAJE.puntadas) {
          for (const u of [0.2, 0.4, 0.6, 0.8]) for (let k = 0; k < 6; k++) { const a = mezcla(-A, A, u), y = 9 + k * 2.2; puntada(m, en(a - 0.035, y, 0.3), en(a, y + 0.1, 0.5), en(a + 0.035, y, 0.3), 0.32, '#fbf1d8'); }
          for (let k = 0; k < 14; k++) { const a = mezcla(-A * 0.92, A * 0.92, k / 13), y = 14.6; puntada(m, en(a, y - 0.8, 0.3), en(a, y, 0.5), en(a, y + 0.8, 0.3), 0.32, '#fbf1d8'); }
        }
      });
      m.tubo(Array.from({ length: 33 }, (_, i) => en((i / 32) * 2 * PI - PI, alto, 0.1)), 1.25, TRAJE.cinta, { n: 7, tramos: 64 });
      for (const l of [-1, 1]) m.esfera(1, TRAJE.cinta, { x: 13.5 + 4.4 * l, y: alto + 0.8, z: -20.6 - 1.4 * l * -1, sx: 4.6, sy: 3, sz: 1.7, rz: 0.3 * l, ry: -0.5, n: 12 }).tubo([[13.5 + 1 * l, alto, -20.8], [13.5 + 2.4 * l, 16, -21.4], [13.5 + 4 * l, 10.4, -20.6 + l]], 1, TRAJE.cinta, { n: 6, tramos: 8 });
      m.esfera(2, TRAJE.reves, { x: 13.5, y: alto + 0.6, z: -21.6, sz: 0.8, n: 10 });
      // El limpión, doblado en la cintura.
      const q = (u, y) => en(0.98 + 0.34 * u, y, 1.2);
      m.pon(sabana(6, 6, (u, v) => q(1 - u, mezcla(9.4, alto + 1.4, v))), TRAJE.limpion[0]).pon(sabana(6, 6, (u, v) => q(u, mezcla(9.4, alto + 1.4, v)).map((c, i) => (i === 1 ? c : c * 0.975))), TRAJE.limpion[1]);
      m.sin(() => { for (const y of [11.6, 13.4]) m.tubo([0, 0.33, 0.66, 1].map((u) => q(u, y).map((c, i) => (i === 1 ? c : c * 1.008))), 0.42, TRAJE.limpion[2], { n: 5, tramos: 6 }); });
    });
  };
  const puesto = (m, baja, f) => { m.hueso = CABEZA; m.en({ y: 88.5 + baja, z: -1.5, rx: -0.09, rz: 0.05 }, f); };
  return { 'chef-gorro': (m, baja) => puesto(m, baja, () => gorro(m, copa)), 'chef-mandil': mandil };
}
