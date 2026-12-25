// La receta de un osito: el oficio pone la ropa y lo que lleva; el cuerpo, la edad, los colores y un detalle hacen que sea otra persona.
const MEDICOS = {
  medicoPinar: { uniforme: '#b5482f', bata: '#fff6e6', filo: '#e3cfae', maletin: '#3f6b4c', porte: [1.16, 1.04, 1.14], cara: { cejas: '#7a5a40', orejas: 'lado', bigote: true }, detalle: (m) => { bigote(m, '#8a6446', 1); bufanda(m, '#2f7f78'); } },
  medicaPiedra: { uniforme: '#7a5aa6', bata: '#fbf3f7', filo: '#dcc9d8', maletin: '#c98a2e', porte: [1.02, 0.9, 1], cara: { cejas: '#b9b2c4', pestanas: true }, detalle: (m) => { lentes(m, '#8d3f56', 6.4); m.hueso = CABEZA; m.esfera(1, '#d9d4e2', { y: 99, z: -8, sx: 9.5, sy: 8, sz: 8.5, n: 20 }); m.pon(new T.SphereGeometry(1, 26, 14, 0, Math.PI * 2, 0, 1.12).scale(31.4, 28, 28.2), '#cfc9da', { y: 71, z: -2.4, rx: -0.34 }); } },
  medicoCosta: { uniforme: '#2f8fc4', bata: '#ffffff', filo: '#cfe2ec', maletin: '#e8793f', porte: [0.84, 1.04, 0.86], cara: { boca: 'abierta', copete: true }, detalle: (m) => { m.hueso = CABEZA; m.en({ y: 84, rx: -0.12 }, () => m.torno([[27.6, -1], [29.4, 0], [29.4, 4.4], [27.4, 5]], '#ffcf4d', { sz: 0.94, n: 34 })); } },
  medicaNieve: { uniforme: '#d9566b', bata: '#e9f1f7', filo: '#b9cddb', maletin: '#3a5f8f', porte: [0.98, 0.98, 1], cara: { pestanas: true, boca: 'abierta', orejas: 'lado' }, detalle: (m) => { bufanda(m, '#3a5f8f'); m.hueso = CABEZA; m.en({ y: 82, z: -2, rx: -0.1 }, () => { m.torno([[27.6, -1], [29.6, 1], [29.4, 8], [27.4, 9]], '#fff6ea', { sz: 0.94, n: 34 }).torno([[27.6, 8], [25, 18], [16, 25], [0, 27.4]], '#d9566b', { sz: 0.94, n: 34 }).esfera(6.4, '#fff6ea', { y: 29, n: 16 }); }); } },
};
for (const [quien, { uniforme: S, bata: B, filo, maletin, porte, cara, detalle }] of Object.entries(MEDICOS)) {
  PORTE[quien] = porte;
  VESTIR[quien] = (m) => {
    base(m, { pantalon: S, bota: '#4a3a3a', suela: '#2b2027', brazos: [{ manga: B, puno: filo, codo: [-28, 34, 6], mano: [-24, 25, 14], cierra: 0.42 }, CUELGA(1, { manga: B, puno: filo })], ...cara }, () => {
      prenda(m, S, 15);
      saco(m, B, { abre: 0.3, y0: 11.4, escote: 30, filo });
      m.torno([[23.4, 10.4], [26.8, 9.6], [27, 11.6], [25, 14]], B, { sz: FONDO + 0.02, n: 34 });
      for (const l of [-1, 1]) correa(m, [[2.4 * l, 50.2], [1.2 * l, 50.6], [0.6 * l, 46.6], [0.3 * l, 39], [0, 33.6]], 1.05, '#34424e', 1.9);
      m.cil(3.1, 3.1, 1.6, '#c9d3da', { y: 31.6, z: enTorso(3)(0, 31.6) + 0.6, rx: Math.PI / 2, n: 18 });
    });
    m.hueso = MANO_D;
    m.tubo([[32, 9, 0.6], [31, 17.6, 2.4], [31, 18, 8], [31, 17.6, 13.6], [32, 9, 15.4]], 1.3, '#5b2a22', { n: 8, tramos: 20 });
    m.bloque(9.4, 11.4, 21, maletin, { x: 33, y: 3.8, z: 8, r: 2 }).bloque(9.8, 1.4, 21.4, '#33241f', { x: 33, y: 6.2, z: 8, r: 0.5 });
    m.sin(() => { m.cil(3.6, 3.6, 0.6, '#fff6ea', { x: 38, y: 3, z: 8, rz: Math.PI / 2, n: 16 }).bloque(0.8, 4.4, 1.3, ROJO, { x: 38.5, y: 3, z: 8, r: 0.1 }).bloque(0.8, 1.3, 4.4, ROJO, { x: 38.5, y: 3, z: 8, r: 0.1 }); });
    m.hueso = CUERPO;
    detalle(m);
  };
}
