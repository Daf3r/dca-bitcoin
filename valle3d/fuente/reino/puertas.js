// (651) Las tres puertas, que son los campamentos: la de abajo, el arco del árbol y la de la capital; y la casa de la guardia.
import * as T from 'three';
import { ARO, caraBola, caraPlana } from './canteria.js';
import { cuentaUna } from './casas.js';
import { luces } from './guardia.js';
import { arco, BLANCA, dovelas, farolon, FLOR, FUEGOS, P, PIEDRAS, REJA, S, TECHOS_DE, todos, torre } from './taller.js';
import { mezcla, semilla } from './util.js';
// ── Las tres puertas: tres sitios distintos ──
export function puertaUno([x, z, y, ry]) { // Dos torres redondas y gordas, con sus hojas abiertas: aquí se entra.
  todos({ x, y, z, ry }, () => {
    S.pon(arco(8.2, 9.6, 5.4, 8.4, 2.2), PIEDRAS[1]); dovelas(5.4, 8.4, 1.16); S.bloque(8.4, 0.5, 2.7, '#f6edd8', { y: 9.7, r: 0.08 }); for (let i = 0; i < 4; i++) S.bloque(1, 0.8, 0.5, '#f6edd8', { x: -2.4 + i * 1.6, y: 10.3, z: 1.1, r: 0.07 });
    // El rastrillo: se recoge en lo alto del arco cuando «Tú» llega.
    REJA.en({ x, y, z, ry }, () => { for (let i = 0; i < 7; i++) REJA.bloque(0.2, 8.2, 0.2, '#5a4a40', { x: -2.4 + i * 0.8, y: 4.2, z: -0.6, r: 0.03 }).pon(new T.ConeGeometry(0.17, 0.5, 5).rotateX(Math.PI), '#d9c79a', { x: -2.4 + i * 0.8, y: 0.05, z: -0.6 }); for (let i = 0; i < 8; i++) REJA.bloque(5.2, 0.18, 0.14, '#6d5a4c', { y: 0.9 + i, z: -0.6, r: 0.03 }); });
    for (const l of [-1, 1]) { S.pon(caraPlana(0.55, 0.8, 1.7, 8), PIEDRAS[1], { x: l * 4.4, y: 0.55, z: 4.4 }); P.torno([[0, 0], [0.5, 0.05], [0.95, 0.5], [1.02, 0.72], [0.9, 0.7], [0, 0.5]], '#5a4a40', { x: l * 4.4, y: 1.35, z: 4.4, n: 12 }); FUEGOS.push(new T.Vector3(l * 4.4, 1.95, 4.4).applyMatrix4(P.m)); }
    // Los banderines, de argolla a argolla, por debajo del arco. (659) Antes iban de poste a poste, y un poste cruzaba la casa verde.
    P.tubo([[-2.42, 7.05, -1.35], [-1.2, 6.5, -1.35], [0, 6.32, -1.35], [1.2, 6.5, -1.35], [2.42, 7.05, -1.35]], 0.04, '#7a5a3c', { n: 4, tramos: 12 }); for (let i = 1; i < 10; i++) { const u = i / 5 - 1; P.pon(new T.CircleGeometry(0.29, 3).rotateZ(-Math.PI / 2), ['#d9382f', '#fff3dc', '#2f8a7c', '#f0a216'][i % 4], { x: u * 2.42, y: 6.12 + 0.73 * u * u, z: -1.33, sy: 1.5 }); }
  });
  const c = Math.cos(ry), s = Math.sin(ry); for (const l of [-1, 1]) torre(x + l * 4.75 * c, z - l * 4.75 * s, y - 3.4, y + 9.4, 1.8, { techo: 2, luces: 3, mira: ry, tono: l + 1, ancha: 1.42, bola: false, tejas: TECHOS_DE[0][0] });
  for (const l of [-1, 1]) farolon(x + l * 3.2 * c + 1.5 * s, y + 6.2, z - l * 3.2 * s + 1.5 * c, 0.34);
}
export function puertaDos([x, z, y, ry]) { // Un maquilishuat viejo que creció encima del arco: sus raíces lo abrazan y de las ramas cuelgan faroles.
  const az = semilla(37), COPAS = [['#c9558c', '#ffb0d2'], ['#d9689b', '#ffc6df'], ['#b9467c', '#f79ac4']], PALO = ['#5d3f2c', '#86603f'];
  todos({ x, y, z, ry }, () => {
    S.pon(arco(11.8, 11.8, 8.8, 10.8, 2.2), PIEDRAS[2]); dovelas(8.8, 10.8, 1.16, '#e8c98c'); S.bloque(12.4, 0.42, 2.7, '#f6edd8', { y: 11.9, r: 0.08 });
    for (const l of [-1, 1]) S.bloque(1.4, 18.2, 2.8, PIEDRAS[0], { x: l * 5.6, y: 2.1, r: 0.1 });
    P.en({ y: 2.2, sx: 1.4 }, () => {
    P.tubo([[-2.7, 9.4, 0.2], [-1.7, 10.9, 0.1], [-0.3, 11.9, 0], [0.5, 13.4, -0.2]], (t) => mezcla(1.05, 0.5, t), PALO, { n: 9, tramos: 12 });
    for (const [g, l] of [[0.36, [[-2.4, 10, 0.5], [-3.5, 9.9, 1.3], [-3.9, 8.6, 1.56], [-3.5, 6.6, 1.56], [-3.8, 4.6, 1.52]]], [0.3, [[-1.6, 10.4, 0.6], [0.6, 9.95, 1.4], [2.4, 9.8, 1.5], [3.4, 8.7, 1.56], [3.2, 7.2, 1.54]]], [0.36, [[-2.9, 9.9, 0.3], [-4.5, 9.7, 0.7], [-4.75, 7.9, 0.9], [-4.7, 5.8, 0.8]]], [0.3, [[2, 9.9, 1.4], [4.3, 9.6, 1.2], [4.72, 8, 1], [4.7, 6.8, 0.9]]], [0.3, [[-2, 10.2, 0.8], [-2.5, 9.8, 1.36], [-2.7, 9, 1.3], [-2.9, 8.1, 1.24]]]]) P.tubo(l, (t) => mezcla(g, 0.05, t ** 1.3), PALO, { n: 7, tramos: 16 });
    for (const l of [[[0.2, 12.4, 0], [2.2, 13.2, 0.4], [3.8, 13.3, 0.6]], [[-0.8, 11.6, 0], [-2.6, 12.9, 0.4], [-4, 13.1, 0.3]], [[0.2, 12.8, 0], [0.4, 14.2, 0.8]]]) P.tubo(l, (t) => mezcla(0.4, 0.14, t), PALO, { n: 7, tramos: 8 });
    for (let i = 0; i < 40; i++) { const a = az() * ARO, r = Math.sqrt(az()), u = Math.cos(a) * r, w = Math.sin(a) * r, s = mezcla(1.25, 0.8, r) * mezcla(0.85, 1.2, az()); FLOR.m = P.m; FLOR.pon(caraBola(s, i), COPAS[i % 3], { x: 1.7 + u * 4.5, y: 13 + (1 - r * r) * 1.8 + (az() - 0.5) * 0.9, z: w * 2.5, sy: 0.78, ry: az() * 6 }); }
    for (const [u, h, w] of [[-3.7, 11.5, 0.35], [-1.9, 11.4, 2.1], [2, 11.3, 2.1], [3.8, 11.1, 1.7]]) { P.cil(0.03, 0.03, 1.3, '#5d3f2c', { x: u, y: h + 0.8, z: w, n: 4 }); farolon(u, h, w, 0.26); }
    });
  });
}
export function puertaTres([x, z, y, ry]) { // La capital: dos pilares bajos con su farol dorado. Bajos a propósito: aquí nada se le cruza por delante a «Tú».
  todos({ x, y, z, ry }, () => { for (const l of [-1, 1]) { S.bloque(1.2, 2.2, 1.2, BLANCA, { x: l * 3.6, y: 0.9, r: 0.1 }).bloque(1.5, 0.34, 1.5, '#f3dfae', { x: l * 3.6, y: 2.1, r: 0.06 }); P.pon(caraPlana(0.3, 0.42, 0.5, 6), '#e8b64a', { x: l * 3.6, y: 2.5 }); farolon(l * 3.6, 3.1, 0, 0.42); } });
}
/** La casa de la guardia, en vez de la cabaña de troncos: aquí, sus vidrios y su farol; lo demás, en guardia.js. Cuenta como una casa, para que las que siguen conserven sus colores. */
export function guardia() { cuentaUna(); luces(); }
