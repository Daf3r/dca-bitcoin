// (633) La ropa de los once vecinos que llegan con las etapas. `osos.js` presta sus herramientas y su esqueleto: aquí solo está lo que lleva puesto cada uno y lo que tiene en la mano,
// cosido a ella, así que la sigue siempre. Se revisan con `node vueltas.mjs --cuerpo <hoja.png> costurera heladera …`.
import * as T from 'three';
import { mezcla, paso, semilla, tope } from './util.js';

export const vistenVecinos = ({ base: cose, prenda, falda, pano, tela, saco, sombrero, gorra, lentes, bigote, correa, boton, flor, enRopa, enTorso, anchoTorso, FONDO, CUERPO, CABEZA, SUELTO, MANO_D, ala, rayada, peto, PELO, OREJA, HOCICO, NARIZ, RUBOR, ROJO, ORO, reparte }) => {
  let cual = '';
  const base = (m, o, ropa) => { REPOSO[cual] = o.brazos.map((b, i) => sostiene(b, i ? 1 : -1, OCUPADAS[cual].includes(i))); cose(m, o, ropa); };
  /** El brazo que lleva algo en alto y el que cuelga con algo en la mano. */
  const ALZA = (l, o = {}) => ({ codo: [28 * l, 37, 6], agarra: { p: [30.5 * l, 43, 20], eje: [0, 1, 0] }, ...o });
  const CUELGA = (l, o = {}) => ({ codo: [27.5 * l, 32, 2], agarra: { p: [31 * l, 18, 8], eje: [0, 0.05, 1] }, dedos: [0.05 * l, -1, 0], palma: [-1 * l, 0, 0], ...o });
  /** Las dos manos por debajo de algo que va delante, como la canasta de la panadera. */
  const LLEVA = (l, o = {}) => ({ codo: [28 * l, 32, 8], mano: [24.5 * l, 21.5, 16], dedos: [-0.35 * l, -0.1, 0.93], palma: [-0.9 * l, 0.45, 0], cierra: 0.42, ...o });
  const canasta = (m) => m.torno([[12, 23], [18, 24], [21, 33], [21.8, 34], [20, 34.4], [0, 32]], (x, y, z) => ((Math.floor(Math.atan2(z, x) * 5) + Math.floor(y / 3.2)) % 2 ? '#c98a45' : '#a86a2f'), { y: -8, z: 23, sz: 0.62, n: 40 });
  const delantal = (m, D, cinta, baja = 13.4) => {
    pano(m, -1.3, 1.3, (a) => mezcla(45.5, 29.6, paso(0.5, 0.74, Math.abs(a))), (a) => baja + 5 * tope((Math.abs(a) - 0.8) / 0.5) ** 2, 1, D, 40, 9);
    correa(m, [[-3.05, 29.4], [-2, 29.2], [-1, 29.2], [0, 29], [1, 29.2], [2, 29.2], [3.05, 29.4]], 1.5, cinta, 1);
    for (const l of [-1, 1]) correa(m, [[0.5 * l, 44.6], [0.62 * l, 47.6], [1.4 * l, 50.8], [2.4 * l, 50.6]], 1.4, cinta, 0.8);
    m.esfera(2.6, cinta, { y: 29.4, z: -24.8, sz: 0.8, n: 12 });
  };
  const cuello = (m, c) => m.torno([[13, 44.5], [19.4, 45], [19, 48], [12, 52]], c, { sz: 0.95, n: 26 });
  const cinta = (m, color) => { // una diadema de tela con su lazo
    m.hueso = CABEZA;
    m.tubo(Array.from({ length: 21 }, (_, i) => { const a = mezcla(-1.12, 1.12, i / 20); return [31 * Math.sin(a), 71 + 27.4 * Math.cos(a), 5]; }), 2.1, color, { n: 8, tramos: 40 });
  };

  const NUEVOS = {
    /** La costurera: vestido lila, la cinta de medir al cuello, lentes y su rollo de tela. */
    costurera(m) {
      const V = '#8f6bb8', C = '#fff1dc';
      base(m, { cola: false, pestanas: true, bota: '#5b3a6e', brazos: [-1, 1].map((l) => LLEVA(l, { manga: V, puno: C, largo: 0.62, codo: [27.5 * l, 31, 9], mano: [17 * l, 24, 21], dedos: [-0.6 * l, 0.1, 0.8], palma: [-0.4 * l, 0.9, 0.1] })) }, () => {
        prenda(m, V, 26);
        falda(m, V, { r: 29.5, capas: [[8.6, 2, C], [12.4, 1.3, '#c3a4e0'], [29.4, 2.4, '#6c4a94']] });
        cuello(m, C);
        // La cinta de medir, con sus rayitas.
        for (const l of [-1, 1]) correa(m, [[2.3 * l, 50.4], [1.2 * l, 50.6], [0.72 * l, 47.4], [0.5 * l, 41], [0.44 * l, 34.4]], 1.5, '#ffcf4d', 1.2);
        m.sin(() => { for (const l of [-1, 1]) for (let i = 0; i < 4; i++) { const [x, y, z] = enRopa(l * mezcla(0.45, 0.56, i / 3), 35.6 + i * 3, 2.7); m.bloque(2.2, 0.55, 0.5, '#8a5a1c', { x, y, z, r: 0.1 }); } });
        m.hueso = SUELTO;
        m.cil(5.4, 5.4, 33, '#f58aa2', { y: 27.6, z: 29.5, rz: Math.PI / 2, n: 22 }).cil(2, 2, 35, '#e9dcc4', { y: 27.6, z: 29.5, rz: Math.PI / 2, n: 14 });
        m.sin(() => { for (const x of [-13, -6.5, 0, 6.5, 13]) for (let i = 0; i < 5; i++) { const a = i * 1.257 + x; m.esfera(0.95, '#fff6e6', { x, y: 27.6 + Math.sin(a) * 5.3, z: 29.5 + Math.cos(a) * 5.3, n: 7 }); } });
        m.hueso = CUERPO;
      });
      cinta(m, '#f58aa2');
      m.en({ x: -15, y: 94.5, z: 8, rz: 0.4, rx: -0.3 }, () => { for (const l of [-1, 1]) m.esfera(1, '#f58aa2', { x: 6 * l, y: 1, sx: 6, sy: 4.6, sz: 2.8, rz: 0.35 * l, n: 14 }); m.esfera(2.7, '#e4708c', { z: 1.6, n: 12 }); });
      lentes(m, '#6c4a94', 6.6);
    },
    /** El relojero: viejito, alto y flaco; chaleco de paño, corbatín, bombín y su reloj de cadena. */
    relojero(m) {
      const CAM = '#f4ecdc', CH = '#6b4a34';
      base(m, { orejas: 'ala', bigote: true, cejas: '#a9a2b4', pantalon: '#3f4654', bota: '#2b2027', canaMas: 5, brazos: [{ manga: CAM, puno: '#d9ccb2', codo: [-28, 32, 4], mano: [-21, 24, 15], dedos: [0.6, -0.5, 0.5], palma: [0.5, 0, -0.9], cierra: 0.42 }, ALZA(1, { manga: CAM, puno: '#d9ccb2' })] }, () => {
        prenda(m, CAM, 15);
        saco(m, CH, { abre: 0.2, y0: 14.6, escote: 34, filo: '#4d3323' });
        for (const y of [19, 25, 31]) boton(m, 0, y, 1.3, ORO, 0.3);
        m.esfera(1, '#c4392e', { x: -4, y: 47.6, z: 17, sx: 4.4, sy: 3, sz: 1.8, n: 12 }).esfera(1, '#c4392e', { x: 4, y: 47.6, z: 17, sx: 4.4, sy: 3, sz: 1.8, n: 12 }).esfera(1.6, '#8f2620', { y: 47.6, z: 18.4, n: 10 });
        // La cadena, del bolsillo del chaleco a la mano.
        m.hueso = MANO_D;
        m.cil(1, 1, 7, ORO, { x: 30.5, y: 47.6, z: 20, n: 8 }).cil(8.2, 8.2, 2.8, ORO, { x: 30.5, y: 58.4, z: 20.4, rx: Math.PI / 2, n: 28 });
        m.sin(() => { m.cil(6.8, 6.8, 0.6, '#fffaf0', { x: 30.5, y: 58.4, z: 22, rx: Math.PI / 2, n: 26 }).bloque(0.9, 5, 0.5, '#2b2027', { x: 30.5, y: 60.6, z: 22.6, r: 0.2 }).bloque(3.8, 0.9, 0.5, '#2b2027', { x: 32, y: 58.4, z: 22.6, r: 0.2 }).esfera(0.9, ROJO, { x: 30.5, y: 58.4, z: 22.8, n: 8 }); });
        m.hueso = CUERPO;
      });
      bigote(m, '#e2dce6', 1.15);
      lentes(m, '#b88a2e', 6);
      m.hueso = CABEZA;
      m.en({ y: 86, z: -1, rx: -0.07 }, () => {
        ala(m, '#33303a', { r0: 14, r1: 32.5, sz: 0.92, grueso: 2.4, alza: (a, v) => v * v * (3.4 * Math.sin(a) ** 2 - 0.6) });
        m.torno([[23.8, 0], [24.4, 1], [24.6, 8], [22.6, 14], [18, 18.4], [11, 21], [0, 21.8]], '#3d3945', { sz: 0.92, n: 34 }).torno([[24.7, 0.8], [25.6, 1.6], [25.5, 6], [24.6, 6.8]], '#a33a34', { sz: 0.92, n: 34 });
      });
    },
    /** El carpintero: grande y fuerte, de overol, con su lápiz en la gorra y el mazo. */
    carpintero(m) {
      const CAM = '#e9a13b', OV = '#3f6d8f';
      base(m, { orejas: 'lado', cejas: '#b98a66', pantalon: OV, bota: '#7a4526', boca: 'abierta', brazos: [{ manga: CAM, puno: '#c97f22', largo: 0.62, codo: [-28, 32, 4], mano: [-25, 22, 11], cierra: 0.42 }, ALZA(1, { manga: CAM, puno: '#c97f22', largo: 0.62, codo: [30, 34, 5], agarra: { p: [36, 41, 18], eje: [0.26, 1, 0] } })] }, () => {
        rayada(m, [CAM, '#c65f2a'], 4);
        peto(m, OV);
        m.sin(() => tela(m, reparte(-6.5, 6.5, 6), () => 36, (x) => 29 + 0.03 * x * x, enTorso(), 1.6, '#345a77'));
        m.bloque(1.2, 8, 1.2, '#c98a45', { x: -3.4, y: 37, z: enTorso(2)(-3, 37) + 0.8, r: 0.2 }).bloque(1.2, 7, 1.2, '#dfe6ea', { x: 2.6, y: 36.6, z: enTorso(2)(3, 37) + 0.8, r: 0.2 });
        m.hueso = MANO_D;
        m.en({ x: 36, y: 41, z: 18, rz: -0.254 }, () => {
          m.cil(1.7, 1.9, 32, '#c98a45', { y: 4, n: 12 }).cil(6, 6, 15, '#a8622e', { y: 20, rz: Math.PI / 2, n: 22 });
          for (const l of [-1, 1]) m.cil(6.3, 6.3, 1.6, '#7a4322', { x: 6.2 * l, y: 20, rz: Math.PI / 2, n: 22 });
        });
        m.hueso = CUERPO;
      });
      gorra(m, { copa: '#d8552f', banda: '#a83c22', vis: '#a83c22', alto: 23 });
      m.cil(1.1, 1.1, 15, '#ffcf4d', { x: 27.6, y: 88, z: 7, rx: 1.35, n: 8 }).cil(0.2, 1.1, 2.6, '#f3dcb4', { x: 27.6, y: 86.2, z: 15.4, rx: 1.35, n: 8 });
    },
    /** La de los helados: uniforme de menta a rayas, gorro de barquito y un cono de dos bolas. */
    heladera(m) {
      const R = { rayas: ['#fffaf0', '#7ed0bd'], vueltas: 3, manga: '#fffaf0', largo: 0.6 };
      base(m, { pestanas: true, boca: 'abierta', orejas: 'lado', pantalon: '#e9738c', bota: '#fff1dc', suela: '#e9738c', brazos: [{ ...R, codo: [-28, 33, 4], mano: [-22, 24, 14], cierra: 0.42 }, ALZA(1, R)] }, () => {
        rayada(m, ['#fffaf0', '#7ed0bd'], 3.4);
        delantal(m, '#ffd1dc', '#e9738c', 15);
        m.esfera(1, '#e9738c', { x: -3.8, y: 47.8, z: 17, sx: 4, sy: 2.7, sz: 1.7, n: 12 }).esfera(1, '#e9738c', { x: 3.8, y: 47.8, z: 17, sx: 4, sy: 2.7, sz: 1.7, n: 12 });
        m.hueso = MANO_D;
        m.torno([[0, 36], [1.6, 36.4], [6.6, 53], [6.9, 54.6], [0, 54.6]], (x, y, z) => ((Math.floor(Math.atan2(z, x - 0) * 3 + y * 0.45) + Math.floor(Math.atan2(z, x) * 3 - y * 0.45)) % 2 ? '#e0a457' : '#c98538'), { x: 30.5, z: 20, n: 24 });
        m.esfera(8, '#ffb3c7', { x: 30.5, y: 58.4, z: 20, n: 20 }).esfera(7, '#fff3d6', { x: 30.2, y: 68.4, z: 20, n: 20 }).esfera(2, ROJO, { x: 30.4, y: 76, z: 20, n: 12 });
        m.hueso = CUERPO;
      });
      m.hueso = CABEZA;
      m.en({ y: 88.5, z: -1, rx: -0.12, rz: 0.1 }, () => {
        m.torno([[17, -1], [21.4, 0], [22.8, 9.4], [21.8, 10.4], [17, 8]], '#fffaf0', { sz: 0.72, n: 36 }).torno([[0, 15.6], [6, 14.6], [14, 9], [18, 4], [16, 0]].reverse(), '#fffaf0', { sz: 0.62, n: 30 });
        m.torno([[21.9, 3], [22.9, 3.6], [23.2, 6.4], [22.6, 7]], '#e9738c', { sz: 0.72, n: 36 });
      });
    },
    /** La florista: vestido coral, delantal verde, sombrero de palma con flores y la canasta llena. */
    florista(m) {
      const V = '#ef7a5f';
      base(m, { orejas: 'ala', cola: false, pestanas: true, bota: '#8a4a32', brazos: [-1, 1].map((l) => LLEVA(l, { manga: V, puno: '#fff1dc', largo: 0.45 })) }, () => {
        prenda(m, V, 26);
        falda(m, V, { r: 28.5, capas: [[8.4, 2, '#fff1dc'], [12, 1.4, '#ffc58f']] });
        cuello(m, '#fff1dc');
        m.hueso = SUELTO;
        canasta(m);
        const az = semilla(5), P = ['#ff93c4', '#ffd86b', '#fff6ea', '#f0574a', '#b98ae0'];
        for (let i = 0; i < 15; i++) { const x = -15 + (i % 5) * 7.4 + (az() - 0.5) * 2.4, f = Math.floor(i / 5); m.en({ x, y: 27.5 + f * 4.4 + az() * 2.4, z: 32 - f * 5.4, rx: -0.5 + f * 0.15, s: 1.15 }, () => flor(m, 3.6, P[(i * 2 + f) % 5], '#ffce5a')); }
        for (let i = 0; i < 12; i++) m.esfera(1, i % 2 ? '#3f8f5a' : '#5aa86a', { x: -16 + i * 2.9, y: 26.4 + (i % 3) * 3, z: 24 + (i % 2) * 7, sx: 4.4, sy: 2, sz: 2.6, rz: i, n: 10 });
        m.hueso = CUERPO;
      });
      sombrero(m, { ala: '#f0d795', copa: '#f7e4b0', cinta: '#3f8f5a', r1: 42, alto: 17, alza: (a, v) => -v * v * 2.4 + Math.sin(a * 4) * 0.7 * v });
      m.hueso = CABEZA;
      [[-15, '#ff93c4', -0.7], [-6, '#ffd86b', -0.26], [4, '#f0574a', 0.18]].forEach(([x, c, a]) => m.en({ x, y: 93.4, z: 21.6 - Math.abs(x) * 0.22, ry: a, rx: -0.2 }, () => flor(m, 3.7, c, '#fff0c0')));
    },
    /** La doctora: bata blanca, estetoscopio y su maletín. */
    doctora(m) {
      const B = '#f7f8fa', S = '#1f8f8c';
      base(m, { pestanas: true, copete: true, pantalon: S, bota: '#e9eef2', suela: '#b9c6cf', brazos: [{ manga: B, puno: '#dfe7ec', codo: [-28, 34, 6], mano: [-24, 25, 14], cierra: 0.42 }, CUELGA(1, { manga: B, puno: '#dfe7ec' })] }, () => {
        prenda(m, S, 15);
        saco(m, B, { abre: 0.3, y0: 11.4, escote: 30, filo: '#cfd9e0' });
        m.torno([[23.4, 10.4], [26.8, 9.6], [27, 11.6], [25, 14]], B, { sz: FONDO + 0.02, n: 34 });
        for (const l of [-1, 1]) correa(m, [[2.4 * l, 50.2], [1.2 * l, 50.6], [0.6 * l, 46.6], [0.3 * l, 39], [0, 33.6]], 1.05, '#34424e', 1.9);
        m.cil(3.1, 3.1, 1.6, '#c9d3da', { y: 31.6, z: enTorso(3)(0, 31.6) + 0.6, rx: Math.PI / 2, n: 18 });
        m.sin(() => { const Q = enTorso(2); m.bloque(7.4, 6, 0.8, '#e6edf1', { x: -13, y: 21, z: Q(-13, 21) + 0.4, ry: -0.62, r: 0.3 }).bloque(4.4, 1.3, 0.6, ROJO, { x: -13.2, y: 22, z: Q(-13, 22) + 1.1, ry: -0.62, r: 0.2 }).bloque(1.3, 4.4, 0.6, ROJO, { x: -13.2, y: 22, z: Q(-13, 22) + 1.1, ry: -0.62, r: 0.2 }); });
      });
      m.hueso = MANO_D;
      m.tubo([[32, 9, 0.6], [31, 17.6, 2.4], [31, 18, 8], [31, 17.6, 13.6], [32, 9, 15.4]], 1.3, '#5b2a22', { n: 8, tramos: 20 });
      m.bloque(9.4, 11.4, 21, '#a8432f', { x: 33, y: 3.8, z: 8, r: 2 }).bloque(9.8, 1.4, 21.4, '#7d2c20', { x: 33, y: 6.2, z: 8, r: 0.5 });
      m.sin(() => { m.cil(3.6, 3.6, 0.6, '#fff6ea', { x: 38, y: 3, z: 8, rz: Math.PI / 2, n: 16 }).bloque(0.8, 4.4, 1.3, ROJO, { x: 38.5, y: 3, z: 8, r: 0.1 }).bloque(0.8, 1.3, 4.4, ROJO, { x: 38.5, y: 3, z: 8, r: 0.1 }); });
    },
    /** Los gemelos: la misma camiseta; ella, con su lazo; él, con la pelota. */
    gemelo(m) { gemelos(m, 'el'); },
    gemela(m) { gemelos(m, 'ella'); },
    /** La bombera: casco, chaqueta con franjas que brillan y su balde. */
    bombera(m) {
      const J = '#2f3b52', F = '#ffd24a';
      base(m, { orejas: 'lado', pestanas: true, pantalon: J, bota: '#23262e', suela: '#c98a45', canaMas: 6, brazos: [{ manga: J, puno: F, codo: [-28, 34, 5], mano: [-24, 25, 14], cierra: 0.42 }, CUELGA(1, { manga: J, puno: F })] }, () => {
        prenda(m, J, 12);
        for (const y of [17, 31]) m.torno([[anchoTorso(y) + 1.8, y], [anchoTorso(y + 1.6) + 2.7, y + 0.6], [anchoTorso(y + 3) + 2.7, y + 3.2], [anchoTorso(y + 3.8) + 1.8, y + 3.8]], F, { sz: FONDO + 0.02, n: 34 });
        m.torno([[13, 44.5], [19.6, 45], [19.4, 49], [12, 52]], '#d8432f', { sz: 0.95, n: 26 });
        m.tubo(Array.from({ length: 12 }, (_, i) => { const y = mezcla(14.6, 43.4, i / 11); return [0, y, enTorso()(0, y) + 1]; }), 1, '#e8edf1', { n: 7, tramos: 24 });
      });
      m.hueso = CABEZA;
      m.en({ y: 85, z: -1, rx: -0.08 }, () => {
        ala(m, '#c4321f', { r0: 15, r1: 34, sz: 1, grueso: 2.6, alza: (a, v) => -v * v * (1 + 4.4 * Math.max(0, -Math.cos(a))) });
        m.torno([[25, -0.4], [25.4, 1], [25, 9], [21.6, 15.6], [14, 20.4], [0, 22.4]], '#dc4028', { sz: 0.95, n: 34 });
        for (const a of [0, Math.PI / 3, -Math.PI / 3]) m.tubo(Array.from({ length: 13 }, (_, i) => { const t = mezcla(-1.45, 1.45, i / 12); return [Math.sin(t) * 25.6 * Math.sin(a + 1.5708), 1 + Math.cos(t) * 21.8, Math.sin(t) * 24.4 * Math.cos(a + 1.5708)]; }), 1, '#b32c1a', { n: 6, tramos: 24 });
        const E = new T.Shape(); E.moveTo(0, -7).quadraticCurveTo(7.6, -3.6, 7, 6).lineTo(0, 8.4).lineTo(-7, 6).quadraticCurveTo(-7.6, -3.6, 0, -7);
        m.en({ y: 8.4, z: 24.4, rx: -0.2 }, () => { m.placa(E, 1.6, ORO, { bisel: 0.4, curva: 10 }); m.sin(() => m.esfera(1, '#c4321f', { y: 1, z: 2.4, sx: 2.6, sy: 3.4, sz: 0.7, n: 12 })); });
      });
      m.hueso = MANO_D;
      m.tubo([[31, 6, -1.6], [31, 14.6, 1.4], [31, 18, 8], [31, 14.6, 14.6], [31, 6, 17.6]], 0.8, '#8e9aa3', { n: 7, tramos: 24 });
      m.torno([[0, -6.4], [7.4, -6.4], [9.8, 6.4], [10.4, 7], [9.4, 7.2]], '#d8432f', { x: 31, z: 8, n: 26 }).cil(9.3, 9.2, 0.8, '#5cc3dc', { x: 31, y: 6.2, z: 8, n: 26 });
    },
    /** Una mamá recién llegada, con su bebé en el rebozo. */
    mama(m) {
      const V = '#2f8f9a', R1 = '#e85d75', R2 = '#ffd86b';
      base(m, { cola: false, pestanas: true, orejas: 'lado', ojos: 'felices', bota: '#7a3b4b', brazos: [{ manga: V, puno: '#fff1dc', codo: [-28, 31, 9], mano: [-13, 22.5, 26], dedos: [0.95, 0.1, 0.1], palma: [0.1, 0.5, -0.85], cierra: 0.32 }, { manga: V, puno: '#fff1dc', codo: [28, 34, 9], mano: [17, 34, 26.5], dedos: [-0.75, 0.6, -0.05], palma: [-0.2, 0, -1], cierra: 0.32 }] }, () => {
        prenda(m, V, 26);
        falda(m, V, { r: 29, capas: [[8.4, 2, '#fff1dc'], [12, 1.4, '#8fd6cf']] });
        cuello(m, '#fff1dc');
        // El rebozo: cruza del hombro a la cadera, a rayas, y por delante se abre en una cuna.
        const raya = (i) => (i % 3 === 1 ? R2 : R1);
        for (let i = 0; i < 6; i++) correa(m, [[-2.75, 47 - i * 2.2], [-2, 39 - i * 2.1], [-1.35, 30 - i * 1.6], [-0.7, 23.4 - i * 1.4]], 1.6, raya(i), 0.8);
        for (let i = 0; i < 6; i++) correa(m, [[0.62 + i * 0.05, 36 - i * 1.5], [0.95 + i * 0.03, 43 - i * 1.6], [1.5, 49.4 - i * 1.7], [2.5, 50 - i * 2.2], [3.5, 47 - i * 2.2]], 1.6, raya(i), 0.8);
        m.en({ x: -1, y: 28, z: 23.4, rz: 0.42 }, () => {
          m.torno([[0, -10.4], [6, -9.6], [11, -6], [13.4, 0], [13, 4.6], [11.4, 6.2], [0, 5]], (x, y) => raya(Math.floor((y + 12) / 2.2)), { sx: 1.22, sz: 0.86, n: 34 });
        });
        // El bebé: cabecita, orejas, hocico y los ojos cerrados.
        m.en({ x: 3.4, y: 37.4, z: 25.6, rz: 0.3, rx: -0.12 }, () => {
          m.esfera(1, PELO, { sx: 8.6, sy: 7.8, sz: 7.8, n: 22 });
          for (const l of [-1, 1]) m.esfera(2.9, PELO, { x: 6.6 * l, y: 6, n: 14 }).esfera(1, OREJA, { x: 6.6 * l, y: 6, z: 1.9, sx: 1.7, sy: 1.7, sz: 1.2, n: 10 });
          m.esfera(1, HOCICO, { y: -2.4, z: 5.8, sx: 4.4, sy: 3.1, sz: 3.6, n: 16 });
          m.sin(() => { m.esfera(1, NARIZ, { y: -1, z: 9.2, sx: 1.7, sy: 1.2, sz: 0.9, n: 10 }); for (const l of [-1, 1]) m.tubo([[1.7 * l, 1.4, 7.4], [3 * l, 0.5, 7.3], [4.4 * l, 1.4, 6.6]], 0.42, NARIZ, { n: 5, tramos: 8 }).esfera(1, RUBOR, { x: 5.4 * l, y: -1.6, z: 5.6, sx: 1.5, sy: 1.1, sz: 0.6, n: 8 }); });
        });
      });
      cinta(m, R1);
      m.en({ x: 14, y: 95, z: 8, rx: -0.4, ry: 0.4 }, () => { flor(m, 5, '#fff6ea', '#ffce5a'); });
    },
    /** El de la radio: joven, con sudadera, audífonos y micrófono. */
    locutor(m) {
      const S = '#5b55b0', S2 = '#8a84dc';
      base(m, { boca: 'abierta', copete: 'rizo', pantalon: '#2d3350', bota: '#f4f1ea', suela: '#ff8f5a', brazos: [{ manga: S, puno: S2, codo: [-28, 34, 6], mano: [-24, 26, 15], cierra: 0.42 }, { manga: S, puno: S2, codo: [28, 37, 9], agarra: { p: [22, 45, 30], eje: [-0.25, 1, 0.1] }, dedos: [-0.4, 0.1, 0.9] }] }, () => {
        prenda(m, S, 13, { borde: S2 });
        m.torno([[13, 43.4], [20.4, 44], [22, 48], [19.6, 51], [12, 52.4]], S2, { sz: 0.98, n: 30 });
        m.sin(() => { for (const l of [-1, 1]) m.tubo([[3.6 * l, 45.4, 21.6], [4.2 * l, 40, 21.8], [3.8 * l, 35.6, 22.6]], 0.7, '#fff6ea', { n: 6, tramos: 8 }); tela(m, reparte(-9.5, 9.5, 8), () => 26.4, (x) => 17.6 + 0.02 * x * x, enTorso(), 1.1, '#4a4596'); });
        m.hueso = MANO_D;
        m.cil(2.1, 1.7, 15, '#2f3440', { x: 22, y: 46.4, z: 30, rz: 0.24, rx: 0.1, n: 14 }).esfera(5.4, '#3b4250', { x: 18.6, y: 57.6, z: 31.4, sy: 1.06, n: 20 }).cil(4.4, 3.2, 2.4, '#ff8f5a', { x: 19.7, y: 53, z: 31, rz: 0.24, n: 18 });
        m.hueso = CUERPO;
      });
      m.hueso = CABEZA;
      m.tubo(Array.from({ length: 25 }, (_, i) => { const a = mezcla(-1.5, 1.5, i / 24); return [33.4 * Math.sin(a), 70 + 31 * Math.cos(a), -2]; }), 2.2, '#2f3440', { n: 10, tramos: 50 });
      for (const l of [-1, 1]) m.cil(8.6, 8.6, 6, '#ff8f5a', { x: 33 * l, y: 68, z: -1, rz: Math.PI / 2, n: 26 }).cil(6, 6, 7.4, '#2f3440', { x: 33.4 * l, y: 68, z: -1, rz: Math.PI / 2, n: 22 });
    },
  };
  function gemelos(m, cual) {
    const el = cual === 'el', A = '#ffcb47', B = '#2f8fb0';
    base(m, { boca: el ? 'diente' : 'abierta', copete: el, pestanas: !el, cejas: '#d2ab8c', pantalon: el ? '#c4452f' : '#3d5fa8', bota: el ? '#2f8fb0' : '#e0503a', suela: '#fff1dc', brazos: el ? [-1, 1].map((l) => LLEVA(l, { manga: A, puno: B, largo: 0.4, codo: [27.5 * l, 32, 9], mano: [17.4 * l, 27, 24], dedos: [-0.35 * l, 0.25, 0.9], palma: [-0.95 * l, 0, 0.1] })) : [{ manga: A, puno: B, largo: 0.4, codo: [-28, 33, 4], mano: [-25, 23, 11] }, { manga: A, puno: B, largo: 0.4, codo: [28, 33, 4], mano: [25, 23, 11] }] }, () => {
      prenda(m, A, 15, { borde: B });
      m.torno([[13, 45.4], [18.4, 46.4], [18, 49], [12, 51.6]], B, { sz: 0.95, n: 26 });
      m.sin(() => {
                if (!el) for (const x of [-4, 4]) m.tubo(Array.from({ length: 7 }, (_, i) => { const y = mezcla(27.6, 38.4, i / 6); return [x, y, enTorso()(x, y) + 0.3]; }), 1.3, B, { n: 8, tramos: 12 });
      });
      if (el) {
        m.hueso = SUELTO;
        m.esfera(11.4, (x, y, z) => (Math.floor(Math.atan2(x, z) * 1.6 + y * 0.12 + 9) % 2 ? '#fffaf0' : '#e0503a'), { y: 29.4, z: 33, n: 34 });
        m.hueso = CUERPO;
      }
    });
    m.hueso = CABEZA;
    if (!el) {
      cinta(m, B);
      m.en({ x: 15, y: 94.5, z: 8, rz: -0.4, rx: -0.3 }, () => { for (const l of [-1, 1]) m.esfera(1, B, { x: 6.4 * l, y: 1, sx: 6.4, sy: 5, sz: 3, rz: 0.35 * l, n: 14 }); m.esfera(2.8, '#1f6f8c', { z: 1.8, n: 12 }); });
    }
  }
  // Al vestirlo se anota cómo sostiene lo que lleva: al andar, esas patitas se quedan así y no se mecen (vecindad.js).
  for (const [k, viste] of Object.entries(NUEVOS)) NUEVOS[k] = (m) => { cual = k; viste(m); };
  return NUEVOS;
};
/** @type {Record<string, ({ en: number[], dedos: number[], palma: number[], polo: number[] } | null)[]>} Las patitas que sostienen algo, como las posturas de `TOMA` (gestos.js): dichas para la derecha. */
export const REPOSO = {};
/** Qué patitas llevan algo: 0, la izquierda; 1, la derecha. */
const OCUPADAS = { costurera: [0, 1], florista: [0, 1], mama: [0, 1], gemelo: [0, 1], gemela: [], heladera: [1], relojero: [1], doctora: [1], carpintero: [1], locutor: [1], bombera: [1] };
/** La misma cuenta con la que se cose el brazo (osos.js: `brazo`), para que en reposo la patita quede donde está cosida. */
function sostiene(o, l, si) {
  if (!si) return null;
  const v = (/** @type {number[]} */ p) => new T.Vector3(...p), c = v(o.codo ?? [25.5 * l, 34, 3.5]), Z = v(o.palma ?? [-0.42 * l, -0.1, -0.9]);
  let F = v(o.mano ?? [25.2 * l, 23.2, 9]), Y;
  if (o.agarra) {
    const p = v(o.agarra.p), a = v(o.agarra.eje).normalize(), d = o.dedos ? v(o.dedos) : p.clone().sub(c);
    Y = d.addScaledVector(a, -d.dot(a)).normalize();
    const n = new T.Vector3().crossVectors(a, Y);
    if (n.dot(Z) < 0) n.negate();
    Z.copy(n);
    F = p.addScaledVector(Y, -4.6).addScaledVector(Z, -4.8);
  } else Y = (o.dedos ? v(o.dedos) : F.clone().sub(c)).normalize();
  const espejo = (/** @type {T.Vector3} */ q) => [q.x * l, q.y, q.z];
  return { en: espejo(F), dedos: espejo(Y), palma: espejo(Z), polo: espejo(c) };
}
/** El porte de cada uno: ancho, alto y fondo. Con el mismo esqueleto, uno sale flaco y alto y otro grandote. */
export const PORTE = {
  costurera: [0.96, 0.96, 0.96], heladera: [1, 1, 1], florista: [0.94, 0.94, 0.94], mama: [0.98, 0.99, 0.98], relojero: [0.88, 1.08, 0.9], doctora: [0.95, 1.02, 0.95],
  carpintero: [1.16, 1.1, 1.12], locutor: [0.86, 0.94, 0.88], gemelo: [0.72, 0.7, 0.72], gemela: [0.72, 0.7, 0.72], bombera: [1.04, 1.04, 1.02],
};
