// (581) La ropa del 15 de septiembre: tres trajes típicos de El Salvador, el del campesino, el de las cachiporristas y el de la banda de paz.
// Lo que se sabe de cada uno, y de dónde, está en docs/campamentos/581-el-desfile-con-sus-trajes.md. `osos.js` presta sus herramientas.
import { mezcla, paso, tope } from './util.js';

const { sin, cos, PI, floor, abs } = Math;
const AZUL = '#2558b8', AZULC = '#5b93ea', BLANCO = '#ffffff', ORO = '#ffce5a', ROJO = '#d6322f', NEGRO = '#2b2230', VERDE = '#2f9a58', ROSA = '#f0578f', MANTA = '#fbf3df', HILO = '#eadfc4';

export const vistenPatria = ({ base, prenda, falda, sombrero, gorra, lentes, bigote, panuelo, correa, boton, flor, sabana, enRopa, enTorso, enCofia, anchoTorso, FONDO, CUERPO, CABEZA, PIE_I, PIE_D }) => {
  /** Un volante: una tela que cae alrededor del cuerpo, con sus ondas. */
  const volante = (m, [y0, r0], [y1, r1], ondas, alto, color, sz = 0.95) => {
    const en = (a, v, k = 0) => { const r = mezcla(r0, r1, v ** 0.8) + alto * v * sin(a * ondas) + k; return [sin(a) * r, mezcla(y0, y1, v) - alto * 0.35 * v * cos(a * ondas), cos(a) * r * sz]; };
    m.pon(sabana(ondas * 8, 5, (u, v) => en(u * 2 * PI, v)), color);
    return (tinte, g = 0.8) => m.tubo(Array.from({ length: ondas * 8 + 1 }, (_, i) => en((i / (ondas * 8)) * 2 * PI, 1)), g, tinte, { n: 6, tramos: ondas * 8 });
  };
  /** La orilla bordada de una blusa: florecitas en hilera. */
  const bordado = (m, y, mas, tintes, de = -1.05, a = 1.05, n = 9) => m.sin(() => { for (let i = 0; i < n; i++) { const [x, , z] = enRopa(mezcla(de, a, i / (n - 1)), y, mas); m.esfera(1.35, tintes[i % tintes.length], { x, y, z, n: 8 }); } });
  /** Las cuentas del collar. */
  const collar = (m, color, y = 42.4, n = 11, mas = 1.4) => m.sin(() => { for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 2.3, h = y + 0.055 * x * x; m.esfera(1.25, color[i % color.length], { x, y: h, z: enTorso(mas)(x, h), n: 8 }); } });
  /** Caites: la suela, las dos correas del empeine y la del talón, sobre la patita descalza. */
  const caites = (m, cuero = '#8a5230') => {
    for (const l of [-1, 1]) {
      m.hueso = l < 0 ? PIE_I : PIE_D;
      const x = 10.2 * l, pie = (a, y, k = 1) => [x + sin(a) * 8.7 * k, y, 4 + cos(a) * 10.9 * k];
      m.torno([[0, -0.2], [9.4, -0.2], [9.8, 0.8], [9.2, 1.7], [0, 1.7]], '#5c3520', { x, z: 4.6, sz: 1.28, n: 22 });
      for (const [z, h] of [[8.2, 8.9], [3.6, 10.6]]) m.tubo(Array.from({ length: 9 }, (_, i) => { const a = mezcla(-PI / 2, PI / 2, i / 8); return [x + sin(a) * 8.9, 1 + cos(a) * h, z + 0.6 * sin(a * l)]; }), 1.15, cuero, { n: 6, tramos: 18 });
      m.tubo(Array.from({ length: 13 }, (_, i) => pie(mezcla(PI * 0.5, PI * 1.5, i / 12), 5.4)), 1.05, cuero, { n: 6, tramos: 24 });
    }
    m.hueso = CUERPO;
  };
  /** El refajo: una tela tejida, con listas a lo largo y a lo ancho, ceñida con su faja. */
  const refajo = (m, tejido, { r = 26.5, y = 6, faja, filo, listas = [] }) => {
    const y0 = y, CINT = 24.8, perfil = [[0, y0 + 1.5], [r - 1, y0], [r, y0 + 1.2]];
    for (let i = 1; i <= 18; i++) { const h = mezcla(y0 + 1.2, 33, i / 18); perfil.push([mezcla(r, CINT, ((h - y0) / (33 - y0)) ** 0.7), h]); }
    perfil.push([21, 36]);
    m.torno(perfil, (_x, _y, _z, i) => tejido(floor(i / perfil.length)), { sz: 0.91, n: 96 });
    for (const [h, alto, tinte] of [...listas, ...(filo ? [[y0 + 0.4, 1.8, filo]] : [])]) { const en = (q) => mezcla(r, CINT, tope((q - y0) / (33 - y0)) ** 0.7); m.torno([[en(h) + 0.1, h], [en(h) + 0.75, h + alto / 2], [en(h + alto) + 0.1, h + alto]], tinte, { sz: 0.91, n: 40 }); }
    m.torno([[23.4, 30], [26, 30.6], [25.6, 35], [22, 35.8]], faja, { sz: 0.92, n: 36 });
  };
  const listado = (fondo, hilos, n) => (vuelta) => hilos[vuelta % n] ?? fondo;
  const brazos = (o, mas = {}) => [-1, 1].map((l) => ({ codo: [27 * l, 32, 6], mano: [24 * l, 23, 13], cierra: 0.42, ...o, ...mas[l] }));
  /** Una flor grande con sus hojas, para el pelo. */
  const enElPelo = (m, donde, color, s = 1) => m.en({ ...donde, s }, () => { for (const l of [-1, 1]) m.esfera(1, VERDE, { x: 7.4 * l, y: -3.6, z: -1, sx: 5.4, sy: 2.4, sz: 1, rz: -0.55 * l, n: 10 }); flor(m, 5, color, ORO); });

  /** El paño en la cabeza: cubre las orejas, deja ver la frente y cae por los hombros y la espalda. */
  const tapado = (m, color, filos) => {
    const A = 3.17, orilla = (u) => 3.5 + 6 * (1 - abs(u * 2 - 1) ** 2), tela = (u, z, k = 1) => enCofia(mezcla(-A, A, u) * mezcla(1, 0.8, tope((z + 14) / 26)), z, k);
    m.hueso = CABEZA;
    m.pon(sabana(48, 16, (u, v) => tela(u, mezcla(-31.5, orilla(u), v ** 1.6))), color);
    m.tubo(Array.from({ length: 27 }, (_, i) => tela(i / 26, orilla(i / 26) + 0.4, 0.985)), 1.5, filos[0], { n: 8, tramos: 70 });
    m.tubo(Array.from({ length: 27 }, (_, i) => tela(i / 26, orilla(i / 26) - 4.4, 1.012)), 0.8, filos[1], { n: 6, tramos: 70 });
    m.hueso = CUERPO;
    const cae = (u, v, k = 0) => { const a = mezcla(-2.05, 2.05, u) + PI, r = mezcla(17, 27.5, v ** 0.55) + v * 1.2 * sin(u * 34) + k; return [sin(a) * r, mezcla(54, 27, v), cos(a) * r * 0.92 - 0.6]; };
    m.pon(sabana(44, 9, (u, v) => cae(u, v)), color);
    for (const [v, tinte] of [[1, filos[0]], [0.88, filos[1]], [0.78, filos[2]]]) m.tubo(Array.from({ length: 45 }, (_, i) => cae(i / 44, v, 0.25)), v === 1 ? 1.2 : 0.75, tinte, { n: 6, tramos: 88 });
    for (const u of [0, 1]) m.tubo(Array.from({ length: 9 }, (_, i) => cae(u, i / 8)), 1.2, filos[0], { n: 6, tramos: 18 });
    // Los flecos.
    for (let i = 0; i < 23; i++) { const [x, y, z] = cae((i + 0.5) / 23, 1); m.cil(0.5, 0.35, 3.6, filos[i % 3], { x, y: y - 2.2, z, n: 5 }); }
  };

  /** El uniforme de la banda de paz: guerrera azul con botones, charreteras, las dos correas cruzadas y quepis con su pompón. */
  const uniforme = (m, o, mas) => {
    base(m, { orejas: 'lado', pantalon: '#f4f6fb', bota: '#20243a', ...o, brazos: brazos({ manga: AZUL, puno: BLANCO }) }, () => {
      prenda(m, AZUL, 13.4);
      m.torno([[anchoTorso(13) + 2.4, 12.2], [anchoTorso(13) + 3.4, 13], [anchoTorso(14) + 2.6, 14.4]], ORO, { sz: FONDO + 0.02, n: 30 });
      for (const s of [-1, 1]) correa(m, [[-0.62 * s, 49.6], [-0.4 * s, 44], [0, 33], [0.5 * s, 23.6], [1.15 * s, 21], [2, 30].map((v, i) => (i ? v : v * s)), [2.72 * s, 42], [3.5 * s, 49.8]], 1.55, BLANCO, 0.5);
      m.torno([[24, 18.8], [25.8, 19.4], [25.8, 22.6], [24, 23.2]], BLANCO, { sz: FONDO + 0.02, n: 30 });
      m.sin(() => { m.bloque(6.6, 5.2, 1.6, ORO, { y: 21, z: enTorso()(0, 21) + 1.4, r: 0.7 }); for (const y of [28, 38.4, 43.6]) for (const l of [-1, 1]) boton(m, (y === 28 ? 6.4 : 4.6) * l, y, 1.3, ORO, 0.4); });
      m.torno([[13, 45], [18.4, 45.8], [17.8, 50], [12, 52.4]], BLANCO, { sz: 0.95, n: 26 });
      for (const l of [-1, 1]) m.en({ x: 17 * l, y: 49.4, z: 0.6, rz: -0.42 * l }, () => { m.torno([[0, 1.6], [5.4, 1], [6, -0.4], [0, -0.8]], ORO, { n: 18 }); for (let i = 0; i < 9; i++) m.cil(0.75, 0.55, 3.4, ORO, { x: sin(i * 0.698) * 5.2, y: -2, z: cos(i * 0.698) * 5.2, n: 5 }); });
      mas?.();
    });
    gorra(m, { copa: AZUL, banda: BLANCO, vis: '#1b2036', filo: ORO, alto: 24 });
    m.en({ y: 99.5, z: 24, rx: -0.3 }, () => { m.esfera(1, ORO, { sx: 4, sy: 4, sz: 1.4, n: 16 }); });
    m.esfera(4.8, BLANCO, { y: 109.6, z: 4.4, n: 16 }).esfera(3, AZULC, { y: 113.4, z: 4.4, n: 12 });
  };
  /** El de las cachiporristas: saco azul con galones, falda blanca de paletones, botas altas y su moño. */
  const cachiporra = (m) => base(m, { cola: false, pestanas: true, bota: AZUL, suela: '#16336f', canaMas: 6, cejas: '#d2ab8c', brazos: brazos({ manga: AZUL, puno: ORO, codo: null }, { [-1]: { codo: [-26, 33, 3] }, 1: { codo: [26, 33, 3] } }) }, () => {
    prenda(m, AZUL, 25);
    // La falda de paletones: blanca, con los pliegues celestes por dentro.
    const P = 16;
    m.pon(sabana(P * 6, 6, (u, v) => { const a = u * 2 * PI, d = abs(((u * P) % 1) - 0.5) * 2, r = mezcla(23.4, 31, v ** 0.85) - 2.3 * v * paso(0.72, 1, d); return [sin(a) * r, mezcla(29.5, 14.2, v), cos(a) * r * 0.91]; }), (_x, _y, _z, i) => { const u = floor(i / 7) / (P * 6), d = abs(((u * P) % 1) - 0.5) * 2; return d > 0.8 ? AZULC : BLANCO; });
    m.torno([[0, 15.6], [29, 14.6], [30.2, 15.4]], '#dfe8fb', { sz: 0.91, n: 40 });
    m.torno([[23.2, 27.4], [25.2, 28], [25.2, 30.6], [23.4, 31.2]], ORO, { sz: 0.92, n: 36 });
    // La pechera, con sus galones y sus botones.
    m.sin(() => { for (const [y, w] of [[33.4, 5.2], [37.6, 6.4], [41.8, 7.2]]) { m.tubo(Array.from({ length: 7 }, (_, i) => { const x = mezcla(-w, w, i / 6); return [x, y - 0.5 * cos((x / w) * PI * 0.5), enTorso(0.5)(x, y)]; }), 0.8, ORO, { n: 5, tramos: 12 }); for (const l of [-1, 1]) boton(m, w * l, y, 1.35, ORO, 0.6); } });
    m.torno([[13, 45], [18.2, 45.8], [17.6, 49], [12, 51.6]], BLANCO, { sz: 0.95, n: 26 });
    for (const l of [-1, 1]) m.en({ x: 16.6 * l, y: 48.8, z: 0.6, rz: -0.42 * l }, () => m.torno([[0, 1.4], [4.8, 0.8], [5.3, -0.8], [0, -1]], ORO, { n: 18 }));
  });
  const mono = (m, x, y, z, rz, s, a, b) => m.en({ x, y, z, rz, rx: -0.2, s }, () => {
    for (const l of [-1, 1]) m.esfera(1, a, { x: 8 * l, y: 1, sx: 8, sy: 6, sz: 3.6, rz: 0.35 * l, n: 14 }).esfera(1, b, { x: 4 * l, y: -6, sx: 2.4, sy: 5, sz: 1.8, rz: 0.4 * l, n: 10 });
    m.esfera(3.4, ORO, { z: 2.4, n: 12 });
  });

  return {
    /** La maestra, de volcaneña: blusa blanca de volante con listones, falda ancha de colores vivos y flores en la cabeza. */
    volcanena(m) {
      const F = '#f7a51f';
      base(m, { cola: false, pestanas: true, copete: true, brazos: brazos({ manga: BLANCO, puno: ROJO, largo: 0.46 }) }, () => {
        prenda(m, BLANCO, 31);
        falda(m, F, { r: 33, y: 4.6, capas: [[5.2, 2.4, BLANCO], [9.4, 1.5, ROJO], [12.6, 1.5, '#1f8f8a'], [15.8, 1.5, ROJO], [21.4, 1.2, BLANCO], [30, 2.6, ROJO]] });
        volante(m, [47.4, 17.6], [38.6, 22.6], 13, 1.1, BLANCO)(ROJO);
        m.torno([[13.4, 46], [18.6, 46.6], [18.2, 49.2], [12, 52]], BLANCO, { sz: 0.95, n: 26 });
        bordado(m, 46.6, 1.1, [ROJO, ORO, '#1f8f8a'], -0.95, 0.95, 9);
        collar(m, [ORO, ROJO], 40.4, 9, 2.6);
        caites(m);
      });
      lentes(m, '#6b3a24', 7);
      m.hueso = CABEZA;
      enElPelo(m, { x: -18, y: 92.6, z: 13, rz: 0.35, ry: -0.5, rx: -0.4 }, ROJO, 1.12);
      enElPelo(m, { x: -8.4, y: 97, z: 11.4, rz: 0.1, ry: -0.2, rx: -0.55 }, ORO, 0.78);
      enElPelo(m, { x: -25.4, y: 84.6, z: 10.4, rz: 0.7, ry: -0.8, rx: -0.2 }, ROSA, 0.74);
    },
    /** La abuela, de Panchimalco: refajo azul de hilos finos, blusa bordada y el paño en la cabeza. */
    pancha(m) {
      const P = '#d9c6f0';
      base(m, { cola: false, capucha: P, pestanas: true, cejas: false, brazos: brazos({ manga: BLANCO, puno: '#8a5fd0', largo: 0.56 }) }, () => {
        prenda(m, BLANCO, 31);
        refajo(m, listado('#263a86', { 0: '#5d78d6', 6: '#f2ead2', 7: '#263a86', 12: '#5d78d6' }, 16), { faja: ROJO, filo: '#c8327a', listas: [[13.4, 1.1, '#f2ead2'], [20.6, 1.1, '#f2ead2']] });
        bordado(m, 43.6, 0.6, [ROJO, '#8a5fd0', VERDE, ORO], -0.8, 0.8, 9);
        collar(m, ['#c8327a', ORO], 38.4, 9, 0.8);
        caites(m);
      });
      // Las dos ondas de su pelo asoman por debajo del paño.
      m.hueso = CABEZA;
      for (const l of [-1, 1]) m.tubo([[1.2 * l, 95.6, 11.6], [8.6 * l, 92.8, 16.4], [17.4 * l, 86.4, 16.6], [24.4 * l, 78, 12.4], [27.4 * l, 70, 7.4]], (t) => 1.4 + 4.6 * sin(PI * tope(0.12 + t * 0.86)), '#cbc4d4', { n: 12, tramos: 22 });
      lentes(m, '#8a4a2a', 6.2);
      tapado(m, P, ['#c8327a', '#3d57b8', VERDE]);
    },
    /** La panadera, de Nahuizalco: refajo rojo y negro, blusa de encaje, una cinta en la cabeza y el paño doblado al hombro. */
    nahuizalca(m) {
      base(m, { cola: false, orejas: 'lado', cejas: false, pestanas: true, boca: 'abierta', brazos: brazos({ manga: '#fffaf0', puno: ROJO, largo: 0.5 }) }, () => {
        prenda(m, '#fffaf0', 31);
        refajo(m, listado('#b3262b', { 0: NEGRO, 1: NEGRO, 5: '#f0c65a', 9: NEGRO, 10: NEGRO }, 12), { faja: NEGRO, filo: NEGRO, r: 27.6, listas: [[11.4, 1.5, NEGRO], [14.2, 0.9, '#f0c65a'], [21.8, 1.5, NEGRO], [24.6, 0.9, '#f0c65a']] });
        volante(m, [46.8, 17.4], [41, 20.6], 11, 0.7, '#fffaf0')(ROJO, 0.65);
        m.torno([[13.4, 45.6], [18.4, 46.2], [18, 49], [12, 52]], '#fffaf0', { sz: 0.95, n: 26 });
        // El paño, doblado sobre el hombro izquierdo: cae por delante y por detrás.
        m.tubo([[-15.4, 25, -20.6], [-16.4, 36, -20.4], [-14.6, 48.4, -9.4], [-13.6, 51.6, 0], [-14.2, 47.6, 11.6], [-14.8, 36, 20.8], [-14.4, 24.6, 23]], (t) => 3.6 + 0.6 * sin(t * PI), (_x, _y, _z, i) => ['#8a5fd0', '#8a5fd0', '#f6e7c4', '#e76aa8', '#e76aa8', '#f6e7c4', '#f6e7c4'][floor(i / 11) % 7], { n: 10, tramos: 64 });
        collar(m, [ROJO, ORO], 38.6, 9, 0.9);
        caites(m);
      });
      m.hueso = CABEZA;
      // La cinta, alrededor de la cabeza, con su flor.
      m.tubo(Array.from({ length: 49 }, (_, i) => { const a = (i / 48) * 2 * PI, y = 88.4 + 3.6 * cos(a), k = Math.sqrt(1 - ((y - 71) / 26.5) ** 2); return [sin(a) * 30.4 * k, y, cos(a) * 27.4 * k]; }), 1.9, ROJO, { n: 8, tramos: 96 });
      enElPelo(m, { x: 17.4, y: 90.6, z: 13.6, rz: -0.35, ry: 0.5, rx: -0.4 }, BLANCO, 1.02);
      enElPelo(m, { x: 24.6, y: 84.4, z: 9, rz: -0.8, ry: 0.85, rx: -0.2 }, ROSA, 0.74);
    },
    /** El globero, de campesino: camisa y pantalón de manta, pañuelo al cuello, sombrero de palma, caites y la matata al costado. */
    campesino(m) {
      base(m, { orejas: 'ala', bigote: true, pantalon: '#f3e9d0', brazos: brazos({ manga: MANTA, puno: HILO }) }, () => {
        prenda(m, MANTA, 13.6);
        m.torno([[anchoTorso(14) + 1.8, 12.6], [anchoTorso(14) + 3, 13.4], [anchoTorso(14) + 2.2, 14.6]], HILO, { sz: FONDO + 0.02, n: 30 });
        m.torno([[23.6, 19.6], [25.6, 20.2], [25.6, 24.8], [23.8, 25.4]], ROJO, { sz: FONDO + 0.02, n: 34 });
        m.sin(() => { m.tubo([[0, 45, enTorso(0.3)(0, 45)], [0, 38, enTorso(0.3)(0, 38)], [0, 30, enTorso(0.3)(0, 30)]], 0.6, HILO, { n: 5, tramos: 10 }); for (const y of [30.5, 35, 39.5]) boton(m, 0, y, 1.2, '#a8733f', 0.6); });
        correa(m, [[-1.1, 50.2], [-0.65, 47.4], [0, 38], [0.45, 30], [0.95, 23], [1.5, 20.5], [2.1, 24], [2.9, 33.5], [3.6, 43], [4.4, 49.6], [5.18, 50.2]], 1.25, '#c99a55', 0.4);
        // La matata: una red de pita, llena.
        m.en({ x: 27.4, y: 14.6, z: 1.6 }, () => { m.torno([[0, -9.6], [5.6, -8.4], [8.8, -3], [8.4, 3], [5.6, 7.2], [4.6, 8.6]], (x, y, z) => ((floor((Math.atan2(z, x) + PI) * 3.2 + (y + 20) * 0.35) + floor((y + 20) * 0.35 - (Math.atan2(z, x) + PI) * 3.2)) % 2 ? '#e2bd7c' : '#b98544'), { sx: 0.72, n: 30 }).torno([[4.4, 7.6], [5.6, 8.2], [4.6, 9.4]], ROJO, { sx: 0.72, n: 18 }); });
        panuelo(m, ROJO);
        caites(m);
      });
      bigote(m, '#7a4526', 1);
      sombrero(m, { ala: '#ecd49a', copa: '#f3dfac', cinta: '#1c7280', de: 'paja', r1: 45, alto: 20, alza: (a, v) => v * v * (3.4 * sin(a) ** 2 - 1.6 * Math.max(0, cos(a))) });
    },
    cachiporrista(m) {
      cachiporra(m);
      m.hueso = CABEZA;
      mono(m, -13, 97, 8, 0.32, 1.15, AZULC, AZUL);
    },
    /** Una compañera de la escuela: el mismo uniforme, y dos moños pequeños en vez de uno. */
    companera(m) {
      cachiporra(m);
      m.hueso = CABEZA;
      for (const l of [-1, 1]) mono(m, 15.6 * l, 95.4, 7, -0.42 * l, 0.76, '#ff9db8', '#f0578f');
    },
    redoblante: (m) => uniforme(m, { boca: 'diente', copete: false, cejas: '#d2ab8c' }),
    bombo: (m) => uniforme(m, { cejas: false }),
  };
};
