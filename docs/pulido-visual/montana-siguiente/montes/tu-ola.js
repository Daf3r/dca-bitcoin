// «Tú» en el puerto helado: buzo de un mar que se congeló. Traje de lona encerada, peto de latón con su linterna, cinturón de plomos, gorro de lana gruesa, un bichero en la patita y la escafandra sobre la mochila, porque aquí abajo ya no hay agua que cruzar.
// Mismo formato que tu-volcan.js y tu-ceiba.js (docs/pulido-visual/tu-por-mapa): cuando exista su mapa, se copia tal cual.
import * as T from 'three';
import { brinquitos, COMPRA, conLaOtra, entre } from './tu-motor.js';
import { alumbra, CABEZA, cajita, CUERPO, metal, mezcla, palo, paso, PIES, TU_REC, visteTu } from './tu-comun.js';

const LONA = '#ad3a29', LONAO = '#7e261d', NOCHE = '#22365a', NOCHEO = '#16243f', LANA = '#eeb23a', LANAO = '#c98a1e', CREMA = '#fff1d6', CUERO = '#7a4526', MADERA = '#b9793f', LATON = ['#8a5712', '#c98c2a', '#f0bd55', '#fff4dc'], HIERRO = ['#39434c', '#66737c', '#a9b6bb', '#eef5f5'], VIDRIO = '#2aa3ab';
/** Un remache de latón. */
const remache = (m, x, y, z, r = 1.1) => m.esfera(r, '#ffe08a', { x, y, z, sy: 0.9, n: 7 });
export const tuOla = (c) => {
  const { prenda, enRopa, enTorso, anchoTorso, FONDO, sabana } = c, SZ = FONDO + 0.02;
  return {
    capote: { tela: '#137382', forro: '#e8b443', orilla: LANA, sube: 13, pecho: 3.4, broche: (m) => metal(m, () => m.pon(new T.TorusGeometry(2.6, 0.8, 6, 14), '#fff', {}), LATON) },
    gesto, gira: 0.5,
    base: { pantalon: LONA, bota: NOCHE, suela: '#111a2c', calcetin: LANA, canaMas: 7, orejas: 'lado' }, mangas: [LONA], puno: NOCHE,
    encima(m) {
      // La escafandra: el casco redondo, su cuello de tuercas, tres ventanas y la llave del aire. De noche lleva la luz prendida por dentro.
      m.en({ y: 62.4, z: -29.4, rx: -0.12 }, () => {
        metal(m, () => {
          m.torno([[15.4, -13.6], [16.4, -12.6], [16.2, -9.4], [13.6, -8.8]], '#fff', { sz: 0.86, n: 20 });
          m.torno([[12, -10], [13.6, -6], [14.2, 0], [13, 6], [9.6, 10.8], [5, 13.2], [0, 14]], '#fff', { sz: 0.92, n: 22 });
          for (const [a, r] of [[Math.PI, 7], [Math.PI / 2, 5.4], [-Math.PI / 2, 5.4]]) m.en({ x: Math.sin(a) * 12.8, y: 1.2, z: Math.cos(a) * 11.6, ry: a }, () => m.pon(new T.TorusGeometry(r, 1.7, 6, 14), '#fff', { z: 0.8 }));
          m.cil(1.7, 2.1, 3.4, '#fff', { y: 14.8, n: 10 }).cil(3.6, 3.6, 1.1, '#fff', { y: 16.6, n: 8 });
        }, LATON);
        m.sin(() => { for (let i = 0; i < 8; i++) { const a = (i + 0.5) * 0.7854; remache(m, Math.sin(a) * 15.6, -11, Math.cos(a) * 13.4, 1.3); } });
        for (const [a, r] of [[Math.PI, 6], [Math.PI / 2, 4.6], [-Math.PI / 2, 4.6]]) m.en({ x: Math.sin(a) * 12.4, y: 1.2, z: Math.cos(a) * 11.3, ry: a }, () => { alumbra(m, () => m.esfera(1, '#fff', { sx: r, sy: r, sz: 2.2, n: 14 }), '#ffcf7a', 1.05, true); m.sin(() => m.esfera(1, VIDRIO, { z: -0.35, sx: r, sy: r, sz: 2.4, n: 14 }).esfera(1, '#d9fbf6', { x: -r * 0.32, y: r * 0.36, z: 1.9, sx: r * 0.24, sy: r * 0.15, sz: 0.4, rz: 0.7, n: 8 })); });
        // La reja de la ventana de atrás.
        m.sin(() => metal(m, () => m.tubo([[-6.6, 1.2, -13.6], [0, 1.2, -14.6], [6.6, 1.2, -13.6]], 0.75, '#fff', { n: 5, tramos: 4 }).tubo([[0, 7.8, -13.4], [0, 1.2, -14.6], [0, -5.4, -13.4]], 0.75, '#fff', { n: 5, tramos: 4 }), LATON));
      });
      for (const x of [-11, 11]) m.tubo([[x, 46, -18.4], [x * 1.02, 51.4, -17.6], [x * 1.02, 52.4, -29], [x, 50, -38.4], [x, 44, -37]], 1.3, CUERO, { n: 6, tramos: 12 });
    },
    ropa(m) {
      // Botas de plomo: puntera y suela de latón.
      [-1, 1].forEach((l, i) => {
        m.hueso = PIES[i];
        metal(m, () => m.pon(new T.SphereGeometry(1, 12, 5, 0, 6.2832, 0, 1.57), '#fff', { x: 10 * l, y: 1.6, z: 9.2, sx: 8.1, sy: 6.6, sz: 8.4 }), LATON);
        m.torno([[8.4, 11.4], [10.3, 11.8], [10.6, 14.2], [10, 16.8], [8.2, 17.2]], LANA, { x: 9.6 * l, sz: 1, n: 16 });
      });
      m.hueso = CUERPO;
      prenda(m, LONA, 15);
      m.torno([[anchoTorso(13.6) + 1.2, 13.6], [anchoTorso(14.4) + 2.7, 14.4], [anchoTorso(16.6) + 2.6, 16.8], [anchoTorso(17.2) + 1.2, 17.4]], LONAO, { sz: SZ, n: 32 });
      // Una costura gruesa por delante, y dos parches de rodilla quedan abajo: aquí solo la costura.
      m.sin(() => m.tubo([26, 30, 34].map((y) => [0, y, enTorso(0.7)(0, y)]), 0.7, LONAO, { n: 5, tramos: 6 }));
      // El cinturón de plomos, con hebilla.
      m.torno([[anchoTorso(20) + 1.6, 19.8], [anchoTorso(20.6) + 3, 20.4], [anchoTorso(24.4) + 3, 24.4], [anchoTorso(25) + 1.6, 25]], CUERO, { sz: SZ, n: 32 });
      for (const a of [-0.98, -0.56, 0.56, 0.98]) { const p = enRopa(a, 22.2, 3.6); metal(m, () => cajita(m, 7.2, 8, 3.6, '#fff', { x: p[0], y: p[1], z: p[2], ry: a }), HIERRO); }
      metal(m, () => m.bloque(8.4, 7.2, 1.8, '#fff', { y: 22.4, z: enTorso(1.5)(0, 22.4) + 0.6, r: 1 }), LATON); m.sin(() => m.bloque(4.6, 3.4, 0.8, CUERO, { y: 22.4, z: enTorso(1.5)(0, 22.4) + 1.6, r: 0.5 }));
      // El peto de latón: del cuello a medio pecho, con sus remaches en la orilla.
      metal(m, () => {
        m.pon(sabana(32, 5, (u, v) => { const a = mezcla(-Math.PI, Math.PI, u), baja = 12.5 + 3.4 * Math.max(0, Math.cos(a)) ** 1.5 - 1.6 * Math.abs(Math.sin(a)); return enRopa(a, 49.4 - v * baja, 2.4 + 1.1 * Math.sin(Math.PI * v) + 0.6 * v); }), '#fff');
        const O = Array.from({ length: 41 }, (_, i) => { const a = mezcla(-Math.PI, Math.PI, i / 40); return enRopa(a, 49.4 - (12.5 + 3.4 * Math.max(0, Math.cos(a)) ** 1.5 - 1.6 * Math.abs(Math.sin(a))), 2.8); });
        m.tubo(O, 1.25, '#fff', { n: 5, tramos: 36, tapas: false });
        m.torno([[13, 46.4], [19.6, 46.6], [21.4, 48.4], [21.4, 50.4], [19.4, 52], [13, 52.4]], '#fff', { sz: 0.97, n: 32 });
      }, LATON);
      m.sin(() => { for (let i = 0; i < 12; i++) { const a = ((i + 0.5) / 12) * 6.2832 - Math.PI; if (Math.abs(a) < 0.3) continue; const [x, y, z] = enRopa(a, 49.4 - (12.5 + 3.4 * Math.max(0, Math.cos(a)) ** 1.5 - 1.6 * Math.abs(Math.sin(a))) + 3, 3.6); remache(m, x, y, z, 1.15); } });
      // La linterna del pecho: siempre un poco encendida, y de noche es la que alumbra.
      m.en({ y: 40.6, z: enTorso(1.5)(0, 40.6) + 3, rx: -0.1 }, () => {
        metal(m, () => m.pon(new T.TorusGeometry(5.5, 1.5, 6, 18), '#fff', { z: 1.6 }).cil(5.8, 6.4, 3, '#fff', { rx: Math.PI / 2, n: 20 }), LATON);
        alumbra(m, () => m.esfera(1, '#fff', { z: 1.6, sx: 4.9, sy: 4.9, sz: 2.2, n: 16 }), '#ffc05a', 1.12);
        alumbra(m, () => m.esfera(1, '#fff', { x: -1.3, y: 1.4, z: 3.3, sx: 1.7, sy: 1.2, sz: 0.5, rz: 0.6, n: 8 }), '#fff6da', 1.15);
      });
    },
    gorro(m) {
      // De lana gruesa, tejido en canales, con la vuelta doblada y sin borla.
      m.hueso = CABEZA;
      m.en({ y: 83.4, z: -1.4, rx: -0.13 }, () => {
        const canal = (a, v) => 1 + 0.028 * Math.cos(a * 16) * (1 - 0.7 * v), P = [[28.6, 0], [28.8, 5], [27.2, 10.4], [23, 15.8], [16.4, 19.6], [8, 21.8], [0, 22.4]], en = (v) => { const q = Math.min(P.length - 1.001, v * (P.length - 1)), i = Math.floor(q), t = q - i; return [mezcla(P[i][0], P[i + 1][0], t), mezcla(P[i][1], P[i + 1][1], t)]; };
        m.pon(sabana(48, 6, (u, v) => { const a = -u * 6.2832, [r, y] = en(v), k = canal(a, v); return [Math.sin(a) * r * k, y, Math.cos(a) * r * k * 0.93]; }), LANA);
        const V = [[28.4, -3.6], [31.2, -3], [32.2, 0.8], [31.6, 4.8], [28.8, 5.6]];
        m.pon(sabana(48, 4, (u, v) => { const a = -u * 6.2832, q = Math.min(3.999, v * 4), i = Math.floor(q), t = q - i, k = 1 + 0.02 * Math.cos(a * 16 + 1.5), r = mezcla(V[i][0], V[i + 1][0], t) * k; return [Math.sin(a) * r, mezcla(V[i][1], V[i + 1][1], t), Math.cos(a) * r * 0.93]; }), LANAO);
      });
    },
    mano(m) {
      // El bichero: un asta larga con dos bandas de pintura, y arriba la punta y el gancho de latón, que mira al frente.
      m.tubo([palo(-0.6), palo(32), palo(66)], (t) => 2.05 - 0.35 * t, MADERA, { n: 8, tramos: 3 });
      for (const [a, b, q] of [[48, 52.4, CREMA], [52.4, 56.8, LONA], [56.8, 61.2, CREMA]]) m.tubo([palo(a), palo(b)], 1.98, q, { n: 9, tramos: 1 });
      metal(m, () => {
        m.tubo([palo(62), palo(70)], (t) => 2.7 - 0.5 * t, '#fff', { n: 10, tramos: 2 });
        m.tubo([palo(69), palo(76), palo(85)], (t) => 1.9 - 1.6 * t, '#fff', { n: 9, tramos: 6 });
        m.tubo([palo(66.6), palo(70.6, 1.6, 4.6), palo(74.4, 2.8, 9.6), palo(72.4, 4, 14), palo(66.6, 4.2, 14.4), palo(62.6, 3.6, 11.6)], (t) => 1.85 - 1.15 * t, '#fff', { n: 7, tramos: 14 });
      }, LATON);
      m.tubo([palo(47, -1.6, 1.4), palo(45.4, 1.6, 2.6), palo(39.4, 2.8, 2.6), palo(35.6, 1.4, 2.4)], (t) => 1.3 - 0.4 * t, '#ff8f2e', { n: 6, tramos: 10 });
    },
  };
};
/** Las posturas de la patita libre (en espejo: `x`, hacia afuera): arriba y abierta, y sobre el vidrio de la linterna. */
const ARRIBA = { en: [47, 68, 7], dedos: [0.35, 0.93, 0.12], palma: [-0.2, -0.05, 0.98], polo: [47, 42, -4] };
const frota = (w) => ({ en: [7 + 2.4 * Math.sin(w), 38.4 + 2 * Math.cos(w), 28.6], dedos: [-0.93, 0.22, 0.28], palma: [-0.24, 0, -0.97], polo: [42, 26, 8] });
/**
 * Al llegar de una compra alza el bichero, lo agita y da sus dos brinquitos con la otra patita arriba. Parado, cada 34 segundos le saca brillo a la linterna del pecho, mirándola.
 */
const gesto = () => ({
  antes(t, op, quieto) {
    const u = op.compra ?? 99, k = entre(u, 0.15, 0.85, 3.2, COMPRA - 0.1) * quieto, r = ((t % 34) + 34) % 34, f = op.compra === undefined && !op.manos && !op.saluda ? entre(r, 21, 21.9, 25.6, 26.5) * quieto : 0;
    if (f) return { op: { ...conLaOtra(op, frota((r - 21) * 4.6), paso(0, 1, f)), baja: (op.baja ?? 0) + 0.3 * f } };
    if (!k) return { op };
    const sacude = Math.sin((u - 0.8) * 7.4) * entre(u, 0.8, 1.1, 2.7, 3.1);
    return { op: { ...conLaOtra(op, ARRIBA, entre(u, 0.4, 1.05, 3, COMPRA - 0.3) * quieto), brinca: brinquitos(u, 0.95), cielo: 0.4 * k }, alza: k, en: [38.5, 56 + 2.6 * sacude, 15.5], eje: [0.4 + 0.07 * sacude, 0.9, 0] };
  },
  despues() {},
});
/** La luz que da de noche: en qué hueso va (el pecho), dónde, de qué tamaño y de qué color. */
export const luzOla = [CUERPO, [0, 24, 26, 46], '#ffb95a', 0.85], POSA_OLA = [37.2, 76, 24];
/** Lo que deja cada parada de este mapa en la mochila: la taza del camarote, la brocha, la vela, el pescado, el cristal del témpano y el carámbano. */
const { PROPIO, COLOR } = TU_REC, H = '#7fe3e0';
Object.assign(COLOR, { puerto: '#2aa5ad' });
Object.assign(PROPIO, {
  camarote(m) { m.torno([[0, -3.2], [2.8, -3.2], [3.1, 2.6], [2.6, 2.7], [2.4, 1.8], [0, 1.8]], CREMA, { x: -0.6, n: 12 }); m.pon(new T.TorusGeometry(1.6, 0.5, 5, 10), CREMA, { x: 3, y: -0.2 }); m.sin(() => m.torno([[3, 2.2], [3.35, 2.6], [3, 3]], LONA, { x: -0.6, n: 12 }).cil(2.3, 2.3, 0.3, CUERO, { x: -0.6, y: 1.9, n: 9 })); },
  brocha(m) { m.en({ rz: -0.5 }, () => { m.cil(0.75, 1, 5.4, MADERA, { y: 2.8, n: 8 }); metal(m, () => m.bloque(4, 1.8, 2, '#fff', { y: -0.6, r: 0.4 }), HIERRO); m.bloque(3.8, 3.8, 1.8, LONA, { y: -3.2, r: 0.7 }); }); },
  velero(m) { m.cil(0.5, 0.5, 10, MADERA, { n: 6 }); m.en({ z: 0.4 }, () => { const f = new T.Shape(); f.moveTo(0.5, 4.6); f.lineTo(4.6, -3); f.lineTo(0.5, -3); f.closePath(); m.placa(f, 0.7, CREMA, { bisel: 0.2 }); const g = new T.Shape(); g.moveTo(-0.5, 3.4); g.lineTo(-3.2, -3); g.lineTo(-0.5, -3); g.closePath(); m.placa(g, 0.7, LONA, { bisel: 0.2 }); }); },
  foca(m) { m.en({ rz: 0.35 }, () => { m.esfera(1, '#5fb6d8', { sx: 4.6, sy: 2.2, sz: 1.1, n: 11 }); const f = new T.Shape(); f.moveTo(0, 0); f.lineTo(3, 2.6); f.lineTo(3, -2.6); f.closePath(); m.placa(f, 0.7, '#3f93bd', { x: 3.6, bisel: 0.2 }); m.sin(() => m.esfera(0.6, NOCHEO, { x: -2.9, y: 0.5, z: 0.9, n: 6 })); }); },
  tempano(m) { for (const [x, y, r, h, a] of [[0, 0.3, 2, 5, 0.05], [-2.6, -1, 1.4, 3.2, 0.4], [2.5, -1.2, 1.3, 2.8, -0.4]]) m.torno([[0, -h], [r, -h * 0.5], [r, h * 0.4], [0, h]], H, { x, y, rz: a, n: 5 }); },
  carambano(m) { m.cil(4, 4, 1.4, MADERA, { y: 3.6, rz: Math.PI / 2, sx: 0.4, sz: 0.4, sy: 6, n: 7 }); for (const [x, h] of [[-3, 5], [-1, 7.4], [1, 6], [3, 4]]) m.torno([[0, 3.2 - h], [0.95, 2.4], [0.8, 3.2], [0, 3.3]], H, { x, n: 6 }); },
});
export const vistenTuOla = (c) => ({ 'tu-ola': (m) => visteTu(m, c, tuOla(c)), 'camina-ola': (m) => visteTu(m, c, tuOla(c), false) });
