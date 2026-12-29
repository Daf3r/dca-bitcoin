// Con lo que se tapan de la lluvia los diez de la tortuga. Son prendas (`lluvia-cuidadora`, …): van en el mismo esqueleto y encima de su ropa, sin otro sombrero.
// Se pueden coser al oso (`oso('nidera', { con: ['lluvia-nidera'] })`): entonces no cuestan ni una malla más.
import { GT, piezas } from './gente-comun.js';
import { capaDePalma, palmaRedonda } from './mar.js';
import { mezcla } from './util.js';

const { PI, abs, cos, sin } = Math;
export const lluviaGente = (K) => {
  const { sabana, enRopa, CUERPO, CABEZA, FIJO } = K, P = piezas(K), HOJA = ['#4fa847', '#2f7d38', '#7cc65a'];
  /** La esclavina: la parte de la capa que cae por delante, sobre los hombros, con su broche de concha. Es lo que se ve de frente. */
  const cuello = (m, c, c2, filo = '#fff3e0') => { m.torno([[28.2, 40.4], [29.6, 41.4], [24.6, 49.2], [17.4, 53], [11, 53.6]], c, { sz: 0.95, n: 28 }).torno([[28.6, 40], [30.4, 40.8], [29.2, 42.6]], filo, { sz: 0.95, n: 28 }).torno([[12, 51], [18.6, 50.6], [19.6, 53.4], [15, 55]], c, { sz: 0.95, n: 20 }); m.en({ x: 0, y: 43, z: 25.6 }, () => P.conchita(m, 6.4, c2)); };
  /**
   * La delantera: la capa se cierra al frente como un poncho, de hombro a hombro, por encima del delantal y del chaleco. Es la parte que se ve en la plaza. `y1`, hasta dónde baja en el centro; `c`, su tela (o su dibujo).
   * Devuelve cómo pegarle algo encima.
   */
  const delantera = (m, c, filo, { y1 = 20, w = 1.18, sube = 9, mas = 3.6, abre = 3.4, onda = 0.5, nv = 7 } = {}) => {
    const en = (u, v, k = 0) => { const a = mezcla(-w, w, u), y = mezcla(50, y1 + sube * abs(u * 2 - 1) ** 2.2, v), p = enRopa(a, y, mas + abre * v + onda * sin(a * 9) * v + k); return p; };
    m.hueso = CUERPO; m.pon(sabana(22, nv, (u, v) => en(u, v)), c).tubo(Array.from({ length: 21 }, (_, i) => en(i / 20, 1)), 1.35, filo, { n: 5, tramos: 34 });
    return en;
  };
  /** Gotas gordas, resbalando por la tela: `en(u, v, k)`, la de la capa. */
  const gotas = (m, en, n = 9) => m.sin(() => { for (let i = 0; i < n; i++) { const [x, y, z] = en(0.06 + 0.88 * ((i * 0.618) % 1), 0.3 + 0.6 * ((i * 0.37) % 1), 0.6); m.esfera(1, '#d9f4ff', { x, y, z, sx: 0.9, sy: 1.5, sz: 0.9, n: 5 }); } });
  return {
    /** Una capa de hule amarillo, larga por detrás. El sombrero de ala ya hace lo suyo. */
    'lluvia-cuidadora'(m) { m.hueso = CUERPO; const en = P.capa(m, '#ffd43c', { abre: 1.2, y0: 51.6, y1: 11, r0: 19, r1: 43, forro: '#d9a51e', filo: '#fff3cf', nu: 34, nv: 6 }); gotas(m, en); gotas(m, delantera(m, '#ffd43c', '#fff3cf', { y1: 24 }), 5); cuello(m, '#ffd43c', GT.melon); },
    /** Una hoja de plátano (de huerta) que le hace techo, y otra más chica cruzada; las sujeta el rebozo. */
    'lluvia-nidera'(m) {
      m.hueso = CABEZA; const arco = (x0, a0, w, L, giro, y1, c, c2) => m.en({ x: x0, y: y1, z: -2, ry: giro }, () => { const en = (u, v, k = 0) => { const s = mezcla(-0.62, 1.12, v), q = u * 2 - 1, an = w * sin(PI * (0.05 + v * 0.91)) ** 0.55, x = q * an; return [x, 31 * cos(s * 1.15) - abs(q) ** 1.6 * an * 0.3 + 0.9 * sin(v * 34) * abs(q) + k + a0, -sin(s * 1.15) * L]; }; m.pon(sabana(6, 18, (u, v) => en(1 - u, v)), c).pon(sabana(6, 12, (u, v) => en(u, v, -0.9)), c2); m.tubo(Array.from({ length: 9 }, (_, i) => en(0.5, i / 8, 0.4)), 1.1, HOJA[2], { n: 5, tramos: 16 }); });
      arco(-4, 0, 36, 60, 0.16, 85, HOJA[0], HOJA[1]); arco(8, 1.8, 21, 50, -0.5, 85.6, HOJA[2], HOJA[1]);
    },
    /** Media concha de almeja sobre los colochos: escurre por las canales. */
    'lluvia-coralero'(m) {
      m.hueso = CABEZA; const N = 38, F = 8, R = 52, en = (u, v, k = 0) => { const t = mezcla(-1.44, 1.44, u), c = cos(u * PI * 19), d = 2 * R * cos(t) * v * (1 + 0.02 * c * v), x = sin(t) * d, z = cos(t) * d - R, q = Math.min(1, Math.hypot(x, z) / R); return [x, 121 - 29 * q ** 2.1 + 1.3 * c * v + k, z * 0.96 - 1]; };
      m.pon(sabana(N, F, (u, v) => en(u, v)), (_x, _y, _z, i) => ((i % (F + 1)) === F ? GT.cal : Math.floor(i / (F + 1)) % 2 ? '#ffdccb' : '#f58f80')).pon(sabana(N >> 1, 4, (u, v) => en(1 - u, v, -1.6)), '#ffc2b2');
      m.esfera(5, '#f58f80', { y: 93, z: -52, sy: 0.7, n: 9 }); for (const l of [-1, 1]) m.esfera(1, '#ffd9c8', { x: 9 * l, y: 93, z: -51, sx: 8, sy: 2.6, sz: 4, ry: 0.2 * l, n: 9 });
    },
    /** Una sombrilla de vela, con el palo metido en el arnés del tanque. */
    'lluvia-buza'(m) {
      m.hueso = CUERPO; m.tubo([[9, 40, -53], [8, 92, -46], [3, 134, -14]], 1.7, GT.madera3, { n: 6, tramos: 12 });
      m.en({ x: 3, y: 134, z: -13, rx: 0.1 }, () => { const N = 32, en = (u, v, k = 0) => { const a = u * PI * 2, r = 58 * v, pico = 1 - 0.07 * abs(sin(a * 4)) * v; return [sin(a) * r * pico, 9 - 25 * v ** 1.9 + k, cos(a) * r * pico]; }; const tono = (c, d) => (_x, _y, _z, i) => (Math.floor((Math.floor(i / 6) % N) / 4) % 2 ? c : d); m.pon(sabana(N, 5, (u, v) => en(u, v)), tono(GT.lima, '#fff6e0')).pon(sabana(N, 3, (u, v) => en(1 - u, v, -1)), GT.lima2).esfera(2.6, GT.sol, { y: 11, n: 8 }); m.tubo(Array.from({ length: N + 1 }, (_, i) => en(i / N, 1)), 0.9, GT.lima2, { n: 4, tramos: 48, tapas: false }); });
    },
    /** El mantel de hule de la mesa, con sus flores: le tapa la cabeza y va amarrado al cuello. */
    'lluvia-caracolero'(m) { m.hueso = CUERPO; const en = P.capa(m, '#46b8c9', { abre: 1.18, y0: 51.4, y1: 13, r0: 19, r1: 43, forro: '#e9dcc0', filo: '#fff3e0', ondas: 1.2, nOndas: 8, nu: 36, nv: 6 }); m.sin(() => { for (let i = 0; i < 11; i++) { const u = 0.05 + 0.09 * i, [x, y, z] = en(u, 0.42 + 0.34 * (i % 2), 0.7), a = Math.atan2(x, z); m.en({ x, y, z, ry: a, rx: -0.5 }, () => m.sin(() => { for (let k = 0; k < 5; k++) m.esfera(1, i % 3 ? '#fff6ea' : '#ff7d6b', { x: cos(k * 1.257) * 3.4, y: sin(k * 1.257) * 3.4, sx: 2.6, sy: 2.6, sz: 0.8, n: 7 }); m.esfera(2, GT.sol, { z: 0.6, sz: 0.5, n: 7 }); })); } }); const del = delantera(m, '#46b8c9', '#fff3e0', { y1: 17 }); m.sin(() => { for (const [u, v, k] of [[0.2, 0.62, 0], [0.5, 0.78, 1], [0.8, 0.62, 0], [0.34, 0.36, 1], [0.66, 0.36, 0]]) { const [x, y, z] = del(u, v, 0.5); m.en({ x, y, z, ry: Math.atan2(x, z), rx: -0.12 }, () => { for (let q = 0; q < 5; q++) m.esfera(1, k ? '#ff7d6b' : '#fff6ea', { x: cos(q * 1.257 + 0.3) * 3, y: sin(q * 1.257 + 0.3) * 3, sx: 2.3, sy: 2.3, sz: 0.7, n: 7 }); m.esfera(1.8, GT.sol, { z: 0.6, sz: 0.5, n: 7 }); }); } }); cuello(m, '#46b8c9', '#ff7d6b'); P.capucha(m, '#46b8c9', { filo: '#fff3e0', frente: 0.62, lado: 1.5, nuca: 2.4, g: 1.17, sube: 3, atras: 4 }); },
    /** Una capa de palma, por capas, como el techo de un rancho. */
    'lluvia-lanchero'(m) { m.hueso = CUERPO; for (const [k, y0, y1, r0, r1] of [[0, 30, 9, 33, 43], [1, 42, 22, 28, 39], [2, 52, 35, 19, 34]]) { const en = (y, r) => (u) => { const a = mezcla(1.18, PI * 2 - 1.18, u); return [sin(a) * r, y, cos(a) * r * 0.9 - 1]; }; capaDePalma(m, en(y0, r0), en(y1, r1), { n: 24 - k * 3, fleco: 6, sale: 1.4, sem: k + 3, tonos: ['#8a6a34', '#b8954f', '#dcc07a'] }); } P.capa(m, '#8a6a34', { abre: 1.2, y0: 51, y1: 12, r0: 18, r1: 38, forro: '#6b4f26', nu: 20, nv: 3 }); capaDePalma(m, (u) => [sin(u * PI * 2) * 16, 53, cos(u * PI * 2) * 15], (u) => [sin(u * PI * 2) * 34, 38.4 + 3 * sin(u * PI * 2) ** 2, cos(u * PI * 2) * 34], { n: 26, fleco: 5, sale: 1.2, sem: 9, tonos: ['#8a6a34', '#b8954f', '#dcc07a'] }); m.torno([[14, 50.4], [19, 50.8], [18.6, 53.4], [14, 54]], GT.soga, { sz: 0.96, n: 20 }); },
    /** Una sombrilla de palma clavada en la arena, detrás de ella: la red tampoco se moja. */
    'lluvia-redera'(m) { m.hueso = FIJO; m.tubo([[16, 0, -46], [15, 70, -45], [6, 124, -36]], (t) => 2.8 - 0.8 * t, GT.madera3, { n: 7, tramos: 10 }); m.en({ x: 4, y: 112, z: -12, rx: 0.12 }, () => m.en({ s: 30 }, () => palmaRedonda(m, 2.5, 1.05, { capas: 3, n: 26, sem: 4, fleco: 0.26 }))); },
    /** Un plástico turquesa con capucha, que también le cubre el moño. A los cocos los tapa la sombrilla del carretón. */
    'lluvia-coquera'(m) {
      P.capucha(m, '#38c2bb', { filo: '#d8fbf6', frente: 0.66, lado: 1.7, nuca: 2.4, g: 1.2, sube: 25, atras: 7, ancho: 0.62 });
      m.hueso = CUERPO; const en = P.capa(m, '#38c2bb', { abre: 1.2, y0: 52, y1: 20, r0: 20, r1: 41, forro: '#1e8f8b', filo: '#d8fbf6', nu: 32, nv: 5 }); gotas(m, en, 7); gotas(m, delantera(m, '#38c2bb', '#d8fbf6', { y1: 25 }), 5); cuello(m, '#38c2bb', GT.sol);
    },
    /** Un capote de plástico hasta las botas, remendado con cuadritos de colores. */
    'lluvia-vidriero'(m) { m.hueso = CUERPO; const en = P.capa(m, '#5b7fd6', { abre: 1.2, y0: 51.6, y1: 6, r0: 19, r1: 46, forro: '#3a58a4', filo: '#dfe9ff', nu: 34, nv: 7 }); for (const [u, v, c] of [[0.2, 0.55, '#ffd45c'], [0.42, 0.74, '#ff8f7a'], [0.6, 0.5, '#2fbf9a'], [0.8, 0.7, '#b98af0']]) m.pon(sabana(4, 4, (a, b) => en(u + 0.07 * (a - 0.5), v + 0.2 * (b - 0.5), 0.7)), c); gotas(m, en, 7); const del = delantera(m, '#5b7fd6', '#dfe9ff', { y1: 15 }); for (const [u, v, c, g] of [[0.26, 0.5, '#ffd45c', 0.2], [0.72, 0.66, '#ff8f7a', -0.15], [0.45, 0.82, '#2fbf9a', 0.1]]) m.pon(sabana(3, 3, (a, b) => del(u + 0.15 * (a - 0.5) + g * 0.12 * (b - 0.5), v + 0.24 * (b - 0.5), 0.8)), c); cuello(m, '#5b7fd6', '#2fbf9a'); },
    /** Una toalla de rayas en los hombros y dos hojas de almendro sobre el pelo. */
    'lluvia-surfito'(m) {
      m.hueso = CUERPO; const en = P.capa(m, (_x, y) => (Math.floor((y + 100) / 5.6) % 2 ? '#fff3e0' : GT.turq), { abre: 1.12, y0: 51.6, y1: 14, r0: 19, r1: 44, forro: GT.turq2, filo: GT.melon, nu: 32, nv: 12 }); void en; delantera(m, (_x, _y, _z, i) => ((i % 13) % 4 < 2 ? '#fff3e0' : GT.turq), GT.melon, { y1: 17, nv: 12, abre: 4.6 }); cuello(m, GT.turq, GT.fiusha, GT.melon);
      m.hueso = CABEZA; P.hoja(m, [28, 104, 20], [-34, 122, 2], 17, HOJA[0], HOJA[1], { comba: 9 }); P.hoja(m, [30, 100, -20], [-30, 122, -12], 16, HOJA[2], HOJA[1], { comba: 11 });
    },
  };
};
