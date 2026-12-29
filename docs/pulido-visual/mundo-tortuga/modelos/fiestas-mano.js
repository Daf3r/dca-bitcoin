// Lo que los vecinos llevan en las manos en las fiestas (en medidas de oso, 100 = su altura) y lo que se saca a la plaza (en metros). Se suma a EN_MANO de la app.
import { arma, boya, cos, CREMA, enCapa, MAR, Modelo, ORO, PI, resplandor, ROJO, sin, T, manta, ARO } from './fiestas-comun.js';
import { escalera, mesa, olla, puertaAbierta } from './enseres.js';
import { EN_MANO_ANO, tambor } from './enseres-ano.js';
import { carroza, ruedaDeConchas } from './fiestas-agosto.js';
import { alfombraDeArena } from './fiestas-santa.js';
import { arcoDeMeta, espiralesDeLuz } from './fiestas-meta.js';
import { corralDeNidos, cruzDeMar } from './fiestas-resto.js';
import { flor, velaEnConcha } from './fiestas-comun.js';
import { tortuguita } from './mar.js';
/** Una velita en su concha, en la palma. */
const velaDeConcha = (c = '#f9b7a6', c2 = CREMA) => () => { const m = new Modelo(), f = new Modelo(), [x, y, z] = velaEnConcha(m, f, 0, -3, 0, 9.5, [c, c2], { alta: 1.15 }), G = arma(m, null, f); G.add(resplandor([[x, y, z, 0.8]], '#ffb04a', 0.55)); return enCapa(G); };
/** El farol de boya: una boya de vidrio con su malla, colgada de una vara lavada. Con él se pide posada. */
const farolDeBoya = (c = '#7fe6d2') => (lado = 1) => { const m = new Modelo(), v = new Modelo(), g = -0.5 * lado, x = sin(0.5) * 33 * lado, y = cos(0.5) * 33 - 3; m.en({ rz: g }, () => m.cil(1.2, 1.3, 46, MAR.tronco3, { y: 9, n: 7 }).tubo([[0, 31, 0], [0, 35, 1.5], [0, 34, 4.5]], 0.9, MAR.tronco2, { n: 5 })); m.tubo([[x, y + 4, 4.5], [x, y - 2, 4.5]], 0.5, MAR.soga2, { n: 4, tramos: 2 }); v.esfera(11, c, { x, y: y - 13, z: 4.5, n: 14 }); m.en({ x, y: y - 13, z: 4.5 }, () => { for (let i = 0; i < 3; i++) m.pon(new T.TorusGeometry(11.3, 0.7, 4, 16), '#8a6a3c', { ry: (i * PI) / 3 }); m.pon(new T.TorusGeometry(11.3, 0.75, 4, 16), '#8a6a3c', { rx: PI / 2 }).cil(2.4, 2.8, 2.4, MAR.soga, { y: 11.8, n: 7 }).cil(1.4, 0.5, 5, ROJO, { y: -13.4, n: 5 }); }); const G = arma(m, v); G.add(resplandor([[x, y - 13, 9, 1.3]], c, 0.5)); return enCapa(G); };
/** Un guacal con arena teñida y su cucharita de concha, para llenar la alfombra. */
const guacal = (c = '#7e4bb5') => () => { const m = new Modelo(); m.torno([[0, -6], [7, -5], [12, 0], [13, 5], [12, 5], [10.5, 1]], ['#7a4a2a', '#b9813f'], { n: 16 }).torno([[11.8, 3.6], [6, 6.4], [0, 8]], c, { n: 14 }); return enCapa(arma(m)); };
/** Un ramo de flores de Difuntos o de Pascua, amarrado con soga. */
const manojo = (...t) => () => { const m = new Modelo(); if (t[0] === 1) t = t.slice(1); m.m.makeScale(1.25, 1.25, 1.25); m.cil(4.4, 1.8, 20, ['#3f7d34', '#67a850'], { y: -1, n: 7 }).cil(3.2, 3.0, 2.8, MAR.soga, { y: -3, n: 7 }).torno([[4, 7], [9, 10], [11.5, 14]], '#5f9f52', { n: 9 }).torno([[11.5, 14], [9, 10.2], [4, 7.4]], '#5f9f52', { n: 9 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? 3.4 + 2.2 * Math.sqrt(i) : 0; flor(m, cos(a) * r, 10 + 4.5 * (1 - r / 12), sin(a) * r * 0.8 + 1.6, 6.2, t[i % t.length], ORO, { rx: 0.7, ry: a * 0.2, n: 8, doble: i % 2 === 0 }); } return enCapa(arma(m)); };
/** La corona de concha y la banda de la reina de la carroza. Va en la frente y no tapa la cara. */
/** Una uva en su concha: doce, para las doce campanadas. */
const doceUvas = () => () => { const m = new Modelo(); for (const d of [false, true]) m.pon(...manta(3, 16, (i, j) => { const a = (j / 16) * ARO, r = [2, 9, 13.5, 12.4][i] * (i > 1 ? 1 + 0.07 * cos(a * 7) : 1); return [sin(a) * r * 1.1, [-5, -3, 3.4, 3][i], cos(a) * r, i === 2 ? CREMA : j % 2 ? '#f9b7a6' : CREMA]; }, d)); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 2.6 * Math.sqrt(i); m.esfera(2.9, i % 3 ? '#7a9e3c' : '#93b84e', { x: cos(a) * r, y: 1 + (i < 4 ? 2.4 : 0), z: sin(a) * r * 0.9, n: 8 }); } return enCapa(arma(m)); };
/** Una tortuguita recién nacida, en el suelo. */
const recien = (s = 0.34) => { const m = new Modelo(); m.en({ s: s * 2.05 }, () => tortuguita(m, { fina: false })); return enCapa(arma(m)); };
/** Una boya para colgar del árbol, en alto. */
const boyaDeArbol = (c = ROJO, c2 = CREMA) => () => { const m = new Modelo(); boya(m, 0, 4, 0, 9.5, c, c2, 16); m.pon(new T.TorusGeometry(2.4, 0.6, 4, 10), MAR.soga, { y: 17 }); return enCapa(arma(m)); };
/** Un tamal en su hoja de huerta, humeante no: en la palma. */
const tamal = () => () => { const m = new Modelo(); m.bloque(17, 6.5, 10, ['#3f8a4c', '#67ad5c'], { y: 2, r: 2.4 }).bloque(1.4, 7.2, 10.6, '#d9c27a', { x: 3, y: 2, r: 0.3 }).bloque(17.6, 7.2, 1.4, '#d9c27a', { y: 2, r: 0.3 }); return enCapa(arma(m)); };
/** Medio coco para brindar, con su pajilla. */
const cocoDeBrindis = () => () => { const m = new Modelo(); m.torno([[0, -7.5], [5, -6.4], [8.4, -2.4], [9.4, 2.6], [8.6, 3.2]], ['#4c8424', '#7fbf45'], { n: 14 }).torno([[8.7, 3.1], [7.4, 3.3], [6.8, 1.4], [0, 1.0]], (_x, y) => (y < 1.5 ? '#fdf6e8' : '#fffdf6'), { n: 14 }); m.tubo([[2, 0, 0], [3.4, 8, 0], [7.6, 11.5, 0]], 0.95, '#ff5f57', { n: 5, tramos: 7 }); return enCapa(arma(m)); };
export const DE_FIESTA = { banderitaD: () => EN_MANO_ANO.banderita()(1), boyaDeArbol, cocoDeBrindis, tamal, olla: () => olla(), mesaDeFiesta: () => mesa(true), mesaDeSiempre: () => mesa(false), escalera: () => escalera(4.2), puertaAbierta: () => puertaAbierta(-51.2, 95.2), tambor: () => tambor(), carroza: () => carroza(), rueda: () => ruedaDeConchas(), alfombraDeArena: () => alfombraDeArena(), arcoDeMeta: () => arcoDeMeta(), espiralesDeLuz: () => espiralesDeLuz(), corralDeNidos: () => corralDeNidos(), cruzDeMar: () => cruzDeMar(), velaDeConcha, farolDeBoya, guacal, manojo, doceUvas, recien };
