// (562) La ropa de la aeronauta: gorro de cuero con sus gafas en la frente, chaqueta con cuello de borrega y bufanda. `osos.js` presta sus
// herramientas, y aquí solo se cose.
import * as T from 'three';
export const vistenAeronauta = ({ base, prenda, bufanda, boton, correa, enTorso, anchoTorso, FONDO, CABEZA }) => ({
  aeronauta(m) {
    const C = '#9a5a30', O = '#6d3c20', L = '#fff1d6', B = { manga: C, puno: L };
    base(m, { orejas: 'lado', pestanas: true, boca: 'abierta', pantalon: '#4a6a80', bota: '#5a3522', brazos: [B, B] }, () => {
      prenda(m, C, 15);
      // El borde de borrega, el cinturón y la fila de botones.
      m.torno([[anchoTorso(15) + 0.4, 13], [anchoTorso(15) + 3.4, 13.6], [anchoTorso(16) + 3.6, 16], [anchoTorso(17) + 1, 17.4]], L, { sz: FONDO + 0.02, n: 34 });
      correa(m, Array.from({ length: 9 }, (_, i) => [-3.1 + (i * 6.2) / 8, 24]), 1.7, O, 1);
      m.sin(() => { m.bloque(6.4, 5, 1.4, '#ffce5a', { y: 24, z: enTorso()(0, 24) + 1.6, r: 0.6 }).bloque(3.4, 2.4, 1.6, O, { y: 24, z: enTorso()(0, 24) + 1.7, r: 0.4 }); for (const y of [31, 37]) boton(m, 0, y, 1.3, '#ffce5a', 1); });
      m.torno([[13, 44], [21, 44.4], [22.6, 46.6], [20.8, 49], [13, 50]], L, { sz: 0.96, n: 30 });
      bufanda(m, '#e0503a');
    });
    m.hueso = CABEZA;
    m.en({ y: 81.5, z: -1.4, rx: -0.2 }, () => {
      m.torno([[26, -2.6], [29.4, -1.8], [30, 1], [29.6, 6], [28.2, 11], [25.4, 15.6], [20.6, 19.6], [14, 22.4], [7, 23.8], [0, 24.2]], C, { sz: 0.93, n: 40 });
      // La costura de borrega en la orilla y la que cruza de adelante hacia atrás.
      m.torno([[28.6, -3.4], [30.8, -2.4], [31, -0.2], [29.6, 0.6]], L, { sz: 0.93, n: 40 });
      m.tubo(Array.from({ length: 17 }, (_, i) => { const a = -1.36 + (i * 2.72) / 16; return [0, 24.6 * Math.cos(a) ** 0.72, 28.4 * 0.93 * Math.sin(a)]; }), 0.9, O, { n: 7, tramos: 40 });
      // Las gafas, subidas a la frente.
      m.torno([[29.4, 4.4], [31, 5], [30.6, 8], [28.6, 8.6]], O, { sz: 0.93, n: 40 });
      for (const s of [-1, 1]) m.en({ x: s * 9.4, y: 8.4, z: 26.6, rx: -0.3, ry: s * 0.34 }, () => {
        m.cil(7.6, 7.2, 3.4, O, { rx: Math.PI / 2, n: 26 }).pon(new T.TorusGeometry(6.8, 1.5, 10, 30), '#ffce5a', { z: 1.7 });
        m.pon(new T.SphereGeometry(6.2, 22, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#8fd8e2', { rx: Math.PI / 2, z: 1.3, sy: 0.34 }).sin(() => m.esfera(1, '#ffffff', { x: -2.2, y: 2.2, z: 3, sx: 1.5, sy: 1.1, sz: 0.4, n: 10 }));
      });
      m.bloque(4, 2.2, 2, O, { y: 8.6, z: 28.6, r: 0.8 });
    });
  },
});
