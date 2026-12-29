// (831) La ropa de los diez de la tortuga, segunda mitad: quien lleva la lancha, quien teje redes, quien vende cocos, quien hace vidrio de mar y el chiquitín de la tabla.
import * as T from 'three';
import { GT, piezas, SUELTO } from './costura-mar.js';
import { coco, machete } from './suyas-arrecife.js';
import { mezcla, paso, tope } from './util.js';

const { PI, abs, cos, max, min, sin } = Math;
export const vistenGente2 = (K) => {
  const { prenda, falda, pano, rayada, sabana, enRopa, anchoTorso, FONDO, CUERPO, CABEZA, PIE_I, PIE_D, PATA_I, PATA_D } = K, P = piezas(K), { base, correa } = P;
  return {
    /** Quien lleva la lancha: grandote y barbudo, chaleco salvavidas gordo, gorra de visera larga, la toalla al cuello y el remo, más alto que él. */
    lanchero(m) {
      const R = { rayas: ['#f7f0df', GT.mezclilla], vueltas: 3, manga: '#f7f0df', largo: 0.6 };
      base(m, { orejas: 'lado', cejas: '#3f312c', bigote: false, boca: 'abierta', brazos: [{ ...R, codo: [-28, 34, 3], mano: [-27, 23, 11], cierra: 0.5 }, { ...R, codo: [29, 35, 6], agarra: { p: [38, 40, 18], eje: [0, 1, 0] } }] }, () => {
        rayada(m, ['#f7f0df', GT.mezclilla], 4); m.torno([[0, 7.4], [10, 7.4], [18, 9.4], [22.8, 13.4], [24.6, 18], [23.6, 21], [0, 21]], GT.mezclilla, { sz: FONDO + 0.02, n: 28 });
        // El pantalón remangado, con su doblez.
        for (const l of [-1, 1]) { m.hueso = l < 0 ? PATA_I : PATA_D; m.cil(9, 9.6, 9, GT.mezclilla, { x: 9.6 * l, y: 13.6, n: 14 }).torno([[8.6, -2], [10.6, -1.6], [10.8, 1.6], [8.8, 2]], '#8fb0de', { x: 9.6 * l, y: 9.6, n: 14 }); } m.hueso = CUERPO;
        // El chaleco: tres rollos de espuma que dan la vuelta, abiertos al frente, con sus correas y hebillas.
        const perfil = [[0, -1], [3.6, 0.6], [5, 4], [3.6, 7.4], [0.6, 8.6]], gordo = (y0, c) => { const n = 5, en = (u, v) => { const a = mezcla(0.13, PI * 2 - 0.13, u), t = v * (n - 1), i = min(n - 2, Math.floor(t)), f = t - i, mas = mezcla(perfil[i][0], perfil[i + 1][0], f), dy = mezcla(perfil[i][1], perfil[i + 1][1], f), cierra = paso(0, 0.03, u) * paso(1, 0.97, u); return enRopa(a, y0 + 8 - dy, 1 + mas * mezcla(0.35, 1, cierra)); }; m.pon(sabana(30, 5, en), c); };
        for (const [i, y] of [17, 25.2, 33.4].entries()) gordo(y, i % 2 ? '#ff7d3c' : GT.naranja);
        for (const l of [-1, 1]) { correa(m, [[0.34 * l, 41], [0.56 * l, 46.4], [1.3 * l, 51.4], [2.2 * l, 48.6], [2.6 * l, 42], [2.7 * l, 36]], 4.2, GT.naranja, 1.2, 22); correa(m, [[0.36 * l, 42], [0.56 * l, 47.6], [1.3 * l, 53], [2.2 * l, 50]], 1.2, GT.sol, 5.2); }
        for (const y of [21, 29.4, 37.4]) { const p = enRopa(0, y, 5.8); correa(m, [[-0.5, y], [0, y], [0.5, y]], 1.4, '#39444d', 5.2); m.caja(6.6, 4.4, 2.6, GT.sol, { y, z: p[2] + 0.4 }); }
        // La toalla de rayas, al cuello, con las dos puntas por delante del chaleco.
        const raya = (x, _y, z) => (Math.floor((Math.atan2(x, z) / (PI * 2) + 0.5) * 13) % 3 ? GT.cal : GT.turq);
        m.torno([[14, 43.4], [22.6, 43.8], [26.4, 47], [24.6, 51], [17, 53.4]], raya, { sz: 0.97, n: 39 });
        for (const l of [-1, 1]) { const L = l > 0 ? 21 : 24.6, en = (u, v, k = 0) => { const q = enRopa(0.52 * l + (u - 0.5) * 0.46, 45 - L * v, 9.2 - 0.9 * v); return [q[0], q[1], q[2] + k + 0.5 * sin(u * 9)]; }, tono = (_x, _y, _z, i) => ((i % 11) % 4 === 2 ? GT.turq : GT.cal); m.pon(sabana(4, 10, (u, v) => en(u, v)), tono).pon(sabana(3, 5, (u, v) => en(1 - u, v, -1.6)), GT.cal); m.tubo([en(0, 0), en(0, 0.5), en(0, 1), en(0.5, 1.02), en(1, 1), en(1, 0.5), en(1, 0)].map(([x, y, z]) => [x, y, z - 0.8]), 1, GT.cal, { n: 5, tramos: 20 }); m.sin(() => { for (const f of [0.1, 0.37, 0.63, 0.9]) { const p = en(f, 1.02); m.cil(0.7, 0.5, 3.2, GT.turq, { x: p[0], y: p[1] - 1.8, z: p[2] - 0.6, n: 5 }); } }); }
        m.hueso = CABEZA; P.pelo(m, '#3f312c', { frente: 0.6, lado: 1.3, nuca: 2.1, g: 1.035, n: 26, filas: 7 });
        // La barba corta, de tres días sin tocar tierra.
        // De patilla a patilla, en una sola pieza que engorda en la quijada; encima, unos rizos para que no parezca una bufanda.
        m.tubo([[-29.4, 74, -1], [-28.4, 65, 5], [-24.4, 56.4, 11], [-15, 50, 18.4], [0, 47.4, 22.6], [15, 50, 18.4], [24.4, 56.4, 11], [28.4, 65, 5], [29.4, 74, -1]], (t) => 2.8 + 3.4 * sin(PI * t) ** 0.8, '#4b3a33', { n: 8, tramos: 40 });
        for (const [i, [x, y, z, r]] of [[-22.6, 50.6, 14, 5.4], [22.6, 50.6, 14, 5.4], [-11.4, 45.4, 21, 5.8], [11.4, 45.4, 21, 5.8], [0, 43.4, 24, 6.4], [-28.6, 58, 9, 4.6], [28.6, 58, 9, 4.6], [-5.6, 48.6, 25.6, 5], [5.6, 48.6, 25.6, 5], [-17.4, 49.6, 19.4, 5], [17.4, 49.6, 19.4, 5]].entries()) m.esfera(r, i % 2 ? '#4b3a33' : '#58453c', { x, y, z, sy: 0.92, n: 10 });
        // La gorra, con la visera larga y un ancla de concha al frente.
        K.gorra(m, { copa: GT.turq, banda: GT.mezclilla2, vis: GT.mezclilla2, filo: GT.cal, alto: 25 }); m.hueso = CABEZA; m.en({ y: 91.6, z: 26.2, rx: -0.3 }, () => P.conchita(m, 10.4, GT.naranja));
        { // lo que lleva
          // El remo: el palo, su puño abajo y la pala pintada arriba.
          m.hueso = m.enMano[1]; m.en({ x: 38, y: 40, z: 18, rz: -0.05 }, () => {
            m.tubo([[0, -39, 0], [0, 0, 0], [0, 62, 0]], 1.9, GT.madera3, { n: 8, tramos: 5 }).torno([[2, -3], [2.8, -2.4], [2.8, 2.4], [2, 3]], GT.sol, { y: -35, n: 10 }).torno([[1.8, -2], [2.6, -1.4], [2.6, 1.4], [1.8, 2]], GT.naranja, { y: 48, n: 10 });
            const w = (v) => 11.6 * sin(PI * tope(0.1 + v * 0.8)) ** 0.62, en = (u, v, k) => [(u * 2 - 1) * w(v), 52 + 42 * v, k * (2.6 - 1.4 * abs(u * 2 - 1) - 0.7 * v)], raya = (_x, y) => (y > 84 ? GT.naranja : y > 78 ? '#f7f0df' : GT.turq);
            m.pon(sabana(4, 12, (u, v) => en(1 - u, v, 1)), raya).pon(sabana(4, 12, (u, v) => en(u, v, -1)), raya); m.tubo([...Array.from({ length: 9 }, (_, i) => en(0, i / 8, 0)), ...Array.from({ length: 9 }, (_, i) => en(1, 1 - i / 8, 0))], 1.1, GT.madera2, { n: 5, tramos: 34 });
          });
        }
        m.hueso = CUERPO;
      });
    },
    /** Quien teje redes: sentada en la arena, vestido de añil teñido con amarres, pañuelo naranja de dos puntas, la aguja de madera y la red que se le riega sobre las patas. */
    redera(m) {
      const B = { manga: GT.anil, puno: GT.manda, largo: 0.62 };
      base(m, { cola: false, pestanas: true, orejas: 'lado', cejas: '#8f8797', brazos: [{ ...B, codo: [-28, 32, 10], mano: [-15, 31, 27.6], dedos: [0.72, 0.1, 0.7], palma: [0.3, -0.5, -0.8], cierra: 0.62 }, { ...B, codo: [29, 34, 10], agarra: { p: [13, 37, 31], eje: [0.86, 0.42, 0.1] }, dedos: [-0.5, -0.1, 0.8] }] }, () => {
        prenda(m, GT.anil, 24);
        const M = (x, y, z, r, ry = 0, rx = 0) => m.sin(() => m.en({ x, y, z, ry, rx }, () => { m.torno([[r * 0.62, -0.1], [r, 0.25], [r * 0.7, 0.4]], GT.anil3, { rx: PI / 2, n: 12 }); m.esfera(1, GT.anil3, { sx: r * 0.3, sy: r * 0.3, sz: 0.5, n: 7 }); }));
        for (const [a, y] of [[-0.62, 38], [0.62, 38], [0, 42.6], [1.9, 36], [-1.9, 36], [2.7, 40], [3.6, 40], [3.14, 31]]) { const p = enRopa(a, y, 0.9); M(p[0], p[1], p[2], 3.6, a); }
        falda(m, GT.anil, { r: 27.6, y: 7, capas: [[8.4, 2, GT.manda], [12, 1, GT.anil3]] }); for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2 + 0.2; M(sin(a) * 26.6, 19, cos(a) * 24, 3.4, a, -0.3); }
        m.torno([[13, 44], [20.4, 44], [21.6, 47], [18, 50.4], [12, 52]], GT.manda, { sz: 0.96, n: 26 });
        // El pelo cano, en colochitos bajo el pañuelo, y el pañuelo con su nudo de dos puntas arriba.
        P.pelo(m, GT.cana, { frente: 0.78, lado: 1.66, nuca: 2.4, g: 1.045, n: 28, filas: 7 }); m.hueso = CABEZA; for (const [x, y, z, r] of [[-20, 86, 17.6, 5.4], [-11.4, 90, 21, 5.6], [-2, 91.4, 22.6, 5.4], [7.6, 90.6, 22, 5.6], [16.4, 87.4, 19.4, 5.4], [-28, 69, 9, 5.4], [28, 69, 9, 5.4], [-29, 61, 6, 4.8], [29, 61, 6, 4.8]]) m.esfera(r, x % 3 ? GT.cana : '#d8d1de', { x, y, z, n: 9 });
        const pa = (u, v, k = 0) => { const a = u * PI * 2, t = v * mezcla(0.76, 1.86, paso(0.3, 2.4, abs(a > PI ? a - PI * 2 : a))), s = sin(t), g = 1.1 + 0.01 * sin(a * 8) * v; return [sin(a) * s * 30 * (g + k), 71 + cos(t) * 26.5 * (g + k), cos(a) * s * 27 * (g + k)]; };
        m.pon(sabana(28, 7, pa), GT.manda).tubo(Array.from({ length: 33 }, (_, i) => pa(i / 32, 1)), 1.5, GT.manda2, { n: 5, tramos: 40 });
        m.sin(() => { for (const [v, n, d] of [[0.42, 6, 0], [0.76, 10, 0.05]]) for (let i = 0; i < n; i++) { const p = pa((i + d * 10) / n, v, 0.015); m.esfera(1.7, GT.cal, { x: p[0], y: p[1], z: p[2], sy: 0.8, n: 7 }); } });
        m.en({ y: 99.6, z: 11, rx: 0.12, s: 1.12 }, () => { m.esfera(4.4, GT.manda2, { sy: 0.9, n: 11 }); for (const s of [-1, 1]) m.en({ rz: -0.86 * s, x: 2 * s }, () => m.torno([[0, 0], [2.2, 1.4], [4.6, 5], [6.4, 9.6], [7.1, 14], [6.4, 17.8], [4.2, 21], [1.8, 22.7], [0, 23.2]], GT.manda, { sz: 0.36, n: 16 })); });
        { // lo que lleva
          // El pedazo que tiene entre manos: cuelga de las dos y entra en el montón.
          m.hueso = SUELTO; const alza = (u, v, k = 0) => { const x = mezcla(-19, 15, u); return [x * (1 + 0.25 * v), mezcla(34 - 4.4 * sin(PI * u) + 2 * u, 17, v), 32.6 + 2.6 * sin(PI * u) + 1.4 * sin(u * 17) * v + 3 * v + k]; };
          m.sin(() => { for (const s of [1, -1]) for (let i = -5; i <= 13; i++) { const p = []; for (let k = 0; k <= 5; k++) { const u = (i + s * k) / 8; if (u >= -0.001 && u <= 1.001) p.push(alza(u, k / 5)); } if (p.length > 1) m.tubo(p, 0.72, GT.malla3, { n: 3, tramos: p.length - 1, tapas: false }); } }); m.tubo(Array.from({ length: 9 }, (_, i) => alza(i / 8, 0)), 1.15, GT.soga, { n: 5, tramos: 16 });
          // La aguja de tejer: larga, de madera, con el hilo enrollado.
          m.hueso = m.enMano[1]; m.en({ x: 13, y: 37, z: 31, rz: 0.455, ry: -0.11 }, () => { const f = new T.Shape(); f.moveTo(16, -2.6); f.lineTo(-12, -2.6); f.quadraticCurveTo(-19, -2, -21.6, 0); f.quadraticCurveTo(-19, 2, -12, 2.6); f.lineTo(16, 2.6); f.quadraticCurveTo(12.6, 0, 16, -2.6); m.placa(f, 1.5, GT.madera3, { z: -0.7, bisel: 0.4, curva: 6 }); for (let i = 0; i < 5; i++) m.torno([[2.4, -0.8], [3.1, 0], [2.4, 0.8]], i % 2 ? GT.malla3 : '#8ee6c6', { x: 7.4 + i * 1.5, rz: PI / 2, sx: 1, sz: 0.62, n: 9 }); });
        }
        m.hueso = CUERPO;
      });
    },
    /** Quien vende cocos: blusa amarilla, falda turquesa y encima el delantal de las vendedoras del mercado, con sus tiras de encaje y tres bolsas al frente; moño alto y su carretón con sombrilla. Un coco listo con pajilla en la mano. */
    coquera(m) {
      const B = { manga: GT.sol, puno: GT.cal, largo: 0.5 };
      base(m, { orejas: 'arriba', cola: false, pestanas: true, boca: 'abierta', cejas: '#3a2833', brazos: [B, { ...B, codo: [28, 33, 8], mano: [21.4, 26.4, 21.6], dedos: [-0.1, 0.3, 0.95], palma: [-0.1, 1, -0.2], cierra: 0.36 }] }, () => {
        prenda(m, GT.sol, 26); falda(m, GT.turq, { r: 27, y: 6.6, capas: [[8.6, 1.5, GT.cal], [12, 1, '#8fe6dd']] });
        // El delantal: pechera, falda corta que rodea por los lados y las tiras de encaje, onduladas, en cada orilla.
        const orilla = (a) => 12.6 + 3.4 * tope((abs(a) - 0.9) / 0.6) ** 2, encaje = (f, n, r, c = GT.cal) => m.tubo(Array.from({ length: n * 2 + 1 }, (_, i) => f(i / (n * 2), i % 2)), r, c, { n: 4, tramos: n * 2, tapas: false });
        pano(m, -1.5, 1.5, (a) => mezcla(43.6, 30, paso(0.56, 0.82, abs(a))), orilla, 2.6, GT.rosa, 24, 6);
        encaje((u, k) => { const a = mezcla(-1.5, 1.5, u), p = enRopa(a, orilla(a) - 0.8 + k * 1.6, 3.4 + k * 1.2); return p; }, 15, 1.35); encaje((u, k) => { const a = mezcla(-0.6, 0.6, u); return enRopa(a, 43 + k * 1.4, 3.2 + k * 0.6); }, 7, 1.1);
        P.cinto(m, 30, 3, GT.rosa2, 2.8);
        for (const l of [-1, 1]) { correa(m, [[0.52 * l, 43], [0.64 * l, 47], [1.35 * l, 51], [2.4 * l, 49], [2.9 * l, 40], [3 * l, 31]], 1.6, GT.rosa, 1); encaje((u, k) => { const a = mezcla(0.56, 2.5, u) * l, y = 47 + 4 * sin(PI * tope(u * 1.05)), p = enRopa(a, min(y, 50.4), 2.4 + k * 1.5); return [p[0] * (1.04 + 0.03 * k), p[1] - 0.4 + k, p[2]]; }, 7, 1.7); m.esfera(1, GT.rosa2, { x: 5.8 * l, y: 31, z: -25.4, sx: 5.8, sy: 3.6, sz: 1.9, rz: 0.35 * l, n: 9 }).tubo([[1.4 * l, 30, -25], [4.4 * l, 23, -26.4], [6.6 * l, 16, -26.4]], 1.7, GT.rosa2, { n: 5, tramos: 6 }); }
        // Las tres bolsas del frente, cada una con su encaje: el menudo, los billetes y las pajillas.
        for (const [a, w] of [[-0.74, 0.3], [0, 0.28], [0.74, 0.3]]) { pano(m, a - w, a + w, () => 25, () => 16.4, 4.2, '#ee5a9c', 6, 3); encaje((u, k) => enRopa(mezcla(a - w, a + w, u), 24.6 + k * 1.2, 5), 4, 0.95); }
        m.sin(() => { for (const [i, c] of [[-0.1, GT.pajilla], [0, GT.cal], [0.1, GT.turq]]) { const p = enRopa(0.74 + i, 27, 4.6); m.cil(0.75, 0.75, 7, c, { x: p[0], y: 27.6, z: p[2], rz: -i * 2, n: 5 }); } });
        m.torno([[11, 47.4], [16.6, 48.2], [16.4, 51.2], [11, 52.6]], GT.cal, { sz: 0.95, n: 22 });
        // El pelo: partido al medio y recogido arriba, en un moño alto con su cinta; así no estorba al trabajar.
        P.pelo(m, GT.pelo3, { frente: 0.72, lado: 1.62, nuca: 2.2, g: 1.06, raya: 0.3, onda: 0.01, n: 30, filas: 7 }); m.hueso = CABEZA; m.esfera(12.4, GT.pelo3, { y: 105, z: -9, sy: 0.88, n: 11 }).torno([[8.4, -2], [11.6, 0], [8.4, 2]], GT.turq, { y: 97.4, z: -7, n: 14 }); m.sin(() => m.tubo([[-9, 104, 0.6], [-2, 110, 1.4], [7, 113, -3]], 1, '#5a4c58', { n: 4, tramos: 8 }));
        { // lo que lleva
          // El coco abierto, con su pajilla.
          m.hueso = m.enMano[1]; m.en({ x: 21, y: 40.6, z: 26.6 }, () => { coco(m, 10.4, 2, true); m.cil(0.95, 0.95, 15, GT.pajilla, { x: 1.8, y: 13.4, rz: -0.3, rx: -0.12, n: 6 }).cil(0.95, 0.95, 5.4, GT.pajilla, { x: 6, y: 21, z: -1, rz: -1.2, n: 6 }); });
          // El machete solo se ve cuando está en su puesto, con el carretón al lado (suyas-arrecife.js).
          m.hueso = SUELTO; machete(m);
        }
        m.hueso = CUERPO;
      });
    },
    /** Quien hace vidrio de mar: alto y flaco, lente de latón en la frente, chiva cana, delantal de cuero hasta abajo con frascos de colores y, a la espalda, un arco de palo lavado del que cuelgan los hilos de vidrio de mar. */
    vidriero(m) {
      const B = { manga: GT.agua, puno: GT.cuero2, largo: 0.8 };
      base(m, { orejas: 'arriba', bigote: true, cejas: '#a59db1', pantalon: '#4a3a34', bota: GT.cuero2, brazos: [{ ...B, codo: [-28, 34, 7], agarra: { p: [-25, 34, 22], eje: [0.05, 1, 0.12] } }, B] }, () => {
        prenda(m, GT.agua, 14); P.delantal(m, GT.cuero, GT.cuero2, { alto: 43, bajo: 6.6, w: 1.5, mas: 2.4, wp: 0.5, cintura: 28 });
        m.torno([[13, 44.6], [19.4, 45.2], [19, 48.4], [12, 52]], GT.agua2, { sz: 0.95, n: 24 }); { const p = enRopa(0, 45.6, 2.6); for (const l of [-1, 1]) m.esfera(1, GT.sol, { x: 4 * l, y: 45.4, z: p[2], sx: 4.4, sy: 3, sz: 1.7, rz: 0.2 * l, n: 10 }); m.esfera(1.8, GT.sol2, { y: 45.4, z: p[2] + 1, n: 8 }); }
        // La cartuchera de frascos: cada uno con pedacitos de un color.
        for (const [a, c] of [[-0.78, '#2fbf9a'], [-0.26, '#4fa3ff'], [0.26, '#ff8f5a'], [0.78, '#b98af0']]) { const p = enRopa(a, 20.6, 5.2); m.en({ x: p[0], y: 20.6, z: p[2], ry: a }, () => { m.torno([[0, -5.4], [3.6, -5.2], [4.1, -4.2], [4.1, 2.4], [2.8, 4], [2.8, 5]], (_x, y) => (y > 1.4 ? '#e4f4f0' : c), { n: 12 }).cil(3.1, 2.9, 2.4, GT.madera3, { y: 6, n: 10 }); m.sin(() => m.esfera(1, '#ffffff', { x: -1.8, y: 0, z: 3.5, sx: 0.6, sy: 2, sz: 0.4, n: 5 })); }); }
        P.cinto(m, 18.4, 2.6, GT.cuero2, 4.4);
        // El pelo cano a los lados, la chiva en punta y el bigote fino.
        m.hueso = CABEZA; for (const l of [-1, 1]) for (const [x, y, z, r] of [[29.4, 78, -6, 6.4], [30, 69, -9, 6.6], [27.4, 61, -13, 6], [21, 62, -22, 6.4], [24, 74, -20, 7], [10, 60, -28, 6.2]]) m.esfera(r, y % 2 ? GT.cana : '#d6cfdc', { x: x * l, y, z, n: 9 });
        // La chiva: tres mechones blandos que se juntan y terminan redondos, no una punta.
        for (const [x, r, L, c] of [[-3.8, 3.7, 9.4, '#d6cfdc'], [3.8, 3.7, 9.4, '#d6cfdc'], [0, 4.7, 12.6, GT.cana]]) m.tubo([[x, 54, 24.2 + (x ? 0 : 1.4)], [x * 0.9, 54 - L * 0.5, 27.2 + (x ? 0 : 1.6)], [x * 0.5, 54 - L, 26.8 + (x ? 0 : 1.4)]], (t) => r * (1 - 0.42 * t), c, { n: 8, tramos: 6 }); K.bigote(m, '#d6cfdc', 0.78);
        // La lente, en su banda de cuero, alzada sobre la frente.
        m.torno([[29, -2.2], [31, -1.8], [30.8, 1.8], [28.6, 2.4]], GT.cuero2, { y: 86, z: -1, sz: 0.9, rx: -0.14, n: 30 });
        m.en({ x: 0, y: 96, z: 22.4, rx: -0.44 }, () => { m.pon(new T.TorusGeometry(9.6, 1.9, 8, 24), GT.laton, {}).torno([[8.4, -3], [9.8, -3], [10.6, 0], [8.8, 0]], GT.laton, { rx: PI / 2, n: 20 }).cil(1.7, 2, 6, GT.laton, { y: -11.4, n: 8 }); m.sin(() => m.pon(new T.SphereGeometry(1, 16, 8), ['#66c8d8', '#d8fbf6'], { sx: 8.8, sy: 8.8, sz: 2.4 }).esfera(1, '#ffffff', { x: -3, y: 3.4, z: 2.2, sx: 1.9, sy: 1.2, sz: 0.5, rz: 0.6, n: 7 })); });
        { // lo que lleva
          // Las pinzas, con el pedacito que está escogiendo.
          m.hueso = m.enMano[0]; m.en({ x: -25, y: 34, z: 22, rx: 0.12 }, () => { for (const s of [-1, 1]) m.tubo([[1.9 * s, -10, 0], [1.6 * s, 6, 0], [2.8 * s, 14, 0], [0.8 * s, 21, 0]], 1.05, GT.hierro, { n: 5, tramos: 10 }); m.torno([[0, -1.6], [2.4, -1], [2.4, 1], [0, 1.6]], GT.laton, { y: 7, n: 8 }).pon(new T.IcosahedronGeometry(5.2, 1), '#3fd0a4', { y: 25.4, sz: 0.5, sx: 1.1, rz: 0.3 }); m.sin(() => m.esfera(1, '#d9fff0', { x: -1.6, y: 27, z: 2.5, sx: 1.6, sy: 0.9, sz: 0.4, n: 6 })); });
          // El arco: dos palos lavados que salen de la espalda, se juntan arriba de la cabeza y cargan nueve hilos de vidrio. Va detrás: ninguno pasa por la cara.
          m.hueso = CUERPO; const arco = [[-15, 26, -27], [-31, 60, -25], [-50, 93, -21], [-40, 122, -19], [0, 135, -19], [40, 123, -19], [50, 94, -21], [31, 60, -25], [15, 26, -27]], C = new T.CatmullRomCurve3(arco.map((p) => new T.Vector3(...p)));
          m.tubo(arco, (t) => 2.7 - 0.5 * sin(t * 19) ** 2, (_x, _y, _z, i) => (i % 8 < 4 ? GT.madera3 : '#b3906a'), { n: 6, tramos: 40 }); m.caja(34, 4, 4, GT.madera2, { y: 30, z: -26 }).cil(1, 1.7, 8, GT.madera3, { x: -51, y: 98, z: -20, rz: 0.9, n: 6 }).cil(1, 1.6, 7, GT.madera3, { x: 33, y: 129, z: -19, rz: -0.5, n: 6 }); for (const l of [-1, 1]) correa(m, [[0.6 * l, 30], [0.72 * l, 42], [1.3 * l, 50.6], [2.3 * l, 49], [2.7 * l, 38]], 1.7, GT.cuero2, 3);
          m.hueso = SUELTO; const COL = ['#2fbf9a', '#ff8f7a', '#4fa3ff', '#ffd45c', '#b98af0', '#e9fff6', '#36c6d6'];
          [[0.33, 5], [0.385, 5], [0.43, 2], [0.465, 2], [0.5, 2], [0.535, 2], [0.57, 2], [0.615, 5], [0.67, 5]].forEach(([u, n], i) => { const p = C.getPoint(u), pasoY = 9.6, y0 = p.y - 2.4; m.sin(() => m.tubo([[p.x, y0, p.z + 1], [p.x, y0 - pasoY * n, p.z + 1]], 0.45, GT.soga, { n: 3, tramos: 1, tapas: false })); for (let j = 0; j < n; j++) m.esfera(5.3 - (j % 2) * 0.8, COL[(i * 3 + j) % 7], { n: 7, m: 5, x: p.x, y: y0 - 5.4 - j * pasoY, z: p.z + 1, sz: 0.42, sx: j % 2 ? 1.1 : 0.86, rz: i + j * 1.3, ry: 0.3 * sin(i * 2 + j) }); });
        }
        m.hueso = CUERPO;
      });
    },
    /** El chiquitín de la tabla: camiseta de sol, calzoneta ancha, el pelo aclarado por el sol, revuelto y mojado, arena en las patas y una tabla más alta que él. */
    surfito(m) {
      const B = { manga: GT.melon, puno: GT.sol, largo: 0.58 };
      base(m, { orejas: 'lado', boca: 'diente', cejas: GT.rubio2, brazos: [B, { ...B, codo: [27.6, 34, 3], agarra: { p: [31.4, 25, 11.4], eje: [0, 1, 0.05] }, dedos: [-0.2, -0.5, 0.9] }] }, () => {
        prenda(m, GT.melon, 17); m.torno([[anchoTorso(29) + 1.8, 28.6], [anchoTorso(31) + 2.5, 29.2], [anchoTorso(35) + 2.5, 35.4], [anchoTorso(36) + 1.8, 36]], GT.sol, { sz: FONDO + 0.02, n: 30 }); m.torno([[12, 46.4], [17.6, 47.4], [17.2, 50], [12, 52]], GT.sol, { sz: 0.95, n: 22 });
        m.torno([[0, 8.4], [12, 8.4], [21, 10.4], [25.4, 14], [26, 18.4], [24, 21.4], [0, 21.4]], GT.turq, { sz: FONDO + 0.04, n: 28 }).torno([[24.4, 19.4], [26.2, 20], [25.8, 22.4], [23.6, 23]], GT.cal, { sz: FONDO + 0.04, n: 28 });
        m.sin(() => { for (const [a, y] of [[-0.8, 15.6], [0.2, 14.6], [1, 16], [2, 15.4], [3, 15], [4, 15.6]]) { const R = 26; m.en({ x: sin(a) * R, y, z: cos(a) * R * 0.92, ry: a }, () => { for (let k = 0; k < 5; k++) m.esfera(1, GT.cal, { x: cos(k * 1.257) * 2.1, y: sin(k * 1.257) * 2.1, sx: 1.7, sy: 1.7, sz: 0.7, n: 6 }); m.esfera(1.1, GT.sol, { z: 0.6, n: 6 }); }); } });
        // Las perneras anchas, hasta media pata; y la arena que trae pegada.
        for (const l of [-1, 1]) { m.hueso = l < 0 ? PATA_I : PATA_D; m.cil(10.2, 11.8, 10, GT.turq, { x: 10.4 * l, y: 12.6, n: 14 }).torno([[10.4, -1.2], [12.5, -0.8], [12.4, 1.2], [10.4, 1.4]], GT.cal, { x: 10.4 * l, y: 8.2, n: 14 }); m.hueso = l < 0 ? PIE_I : PIE_D; m.sin(() => { for (const [x, y, z, r] of [[-5, 6.4, 12, 2.4], [3, 8, 9.4, 2.8], [6.4, 4.4, 12.6, 2.2], [-2, 4.6, 14.8, 1.8], [8.6, 6, 4, 2.2], [-7.6, 4.4, 6, 2]]) m.esfera(1, '#c99556', { x: (9.6 + x * 0.86) * l, y, z: z - 1.4, sx: r, sy: r * 0.62, sz: r, n: 6 }); }); } m.hueso = CUERPO;
        // Un collar de conchita.
        { const p = enRopa(0, 41.4, 1); correa(m, [[-1.5, 49], [-0.6, 44.4], [0, 42.6], [0.6, 44.4], [1.5, 49]], 0.7, GT.cuero, 0.6); m.en({ x: 0, y: 39, z: p[2] + 0.4 }, () => P.conchita(m, 4.6, GT.fiusha)); }
        // El pelo: mechones sueltos, cada uno para su lado, café en la raíz y claros en la punta. Mojados: terminan en pico y tres se pegan a la frente. Entre ellos salen las dos orejas.
        P.pelo(m, GT.rubio2, { frente: 0.56, lado: 1.06, nuca: 2, g: 1.035, onda: 0.02, ondas: 7, n: 26, filas: 6 }); m.hueso = CABEZA;
        // Cada mechón va acostado sobre la cabeza, de la coronilla hacia afuera, y despega la punta: [desde qué ángulo, a qué altura, cuánto dobla, cuánto baja, cuánto despega, grueso].
        const cuero_ = (a, t, k) => { const s = sin(t); return [sin(a) * s * 30 * k, 71 + cos(t) * 26.5 * k, cos(a) * s * 27 * k]; }, mechon = (a, t, da, dt, sale, r) => m.tubo([0, 0.3, 0.62, 1].map((q) => cuero_(a + da * q * q, t + dt * q, 1.05 + sale * (0.35 * sin(PI * q) + q ** 3))), (q) => r * (0.72 + 0.6 * sin(PI * min(1, q * 1.25))) * (1 - q ** 3) + 0.3, (_x, _y, _z, i) => (i < 14 ? GT.rubio2 : i < 35 ? GT.rubio : '#f0c878'), { n: 6, tramos: 7, tapas: false });
        for (const q of [[-0.35, 0.16, -0.55, 0.72, 0.2, 5.6], [0.3, 0.12, 0.5, 0.74, 0.22, 5.8], [0, 0.2, 0.18, 0.76, 0.12, 5.2], [-1.05, 0.2, -0.35, 0.74, 0.26, 5.6], [1.1, 0.2, 0.4, 0.74, 0.26, 5.6], [-1.9, 0.2, -0.3, 0.86, 0.24, 5.8], [1.9, 0.2, 0.3, 0.86, 0.24, 5.8], [2.75, 0.2, 0.3, 0.9, 0.22, 5.8], [-2.75, 0.2, 0.25, 0.9, 0.22, 5.8], [-2.1, 0.86, 0.2, 0.84, 0.16, 5.6], [2.1, 0.86, -0.2, 0.84, 0.16, 5.6], [2.75, 0.86, -0.18, 1, 0.18, 5.8], [-2.75, 0.86, 0.2, 1, 0.18, 5.8], [3.14, 0.9, 0.12, 1.02, 0.16, 5.8], [-1.5, 0.62, -0.1, 0.62, 0.18, 4.8], [1.5, 0.62, 0.1, 0.62, 0.18, 4.8]]) mechon(...q);
        for (const [x, z, dx, dz, h] of [[-4, 2, -11, 5, 12], [3, -1, 7, -4, 15], [6, 4, 14, 6, 9]]) m.tubo([[x, 96, z], [x + dx * 0.25, 96 + h * 0.8, z + dz * 0.3], [x + dx, 96 + h, z + dz]], (q) => 4.2 * (1 - q) ** 0.6 + 0.3, (_x, _y, _z, i) => (i < 21 ? GT.rubio : '#f0c878'), { n: 6, tramos: 6, tapas: false }); // los remolinos que no se dejan peinar
        m.sin(() => { for (const [x, y, z] of [[-34, 88, 6], [36, 88, 4], [-30, 78, -14]]) m.esfera(1, '#9fe3f2', { x, y, z, sx: 1.2, sy: 1.9, sz: 1.1, n: 7 }); });
        m.hueso = m.enMano[1]; m.bloque(6, 9, 3.4, '#ffb9c9', { x: 31.4, y: 25, z: 11.4, r: 1.3 }); // la pastilla de cera
        m.hueso = CUERPO;
      });
    },
  };
};
