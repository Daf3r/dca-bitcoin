// (831) Con lo que se tapan de la lluvia los que salen esa tarde: la de los nidos, una hoja de huerta por techo; la que cuida a la tortuga, su capa de hule; el lanchero, una capa de palma como el techo de un rancho. Son prendas: van en
// el mismo esqueleto, encima de su ropa y sin otro sombrero.
import { GT, piezas } from './costura-mar.js';
import { capaDePalma } from './piezas-mar.js';
import { mezcla } from './util.js';

const { PI, abs, cos, sin } = Math;
export const lluviaGente = (K) => {
  const { sabana, enRopa, CUERPO, CABEZA } = K, P = piezas(K), HOJA = ['#4fa847', '#2f7d38', '#7cc65a'];
  /** Gotas gordas, resbalando por la tela. */
  const gotas = (m, en, n = 9) => m.sin(() => { for (let i = 0; i < n; i++) { const [x, y, z] = en(0.06 + 0.88 * ((i * 0.618) % 1), 0.3 + 0.6 * ((i * 0.37) % 1), 0.6); m.esfera(1, '#d9f4ff', { x, y, z, sx: 0.9, sy: 1.5, sz: 0.9, n: 5 }); } });
  return {
    'lluvia-cuidadora'(m) {
      m.hueso = CUERPO;
      const c = '#ffd43c', filo = '#fff3cf', frente = (u, v, k = 0) => { const a = mezcla(-1.18, 1.18, u), y = mezcla(50, 24 + 9 * abs(u * 2 - 1) ** 2.2, v); return enRopa(a, y, 3.6 + 3.4 * v + 0.5 * sin(a * 9) * v + k); };
      gotas(m, P.capa(m, c, { nu: 34, nv: 6, abre: 1.2, y0: 51.6, y1: 11, r0: 19, r1: 43, forro: '#d9a51e', filo }));
      m.pon(sabana(22, 7, (u, v) => frente(u, v)), c).tubo(Array.from({ length: 21 }, (_, i) => frente(i / 20, 1)), 1.35, filo, { n: 5, tramos: 34 });
      gotas(m, frente, 5);
      // La esclavina, sobre los hombros, con su broche de concha.
      m.torno([[28.2, 40.4], [29.6, 41.4], [24.6, 49.2], [17.4, 53], [11, 53.6]], c, { sz: 0.95, n: 28 }).torno([[28.6, 40], [30.4, 40.8], [29.2, 42.6]], filo, { sz: 0.95, n: 28 }).torno([[12, 51], [18.6, 50.6], [19.6, 53.4], [15, 55]], c, { sz: 0.95, n: 20 });
      m.en({ x: 0, y: 43, z: 25.6 }, () => P.conchita(m, 6.4, GT.melon));
    },
    'lluvia-nidera'(m) {
      m.hueso = CABEZA;
      const arco = (x0, a0, w, L, giro, y1, c, c2) => m.en({ x: x0, y: y1, z: -2, ry: giro }, () => {
        const en = (u, v, k = 0) => { const s = mezcla(-0.62, 1.12, v), q = u * 2 - 1, an = w * sin(PI * (0.05 + v * 0.91)) ** 0.55, x = q * an; return [x, 31 * cos(s * 1.15) - abs(q) ** 1.6 * an * 0.3 + 0.9 * sin(v * 34) * abs(q) + k + a0, -sin(s * 1.15) * L]; };
        m.pon(sabana(6, 18, (u, v) => en(1 - u, v)), c).pon(sabana(6, 12, (u, v) => en(u, v, -0.9)), c2).tubo(Array.from({ length: 9 }, (_, i) => en(0.5, i / 8, 0.4)), 1.1, HOJA[2], { n: 5, tramos: 16 });
      });
      arco(-4, 0, 36, 60, 0.16, 85, HOJA[0], HOJA[1]);
      arco(8, 1.8, 21, 50, -0.5, 85.6, HOJA[2], HOJA[1]);
    },
    'lluvia-lanchero'(m) {
      m.hueso = CUERPO;
      const tonos = ['#8a6a34', '#b8954f', '#dcc07a'];
      for (const [k, y0, y1, r0, r1] of [[0, 30, 9, 33, 43], [1, 42, 22, 28, 39], [2, 52, 35, 19, 34]]) { const en = (y, r) => (u) => { const a = mezcla(1.18, PI * 2 - 1.18, u); return [sin(a) * r, y, cos(a) * r * 0.9 - 1]; }; capaDePalma(m, en(y0, r0), en(y1, r1), { n: 24 - k * 3, fleco: 6, sale: 1.4, sem: k + 3, tonos }); }
      P.capa(m, tonos[0], { abre: 1.2, y0: 51, y1: 12, r0: 18, r1: 38, forro: '#6b4f26', nu: 20, nv: 3 });
      capaDePalma(m, (u) => [sin(u * PI * 2) * 16, 53, cos(u * PI * 2) * 15], (u) => [sin(u * PI * 2) * 34, 38.4 + 3 * sin(u * PI * 2) ** 2, cos(u * PI * 2) * 34], { n: 26, fleco: 5, sale: 1.2, sem: 9, tonos });
      m.torno([[14, 50.4], [19, 50.8], [18.6, 53.4], [14, 54]], GT.soga, { sz: 0.96, n: 20 });
    },
  };
};
