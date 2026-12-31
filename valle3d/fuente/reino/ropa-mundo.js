// (651) La ropa del reino: los mismos osos blancos, los mismos gestos y un solo gorro cada quien. Sin capas ni emblemas. Toma el lugar de ../ropa-mundo.js.
import * as T from 'three';
import { mezcla, paso, tope } from './util.js';

const RA = '#35539f', RAO = '#27408a', RV = '#8a2f45', RVO = '#6d2436', RC = '#f3e6c8', RL = '#9a86d6', RLO = '#7d69bd', ACERO = '#aab4c4', BRONCE = '#e2ad45', HOJA = '#4f8a5a', HOJAO = '#376b45', PAJA = '#e8c67c', COBRE = '#c9793f', COBREO = '#9a5629';
/** Una flor del árbol, prendida en la cinta del sombrero. */
const FLORECE = (m, x, y, z) => { m.en({ x, y, z, ry: 0.55 }, () => { for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; m.esfera(1, i % 2 ? '#f79ac4' : '#ffb0d2', { x: Math.cos(a) * 3.4, y: Math.sin(a) * 3.4, z: 0.6, sx: 2.9, sy: 2.9, sz: 1.3, n: 10 }); } m.esfera(1.7, '#ffd873', { z: 1.6, n: 10 }); }); };
/** Las telas propias de un mapa, por su color: [material, cuánto se le nota]. */
export const TELAS = {};
/** Con qué se cose viene de osos.js (COSE), y también las piezas de los trajes de siempre que aquí son otras; devuelve los trajes de quienes viven solo aquí. */
export function vistenMundo({ base, prenda, falda, lentes, bigote, correa, enRopa, anchoTorso, pano, ala, FONDO, CABEZA, SUELTO, ORO }, PIEZAS) {
  /** Una pluma, tumbada hacia atrás. */
  function plumaR(m, x, y, z, color, rz = -0.5) { m.en({ x, y, z, rz, rx: -0.55 }, () => { m.tubo([[0, 0, 0], [1.4, 11, -1.4], [5, 22, -5]], (t) => 0.7 - 0.4 * t, '#fff6e6', { n: 6, tramos: 10 }); m.esfera(1, color, { x: 2.6, y: 14.5, z: -2.8, sx: 4.4, sy: 13, sz: 1.5, rz: -0.24, n: 14 }); }); }
  /** El bonete: una banda y la copa blanda, echada a un lado. */
  function bonetoR(m, copa, banda, pluma, l = 1) {
    m.hueso = CABEZA; m.en({ y: 85, z: -1, rx: -0.08 }, () => { m.torno([[25.6, -1.2], [28, -0.4], [28.2, 5], [26.4, 6]], banda, { sz: 0.92, n: 34 }); m.en({ x: 3.4 * l, y: 4, rz: -0.13 * l }, () => m.torno([[25, 0], [31, 1.4], [34, 5], [33, 9], [27, 12.6], [16, 14.8], [0, 15.6]], copa, { sz: 0.93, n: 36, de: 'algodon' }).esfera(2, ORO, { y: 15.8, n: 10 })); if (pluma) plumaR(m, 27 * l, 6, 8, pluma, -0.42 * l); });
  }
  /** La sobrevesta: dos mitades de tela, delante y detrás, con su filo dorado. */
  function sobrevesta(m, a, b, { bajo = 15 } = {}) {
    for (const g of [0, Math.PI]) for (const [d, h, c] of [[-0.72, 0, a], [0, 0.72, b]]) pano(m, g + d, g + h, () => 48.4, () => bajo, 1.3, g ? (c === a ? b : a) : c, 12, 9);
    for (const g of [0, Math.PI]) { for (const s of [-1, 1]) m.tubo(Array.from({ length: 9 }, (_, i) => enRopa(g + s * 0.72, mezcla(bajo, 48, i / 8), 1.4)), 0.7, ORO, { n: 6, tramos: 18 }); m.tubo(Array.from({ length: 17 }, (_, i) => enRopa(g + mezcla(-0.72, 0.72, i / 16), bajo, 1.4)), 0.7, ORO, { n: 6, tramos: 26 }); }
  }
  /** El cinturón: una banda pegada al cuerpo, con su hebilla. */
  function cintoR(m, color) { const l = [22.2, 22.6, 26.2, 26.6].map((y, i) => [anchoTorso(y) + (i % 3 ? 2.9 : 1.2), y]); m.torno(l, color, { sz: FONDO + 0.02, n: 36 }); const p = enRopa(0, 24.4, 1.3); m.bloque(5.4, 4.6, 1, ORO, { x: p[0], y: p[1], z: p[2], r: 0.5 }).bloque(2.8, 2.2, 1.2, color, { x: p[0], y: p[1], z: p[2] + 0.1, r: 0.3 }); }
  /** El gorro del mensajero: copa alta, el ala doblada atrás y en punta hacia delante, con su pluma. */
  function gorroDePico(m, copa, ala_, pluma) {
    m.hueso = CABEZA; m.en({ y: 85, z: -1, rx: -0.1 }, () => {
      m.torno([[25.4, -1], [26, 2], [24.4, 10], [19, 18], [10, 23], [0, 24.4]], copa, { sz: 0.93, n: 32 });
      const g = new T.LatheGeometry([[25.6, -1.6], [27.6, -1.8], [28.4, 0], [27.4, 1.4], [25.6, 0.6]].map(([a, b]) => new T.Vector2(a, b)), 44), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), f = Math.max(0, z / 28) ** 3, d = Math.max(0, -z / 28), u = p.getY(i) > -1.7 && Math.hypot(x, z) > 27 ? 1 : 0.35; p.setXYZ(i, x * (1 - 0.42 * f), p.getY(i) + u * d * 11 - f * 1.4, z * (1 + 0.52 * f)); }
      g.computeVertexNormals(); m.pon(g, ala_, { sz: 0.93 }); if (pluma) plumaR(m, 25, 7, 3, pluma, -0.42);
    });
  }
  /** El cuello de puntas, con un cascabel en cada una. */
  function cuelloDePuntas(m, a, b, n = 10) { m.torno([[13, 45.6], [19.6, 45.2], [19.4, 48], [12, 52]], a, { sz: 0.95, n: 28 }); for (let i = 0; i < n; i++) { const g = ((i + 0.5) / n) * 2 * Math.PI, w = Math.PI / n; pano(m, g - w, g + w, () => 47.4, (q) => 47 - 9.5 * (1 - Math.abs(q - g) / w), 2.2, i % 2 ? b : a, 6, 3); const p = enRopa(g, 37.4, 3); m.esfera(1.7, ORO, { x: p[0], y: p[1], z: p[2], n: 9 }); } }
  // (653) Los del pueblo: la panadera, con su cinta y su cuello dorado; el globero y el músico, con bonete; el cartero, con sobrevesta y gorro de pluma; el carpintero, con el mismo gorro sin ella.
  Object.assign(PIEZAS.panadera, {
    cinta: (m) => m.torno([[28, 1.6], [29, 2.2], [29, 6.4], [28, 7]], RA, { sz: 0.92, n: 32 }),
    cuello: (m) => m.torno([[13, 44.6], [19, 45], [18.6, 48], [12, 52]], ORO, { sz: 0.95, n: 26 }),
  });
  PIEZAS.globero.gorro = (m) => bonetoR(m, RV, BRONCE, '#fff6e6');
  // (656) Lo vino del músico va con el tono de siempre de su chaqueta (tintes.js lo vuelve vino): así cambia con la ropa que escoge la familia.
  Object.assign(PIEZAS.musico, { mangas: ['#2a3263', RA], pecho: (m) => sobrevesta(m, '#2a3263', RA, { bajo: 14 }), cuello: (m) => cuelloDePuntas(m, BRONCE, RC), gorro: (m) => bonetoR(m, RA, BRONCE, '#c9bdf0') });
  PIEZAS.carpintero.gorro = (m) => gorroDePico(m, RA, RAO); // el lápiz queda metido en el doblez
  Object.assign(PIEZAS.cartero, { pecho: (m) => sobrevesta(m, RA, RC), gorro: (m) => gorroDePico(m, RAO, RV, BRONCE) });
  return {
    /** Quien cuida la puerta de abajo: sobrevesta, casco de ala y su vara con el farol. Vive solo en el reino. */
    guarda(m) {
      const B = { manga: ACERO, puno: '#7b8596' };
      base(m, { orejas: 'ala', bigote: true, cejas: '#a9a2b4', pantalon: '#4a5168', bota: '#5a4030', brazos: [B, { ...B, codo: [28, 35, 7], agarra: { p: [33, 42, 18], eje: [0, 1, 0] }, dedos: [-1, 0, 0.2], palma: [0, 0, -1] }] }, () => { prenda(m, ACERO, 14); sobrevesta(m, RA, RV); cintoR(m, '#6b4028'); });
      bigote(m, '#cfc8d6', 1); m.hueso = CABEZA;
      m.en({ y: 84.6, z: -1, rx: -0.07 }, () => { ala(m, ACERO, { r0: 24, r1: 33.5, sz: 0.94, grueso: 2, alza: (_a, v) => -v * 4.4 }); m.torno([[24.8, 0], [25.4, 2], [24.6, 9], [20, 15.6], [11, 19.4], [0, 20.4]], ACERO, { sz: 0.94, n: 34 }).torno([[25.4, 1], [26.4, 2], [26.2, 4.6], [25, 5.4]], ORO, { sz: 0.94, n: 34 }).esfera(2.4, ORO, { y: 21, n: 10 }); });
      m.hueso = SUELTO; m.cil(1.5, 1.5, 104, '#7a5236', { x: 33, y: 52, z: 18, n: 8 }).tubo([[33, 103, 18], [35, 109, 18], [41, 111, 18], [45, 107, 18], [45, 103, 18]], 1.1, '#3a2a2a', { n: 6, tramos: 14 });
      m.torno([[0, 12], [2, 11], [7.4, 6.4], [7.6, 5], [0, 5]], RAO, { x: 45, y: 91, z: 18, n: 8 }).cil(5, 5, 11, ['#ffb648', '#fff0b8'], { x: 45, y: 90.4, z: 18, n: 12 }).cil(6.6, 6, 2, '#3a2a2a', { x: 45, y: 84, z: 18, n: 8 });
    },
    /** Quien ordena la torre de los libros: vestido largo, manguitos y una pila en los brazos. Vive solo en el reino. */
    bibliotecaria(m) {
      base(m, { cola: false, pestanas: true, bota: RVO, cejas: '#d2ab8c', brazos: [-1, 1].map((l) => ({ manga: RL, puno: RC, codo: [28 * l, 31, 9], mano: [17 * l, 20, 24], dedos: [-0.6 * l, -0.1, 0.8], palma: [0, 1, 0], cierra: 0.3 })) }, () => {
        prenda(m, RL, 24); falda(m, RL, { r: 30, capas: [[8.4, 2.4, ORO], [13, 1.4, RC]] }); m.torno([[12, 44.6], [18.8, 45], [18.4, 48.4], [12, 52]], RC, { sz: 0.95, n: 26 });
        m.hueso = SUELTO; const L = [[RAO, 27, 0.06], [RV, 24, -0.09], ['#3d7a5a', 25.4, 0.03], [ORO, 21.6, -0.05]]; L.forEach(([c, w, g], i) => m.en({ y: 23.4 + i * 5.6, z: 25.4, ry: g }, () => m.bloque(w, 5.2, 16, c, { r: 1 }).bloque(w - 2.2, 3.6, 16.4, '#fff6e0', { x: 1.6, r: 0.4 })));
      });
      lentes(m, '#7a5a2a', 7); bonetoR(m, RLO, ORO, null, -1);
    },
    /** Quien hierra y arregla el rastrillo: mandil de cuero, pañuelo y martillo. Vive solo en el reino. */
    herrera(m) {
      const B = { manga: '#c9a878', largo: 0.5 };
      base(m, { orejas: 'lado', pestanas: true, boca: 'abierta', cejas: false, pantalon: '#4a5168', bota: '#4a3226', brazos: [B, { ...B, codo: [28, 35, 7], agarra: { p: [32, 44, 18], eje: [0.25, 1, 0] }, dedos: [-1, 0, 0.2], palma: [0, 0, -1] }] }, () => { prenda(m, '#c9a878', 14); pano(m, -1.2, 1.2, (a) => mezcla(44.5, 29.6, paso(0.46, 0.76, Math.abs(a))), (a) => 12.4 + 5 * tope((Math.abs(a) - 0.7) / 0.5) ** 2, 1.4, '#7d4e30', 40, 9); correa(m, [[-3.05, 29.4], [-2, 29.2], [-1, 29.2], [0, 29], [1, 29.2], [2, 29.2], [3.05, 29.4]], 1.6, '#5a3522', 1.4); for (const l of [-1, 1]) correa(m, [[0.46 * l, 43.6], [0.62 * l, 47.4], [1.4 * l, 50.8], [2.4 * l, 50.6]], 1.4, '#5a3522', 0.9); });
      m.hueso = CABEZA; m.en({ y: 82.6, z: -0.8, rx: -0.12 }, () => m.torno([[27, -1], [28.6, 0.4], [28.2, 7], [26, 12.6], [21, 17.6], [12, 21.2], [0, 22.2]], RV, { sz: 0.93, n: 34 }).torno([[28.4, -0.6], [29.6, 0.6], [29.4, 3.4], [28.2, 4.4]], RVO, { sz: 0.93, n: 34 }));
      m.hueso = SUELTO; m.en({ x: 32, y: 44, z: 18, rz: -0.25 }, () => m.cil(1.5, 1.7, 34, '#8a5a34', { y: 8, n: 8 }).bloque(17, 9, 9, '#6f7a8c', { y: 26, r: 1.4 }).bloque(3, 9.8, 9.8, ACERO, { x: 7.6, y: 26, r: 0.8 }));
    },
    /** Quien cuida el árbol del arco: sombrero ancho con su flor, delantal verde y la regadera. Vive solo en el reino. */
    jardinera(m) {
      const B = { manga: RC, largo: 0.62 };
      base(m, { orejas: 'ala', pestanas: true, cejas: '#d2ab8c', pantalon: '#6b5a86', bota: '#4a3226', brazos: [{ ...B, codo: [-27, 34, 5], mano: [-22, 24, 12.5], dedos: [0.5, -0.6, 0.5], palma: [0.4, 0, -0.9], cierra: 0.3 }, { ...B, codo: [32, 38, 1], agarra: { p: [36, 36.4, 14], eje: [0, 0.1, 1] }, dedos: [0.2, -1, 0.2], palma: [-1, 0, 0] }] }, () => {
        prenda(m, RC, 14); pano(m, -1.25, 1.25, (a) => mezcla(45, 29.6, paso(0.44, 0.74, Math.abs(a))), (a) => 12.4 + 5 * tope((Math.abs(a) - 0.75) / 0.5) ** 2, 1.4, HOJA, 40, 9); correa(m, [[-3.14, 29.2], [-2, 29.2], [-1, 29.2], [0, 29], [1, 29.2], [2, 29.2], [3.14, 29.2]], 1.6, HOJAO, 1.4);
        for (const l of [-1, 1]) correa(m, [[0.42 * l, 44], [0.62 * l, 47.4], [1.4 * l, 50.8], [2.3 * l, 50.2], [2.7 * l, 45], [3.02 * l, 37], [3.3 * l, 29.6]], 1.4, HOJAO, 0.9);
        pano(m, -0.42, 0.42, () => 26, () => 17.4, 2.6, HOJAO, 12, 5); // el bolsillo
      });
      m.hueso = CABEZA;
      m.en({ y: 84.4, z: -1, rx: -0.09 }, () => { ala(m, PAJA, { r0: 24, r1: 38, sz: 0.94, grueso: 1.9, alza: (_a, v) => -v * 3.4 }); m.torno([[25, 0], [25.6, 2], [24.4, 9], [19.6, 14.6], [10, 17.4], [0, 18]], PAJA, { sz: 0.94, n: 34 }).torno([[25.6, 1], [26.5, 2], [26.1, 5.4], [25, 6.2]], HOJAO, { sz: 0.94, n: 34 }); FLORECE(m, 14, 5.6, 21.4); });
      m.hueso = SUELTO; m.en({ x: 36, y: 36.4, z: 14 }, () => {
        m.torno([[0, -21], [8.4, -21], [9, -19.4], [8.2, -7.4], [7.2, -6.4], [0, -6.4]], COBRE, { n: 22 }).torno([[8.3, -9.6], [9, -9], [8.7, -7.8], [8, -7.2]], COBREO, { n: 22 });
        m.tubo([[0, -8, -6.6], [0, -1.4, -6.4], [0, 0, -2.6], [0, 0, 3], [0, -1.6, 6.2], [0, -8, 6.4]], 1.3, COBREO, { n: 8, tramos: 20 });
        m.tubo([[0, -17, 8], [0, -13.6, 15], [0, -6.6, 21]], (t) => 2.3 - 0.9 * t, COBRE, { n: 9, tramos: 12 }).torno([[1.4, 0], [4.4, 3.2], [4.2, 4.2], [0, 4.2]], COBREO, { y: -7, z: 20.6, rx: 0.8, n: 14 });
      });
    },
  };
}
