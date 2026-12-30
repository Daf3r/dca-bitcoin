// (831) Con qué se cosen los diez vecinos que solo viven en la tortuga: sus colores, sus telas y las piezas que comparten. En medidas de oso (100 de alto, los pies en 0).
import * as T from 'three';
import { mezcla, paso, tope } from './util.js';

const { PI, abs, cos, max, min, sin } = Math;
/** Los huesos que hacen falta por su número (osos.js). */
export const FIJO = 0, SUELTO = 8;
/** Los colores de la ropa. Cada vecino tiene el suyo y ninguno es blanco, crema ni arena: se recortan sobre los osos y sobre la playa. */
export const GT = {
  palma: '#c69a5c', palma2: '#8d6431', palma3: '#e2c188', cal: '#fff3e0', soga: '#e3c792', soga2: '#b9935a', madera: '#a07a55', madera2: '#76573a', madera3: '#c7a57c', laton: '#f0b83c', hierro: '#5b6a75',
  alga: '#1d7d5b', alga2: '#125640', melon: '#f7836b', melon2: '#d75f4c', sol: '#ffc52e', sol2: '#dc9a17',
  noche: '#59409c', noche2: '#3e2b74', barro: '#b04a2c', barro2: '#84321d', ocre: '#eeb040', rojo: '#ff3b2a',
  rubi: '#e2463a', rubi2: '#b02f2a', menta: '#9adcc2', menta2: '#62b89b', lila: '#a47be0', turq: '#22b0a8', turq2: '#147d7c',
  hondo: '#1c3558', hondo2: '#122440', fiusha: '#f2487f', fiusha2: '#c22c60', lima: '#b4dc38', lima2: '#86ac1e',
  vino: '#8c2947', vino2: '#651a32', cielo: '#8ccbe0', cielo2: '#5ea6c0', tinta: '#384a70',
  naranja: '#f4672a', naranja2: '#c84a16', mezclilla: '#3a5d99', mezclilla2: '#2a4675',
  anil: '#3346a8', anil2: '#22307c', anil3: '#8fa3ee', manda: '#ff8a3c', manda2: '#dc6420', malla: '#2f9f7c', malla2: '#1c6a54', malla3: '#6fd0ae',
  coco: '#6fae35', coco2: '#4c8424', coco3: '#a4cf5e', pajilla: '#ff5f57', rosa: '#dd3480', rosa2: '#ac1f60', canasta: '#c1833d', canasta2: '#8f5a26',
  cuero: '#94552c', cuero2: '#68381b', agua: '#1ba6b8', agua2: '#127684', pelo1: '#3a2833', pelo2: '#6a4230', pelo3: '#2c2630', cana: '#c5becd', rubio: '#c98d46', rubio2: '#a06a30',
};
/** Un color que alumbra de noche sin gastar otra malla: el mismo material, con el color por encima de 1. */
/** Un vidrio con su llama adentro: claro y naranja a la altura de la llama, y hondo hacia los extremos. `y`, dónde arde; `ancho`, hasta dónde llega. */
export const conLlama = (geo, c, llama, y, ancho, k = 2) => { const a = new T.Color(c), b = new T.Color(llama), p = geo.attributes.position, s = new Float32Array(p.count * 3), q = new T.Color(); for (let i = 0; i < p.count; i++) { const g = Math.exp(-(((p.getY(i) - y) / ancho) ** 2)); q.copy(a).lerp(b, g * 0.85).multiplyScalar(k * (0.55 + 0.75 * g)).toArray(s, i * 3); } return s; };
export const encendido = (geo, c, k = 2.4) => { const q = new T.Color(c), n = geo.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([q.r * k, q.g * k, q.b * k], i * 3); return a; };

/** Las piezas de ropa que se repiten entre ellos. `K`: lo que presta osos.js (`llegan`). */
export function piezas(K) {
  const { pano, sabana, enRopa, anchoTorso, FONDO, CABEZA, ala } = K;
  const P = {};
  /** Una correa que rodea el torso, con los cortes justos: puntos [ángulo, altura]. */
  const correa = P.correa = (m, puntos, r, color, mas = 0.2, tramos = 18) => m.tubo(new T.CatmullRomCurve3(puntos.map(([a, y]) => new T.Vector3(a, y * 0.05, 0)), false, 'centripetal').getPoints(20).map((q) => enRopa(q.x, q.y / 0.05, mas)), r, color, { n: 5, tramos, tapas: false });
  /** Una tela con revés: por fuera `c`, por dentro `c2`. `en(u, v, k)`: k mete o saca la tela. */
  P.pano2 = (m, nu, nv, en, c, c2, gordo = 0.7) => m.pon(sabana(nu, nv, (u, v) => en(u, v, 0)), c).pon(sabana(max(6, nu >> 1), max(3, nv >> 1), (u, v) => en(1 - u, v, -gordo)), c2 ?? c);
  /**
   * El pelo: una melena pegada a la cabeza. Cuánto baja (en radianes desde la coronilla) por la frente, por los lados y por la nuca; `g`, su volumen.
   */
  P.pelo = (m, c, { frente = 0.62, lado = 1.45, nuca = 2.35, g = 1.07, onda = 0, ondas = 9, n = 34, filas = 9, raya = 0, orilla = true } = {}) => {
    m.hueso = CABEZA;
    const baja = (a) => { const q = abs(a); return (q < 1.35 ? mezcla(frente, lado, paso(0.2, 1.35, q)) : mezcla(lado, nuca, paso(1.35, 2.3, q))) + raya * Math.exp(-((a / 0.16) ** 2)) * -1; };
    const en = (a, v, h) => { const t = max(0.001, v * baja(a)), s = sin(t), k = h * (1 + onda * sin(a * ondas) * s) + 0.05 * paso(1.3, 1.9, t); return [sin(a) * s * 30 * k, 71 + cos(t) * 26.5 * k, cos(a) * s * 27 * k]; };
    m.pon(sabana(n, filas, (u, v) => en(mezcla(-PI, PI, u), v, v > 0.97 ? 0.985 : g)), c);
    if (orilla) m.tubo(Array.from({ length: 45 }, (_, i) => en(mezcla(-PI, PI, i / 44), 0.955, g - 0.022)), 1.7, c, { n: 5, tramos: 54, tapas: false }); // la orilla, doblada: sin ella el corte salía en dientes
  };
  /** Una trenza de gajos, con su lazo: `l`, los puntos [x, y, z, radio]. */
  P.trenza = (m, l, c, c2, lazo) => { l.forEach(([x, y, z, r], i) => m.esfera(1, i % 2 ? c2 : c, { x: x + (i % 2 ? r * 0.16 : -r * 0.16), y, z, sx: r, sy: r * 0.92, sz: r * 0.82, rz: i % 2 ? 0.45 : -0.45, n: 10 })); const [x, y, z, r] = l.at(-1); m.torno([[r * 0.5, -1.4], [r * 0.86, 0], [r * 0.5, 1.4]], lazo, { x, y: y - r * 0.85, z, n: 10 }).esfera(1, c, { x, y: y - r * 1.65, z, sx: r * 0.62, sy: r * 0.95, sz: r * 0.55, n: 9 }); };
  /**
   * Una capa abierta al frente, para los brazos. Cubre los hombros y cae por detrás: `abre`, cuánto queda libre a cada lado; `r0`, `r1`, el ancho arriba y abajo; `baja(a)`, lo que sube o baja su orilla.
   */
  P.capa = (m, c, { abre = 1.05, y0 = 52, y1 = 16, r0 = 17.5, r1 = 37, baja = () => 0, forro, filo, gf = 1.2, ondas = 0, nOndas = 11, sz = 0.9, nu = 40, nv = 8, pot = 0.62 } = {}) => {
    const en = (u, v, k = 0) => { const a = mezcla(abre, PI * 2 - abre, u), r = mezcla(r0, r1, v ** pot) + ondas * sin(a * nOndas) * v + k; return [sin(a) * r, mezcla(y0, y1 + baja(a), v), cos(a) * r * sz - 1]; };
    P.pano2(m, nu, nv, en, c, forro);
    if (filo) { m.tubo(Array.from({ length: 25 }, (_, i) => en(i / 24, 1)), gf, filo, { n: 5, tramos: 44 }); for (const u of [0, 1]) m.tubo(Array.from({ length: 6 }, (_, i) => en(u, i / 5)), gf, filo, { n: 5, tramos: 9 }); }
    return en;
  };
  /** Un chaleco abierto al frente, con su orilla. */
  P.chaleco = (m, c, { abre = 0.36, y0 = 13.4, escote = 32, filo }) => {
    const sube = (a) => mezcla(escote, 50.6, paso(abre, abre + 0.75, a > PI ? PI * 2 - a : a) ** 0.8); pano(m, abre, PI * 2 - abre, sube, () => y0, 1, c, 38, 7);
    for (const s of [-1, 1]) m.tubo([enRopa(s * abre, y0, 1), enRopa(s * abre, (y0 + escote) / 2, 1), ...[0, 0.2, 0.45, 0.75, 1].map((q) => { const a = abre + q * 0.75; return enRopa(s * a, sube(a), 1); })], 0.95, filo, { n: 5, tramos: 16 });
  };
  /** Un cinto que abraza el cuerpo a la altura `y`. */
  P.cinto = (m, y, h, c, mas) => m.torno([[anchoTorso(y) - 1, y - h / 2 - 0.3], [anchoTorso(y - h / 2) + mas, y - h / 2], [anchoTorso(y) + mas + 0.8, y], [anchoTorso(y + h / 2) + mas, y + h / 2], [anchoTorso(y) - 1, y + h / 2 + 0.3]], c, { sz: FONDO + 0.02, n: 28 });
  /** Una bolsa cosida al delantal, abierta por arriba. */
  P.bolsa = (m, a, w, y0, y1, mas, c, c2) => { pano(m, a - w, a + w, () => y1, () => y0, mas + 1.6, c, 7, 4); pano(m, a - w, a + w, () => y1 + 1, () => y1 - 1.6, mas + 2.3, c2, 7, 2); };
  /** El delantal: pechera, falda que rodea por los lados, tirantes y el nudo atrás. */
  P.delantal = (m, c, canto, { alto = 42, bajo = 9, w = 1.25, wp = 0.5, mas = 1.8, cintura = 29 } = {}) => {
    const orilla = (a) => bajo + 4 * tope((abs(a) - w * 0.6) / (w * 0.4)) ** 2;
    pano(m, -w, w, (a) => mezcla(alto, cintura, paso(wp, wp + 0.26, abs(a))), orilla, mas, c, 30, 9);
    m.tubo(Array.from({ length: 17 }, (_, i) => { const a = mezcla(-w, w, i / 16); return enRopa(a, orilla(a), mas); }), 0.9, canto, { n: 5, tramos: 34 });
    P.cinto(m, cintura, 2.8, canto, mas + 0.3);
    for (const l of [-1, 1]) { correa(m, [[wp * 0.86 * l, alto - 1.6], [0.62 * l, 47], [1.35 * l, 50.8], [2.3 * l, 49], [2.75 * l, 41], [2.95 * l, cintura]], 1.4, canto, 0.8, 24); m.esfera(1, canto, { x: 5.6 * l, y: cintura + 1.4, z: -24.8, sx: 5.4, sy: 3.3, sz: 1.7, rz: 0.35 * l, n: 10 }).tubo([[1 * l, cintura, -25], [3.6 * l, cintura - 5.4, -26.4], [5.4 * l, cintura - 11.4, -26.6]], (t) => 1.5 + 0.5 * t, canto, { n: 5, tramos: 6 }); }
    m.esfera(2.5, canto, { y: cintura + 1, z: -25.8, sz: 0.8, n: 9 });
  };
  /** Un sombrero de palma: la copa que se diga y un ala con la caída que se diga. La trama, en vueltas de dos tonos. */
  P.dePalma = (m, { r1, alto, punta = 0.8, alza, cinta, y = 85.8, c = GT.palma3, c2 = GT.palma, sz = 0.94, rx = -0.07, grueso = 2, n = 40, z = -1, faja = -5 }) => {
    m.hueso = CABEZA;
    m.en({ y, z, rx }, () => {
      const deAntes = m.de; m.de = 'paja'; // (844) la palma tejida
      ala(m, (x, _y, z) => (Math.floor(Math.hypot(x, z) / 4.6) % 2 ? c : c2), { r0: 15, r1, alza, sz, grueso, n });
      m.torno([[24.6, -0.4], [24.9, 1], [mezcla(24, 22 * punta, 0.35), alto * 0.5], [22 * punta, alto * 0.86], [22 * punta - 3.5, alto], [5, alto * 0.965], [0, alto * 0.95]], c, { sz, n: 28 }); m.de = deAntes;
      m.torno([[24.8, faja], [27.2, faja + 1], [26.8, 0.6], [mezcla(24.4, 22 * punta, 0.22) + 1, 7], [mezcla(24.4, 22 * punta, 0.24), 7.6]], cinta, { sz, n: 28 });
    });
  };
  /** Una conchita de abanico: barata, de cinco rayos. Mira a +z y nace en (0, 0, 0). */
  P.conchita = (m, s, c, c2 = GT.cal) => {
    const N = 10, F = 3, en = (u, v) => { const a = mezcla(-1.15, 1.15, u), r = s * (0.12 + 0.88 * v) * (1 - 0.1 * abs(u * 2 - 1) ** 2), k = cos(u * PI * 2 * 5); return [sin(a) * r, cos(a) * r, s * (0.3 * sin(PI * min(1, 0.1 + v * 0.8)) + 0.05 * k * v)]; };
    m.sin(() => m.pon(sabana(N, F, (u, v) => en(1 - u, v)), (_x, _y, _z, i) => (Math.floor(i / (F + 1)) % 2 ? c : c2)).pon(sabana(N, 1, (u, v) => { const [x, y, z] = en(u, v); return [x, y, z * 0.25 - s * 0.04]; }), c));
  };
  /** Una concha de abanico bordada sobre la ropa, con la curva del cuerpo: su punta en el ángulo `a0`, a la altura `y0`; `s`, su largo. */
  P.conchaCosida = (m, a0, y0, s, c, mas) => {
    const en = (u, v, k = 0) => { const q = mezcla(-1.12, 1.12, u), r = s * (0.1 + 0.9 * v) * (1 - 0.1 * abs(u * 2 - 1) ** 2 + 0.05 * abs(sin(u * PI * 5)) * v), y = y0 + cos(q) * r; return enRopa(a0 + (sin(q) * r) / (anchoTorso(y) + 2), y, mas + k); };
    m.sin(() => { m.tubo(Array.from({ length: 21 }, (_, i) => en(i / 20, 1)), 0.75, c, { n: 4, tramos: 30 }); for (let i = 0; i <= 5; i++) m.tubo([en(i / 5, 0.05, 0.1), en(i / 5, 0.5, 0.2), en(i / 5, 0.98, 0.1)], 0.55, c, { n: 4, tramos: 5, tapas: false }); });
  };
  /** Una mata de pasto, hoja o alga: una hoja larga con su nervio, desde `a` hasta `b`; `w`, el ancho. */
  P.hoja = (m, a, b, w, c, c2, { comba = 4, n = 8 } = {}) => {
    const A = new T.Vector3(...a), B = new T.Vector3(...b), D = B.clone().sub(A).normalize(), L = new T.Vector3().crossVectors(D, new T.Vector3(0, 1, 0)); if (L.lengthSq() < 0.01) L.set(1, 0, 0); L.normalize(); const N = new T.Vector3().crossVectors(L, D);
    const en = (u, v, k = 0) => { const x = (u * 2 - 1) * w * sin(PI * tope(0.04 + v * 0.93)) ** 0.6, q = A.clone().lerp(B, v).addScaledVector(L, x).addScaledVector(N, comba * sin(PI * v) - abs(u * 2 - 1) * w * 0.28 + k); return q.toArray(); };
    m.pon(sabana(4, n, (u, v) => en(1 - u, v)), c).pon(sabana(4, n, (u, v) => en(u, v, -0.5)), c2); m.sin(() => m.tubo(Array.from({ length: 5 }, (_, i) => en(0.5, i / 4.4, 0.3)), 0.6, c2, { n: 4, tramos: 7, tapas: false }));
  };
  /** Un bulto de canto redondo a partir de una curva cerrada: como un cojín. `l`, los puntos [x, y] en contra del reloj; `h`, medio grueso; `r`, lo que redondea. */
  P.bulto = (m, l, h, r, c) => {
    const n = l.length, nor = l.map((_, i) => { const a = l[(i + n - 1) % n], b = l[(i + 1) % n], x = b[1] - a[1], y = a[0] - b[0], k = Math.hypot(x, y) || 1; return [x / k, y / k]; }), F = 6, en = (i, v) => { const f = -PI / 2 + PI * v, q = nor[i % n], p = l[i % n]; return [p[0] + q[0] * r * cos(f), p[1] + q[1] * r * cos(f), (h - r) * (v < 0.5 ? -1 : 1) * min(1, abs(v - 0.5) * 6) + r * sin(f)]; };
    m.pon(sabana(n, F, (u, v) => en(Math.round(u * n), 1 - v)), c);
    const f = new T.ShapeGeometry(new T.Shape(l.map(([x, y]) => new T.Vector2(x, y)))); m.pon(f, c, { z: h }); m.pon(f.clone(), c, { z: -h, ry: PI, sx: -1 });
  };
  /** Las manos y sus guantes, o la arena de las patas: cambia un color solo en ciertos huesos mientras se viste. */
  P.conTinte = (m, f, cual) => { const antes = m.tinte; m.tinte = (c) => { const q = cual(c, m.hueso); return q ?? (antes ? antes(c) : c); }; f(); m.tinte = antes; };
  /**
   * Una capucha de tela: cubre la cabeza y las orejas (`base` con `capucha`), deja libre la cara y termina atrás en un pico blando. `sube`, lo que levanta el pico; `atras`, lo que se echa; `filo`, el color de la orilla.
   */
  P.capucha = (m, c, { frente = 0.86, lado = 1.9, nuca = 2.5, g = 1.15, sube = 13, atras = 12, ancho = 0.42, filo, gf = 1.7, n = 30, filas = 9 } = {}) => {
    m.hueso = CABEZA;
    const baja = (a) => { const q = abs(a); return q < 1.3 ? mezcla(frente, lado, paso(0.1, 1.3, q)) : mezcla(lado, nuca, paso(1.3, 2.3, q)); };
    const en = (u, v) => { const a = mezcla(-PI, PI, u), t = max(0.001, v * baja(a)), s = sin(t), pico = Math.exp(-((t / ancho) ** 2)), k = g * (1 + 0.02 * sin(a * 7) * s); return [sin(a) * s * 30 * k, 71 + cos(t) * 26.5 * k + sube * pico, cos(a) * s * 27 * k - atras * pico - 1]; };
    m.pon(sabana(n, filas, en), c); if (filo) m.tubo(Array.from({ length: 27 }, (_, i) => en(mezcla(0.2, 0.8, i / 26), 1)), gf, filo, { n: 6, tramos: 40 });
  };
  /** Una aleta de buceo: nace en su zapata de hule (0, 0, 0), sube, se abre en abanico y termina redonda, con tres nervios suaves. La misma forma que las de «Tú», más chica. */
  P.aleta = (m, { L = 42, abre = 0.27, R0 = 16, c = GT.lima, c2 = '#d3ee6c', filo = GT.hondo, hule = '#22303a' } = {}) => {
    const NU = 14, NV = 6, nervio = (u) => max(0, cos((u + 0.4) * PI * 2.5)) ** 2 * (1 - abs(u) ** 8), en = (u, v, k = 0) => { const R = R0 + L * (1 - 0.07 * Math.exp(-((u / 0.3) ** 2)) - 0.09 * abs(u) ** 7) * v, a = u * abre * (1 - 0.06 * paso(0.8, 1, v)); return [sin(a) * R, cos(a) * R - R0, -6 * v ** 2.2 + 2.4 * sin(PI * v) - 2 * u * u * v + k * (0.7 + nervio(u) * sin(PI * min(1, 0.12 + v * 0.8)))]; };
    const tono = (_x, _y, _z, i) => { const u = (Math.floor(i / (NV + 1)) / NU) * 2 - 1, v = (i % (NV + 1)) / NV; return nervio(u) > 0.5 && v > 0.1 && v < 0.9 ? c2 : c; };
    m.pon(sabana(NU, NV, (u, v) => en(1 - 2 * u, v, 1)), tono).pon(sabana(NU, NV, (u, v) => en(2 * u - 1, v, -1)), tono);
    m.tubo([...Array.from({ length: 5 }, (_, i) => en(-1, 0.08 + (i / 4) * 0.86)), ...Array.from({ length: 7 }, (_, i) => en(-0.9 + (i / 6) * 1.8, 1)), ...Array.from({ length: 5 }, (_, i) => en(1, 0.94 - (i / 4) * 0.86))], 1.6, filo, { n: 5, tramos: 28 });
    m.torno([[0, -10.6], [4.2, -10], [5.6, -6], [5.6, 0], [4.6, 4.4], [0, 6]], hule, { sz: 0.66, n: 12 });
  };
  /** El esqueleto de siempre, con la ropa a menos cortes: el ojo no lo nota y cada vecino pesa como los de la app. */
  P.base = (m, o, ropa) => K.base(m, o, () => { const d = m.detalle; m.detalle = d * 0.8; ropa(); m.detalle = d; });
  return P;
}
