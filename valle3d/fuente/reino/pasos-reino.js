// Por dónde andan los diez, que llevan capa, cubetas, un caracol o un halcón en la mano. Va en el archivo aparte: lo común no cambia.
import { ANCHA, FIJOS, holgados as deSiempre } from './camina.js';

const { ceil, hypot, max, min } = Math, AIRE = 0.1;
// Además de la puerta de la iglesia tienen otra, por detrás de la última casa, junto al arranque del camino. Cada quien toma la que le queda más cerca: así nadie cruza la plaza entera para irse, ni pasa por delante
// de quien se queda.
const DERECHA = { x: -16, z: 100.5, sigue: [[-14.1, 97.4], [-13.7, 92.2], [-15, 88.4], [-19, 87.4]] };
/** En diciembre el árbol grande está justo ahí: se toma el camino del castillo y se dobla por detrás del árbol. */
const POR_EL_CAMINO = { x: -17.2, z: 103.3, sigue: [[-12.6, 99.9], [-9.2, 95.8], [-8.8, 91], [-10.6, 87.6], [-14.6, 87.2]] };
export const abrePuerta = (navidad) => { ANCHA[1] = navidad ? POR_EL_CAMINO : DERECHA; };
abrePuerta(false);
/** Los muebles, con `mas` metros de más. Lo común solo ensancha los redondos: los puestos, que son largos, también le daban en la cabeza a quien pasaba por delante. Y entre el kiosco y la fuente no cabe una capa. */
const holgados = (mas, estorbos = []) => [
  ...(mas > 1.5 ? [[-45.4, 100.3, 2.4]] : []), ...deSiempre(mas, estorbos).map(([x, z, r]) => [x, z, r + AIRE]),
  ...[...FIJOS, ...estorbos].filter((e) => e.length === 4 && e[0] > -45 && e[1] < -20 && e[2] > 94).flatMap(([a, b, c, d]) => { const n = max(1, ceil(b - a)), r = (d - c) / 2; return Array.from({ length: n + 1 }, (_, i) => [a + r + ((b - a - 2 * r) * i) / n, (c + d) / 2, r + 0.5 + mas + AIRE]); }),
];
/**
 * Lo que le falta de sitio a quien pasa junto a un mueble con las manos ocupadas: a qué hora y hacia dónde se hace a un lado. `donde(u)`: por dónde va. Una banca, la pila o una mesa quedan por debajo de las manos:
 * ahí cuenta solo el cuerpo.
 */
function alMueble(donde, t0, t1, ancho, estorbos = []) {
  const L = [], H = 0.5;
  for (const e of [...FIJOS, ...estorbos]) {
    if (e[0] === -17.4 && e[1] === 97.1) continue; // el árbol de esa esquina es del pueblo; en el reino no está
    const recto = e.length === 4, alto = recto || e[2] < 0.2 || (e[2] > 2 && e !== FIJOS[0]), pide = (recto ? 0 : e[2]) + (alto ? 1.15 + ancho * 0.8 : 0.78) + H;
    let d0 = pide - 0.06, m = null;
    for (let u = t0; u < t1; u += 0.12) {
      const [x, z] = donde(u), a = recto ? min(max(x, e[0]), e[1]) : e[0], b = recto ? min(max(z, e[2]), e[3]) : e[1], d = hypot(x - a, z - b);
      if (z > 94 && d < d0) { d0 = d; m = [u, x - a, z - b]; }
    }
    if (m && d0 > 0.1) L.push({ t: m[0], x: (m[1] / d0) * (pide - d0), z: (m[2] / d0) * (pide - d0) });
  }
  return L;
}
/** La ronda entra a su vuelta por detrás de donde le toca y ya en la dirección en que va: si no, el caracol llegaba de frente a la pila y ahí doblaba. */
const alPaso = (s, P, [x, z], [x2, z2]) => {
  const l = hypot(x2 - x, z2 - z), [fx, fz] = FIJOS[0], r = hypot(x - fx, z - fz); if (s.quien !== 'ronda' || l < 0.15 || P.length < 2) return;
  const [dx, dz, nx, nz] = [(x2 - x) / l, (z2 - z) / l, (x - fx) / r, (z - fz) / r];
  const [ax, az] = P.at(-2), p = (d, n) => [x - dx * d + nx * n, z - dz * d + nz * n];
  P.splice(-1, 0, ...[...((ax - x) * dx + (az - z) * dz > 0 ? [p(1, 3.4), p(4, 3.2)] : []), p(3.4, 1.1), p(1.6, 0.2)].filter(([a, b]) => FIJOS.every((e) => e === FIJOS[0] || e.length === 4 || hypot(a - e[0], b - e[1]) > e[2] + 1.5))); // si viene de frente, dobla por fuera
};
/** `salen` indica quién espera y cuántos segundos antes de echar a andar. `ancho` deja más metros a quien los necesita.
 * `porGuion` deshace empates según el reparto de los dos momentos. Con `-dic`, lo de diciembre. */
export const TURNOS = {
  'aguacero>charcos': { salen: { osezno: 6 } },
  'canicula>vuelo': { salen: { osezno: 1 } },
  '>villancico': { salen: { osezna: 1 } },
  '>villancico-dic': { salen: { vidriera: 2 }, ancho: { heraldo: 0.4 } },
  'abuelos>guardia': { salen: { vidriera: 3 } },
  'aguacero>malabares': { salen: { osezna: 0.5, reina: 2.5, ronda: 3.5 } },
  'comereal>sobremesa': { salen: { cantero: 2, cartero: 1 } },
  'comereal>sobremesa-dic': { salen: { cantero: 1, heraldo: 2, juglar: 0.5 }, ancho: { cartero: 0.4 } },
  'aniversario>guardia-dic': { salen: { cantero: 1.5, heraldo: 2, maestra: 3.5, musico: 1 }, ancho: { osezna: 0.4 } },
  'aniversario>posada': { salen: { dama: 1 } },
  'anuncio>guardia': { ancho: { ronda: 0.2, vidriera: 0.4 } },
  'anuncio>guardia-dic': { salen: { ronda: 1.5 } },
  'arbol>siestareal': { salen: { cantero: 2 } },
  'bienvenida>guardia': { salen: { musico: 1.5 } },
  'cafe>guardia': { salen: { musico: 4 }, ancho: { cantero: 0.2 } },
  'cenareal>misareal-dic': { salen: { aguadora: 2.5, cartero: 4, maestra: 3.5, osezna: 1.5, osezno: 2.5, reina: 0.5 }, ancho: { aguadora: 0.4, cantero: 0.6, osezno: 0.4, reina: 0.2, vidriera: 0.4 } },
  'cine>velada': { salen: { pescalibros: 2.5, vidriera: 3 }, ancho: { vidriera: 0.2 } },
  'comal>velada': { porGuion: true, salen: { cantero: 2.5, osezna: 2, pescalibros: 3 } },
  'compras>guardia-dic': { ancho: { heraldo: 0.2 } },
  'concurso>malabares': { salen: { maestra: 1.5 } },
  'cuelga>guardia': { salen: { musico: 3 } },
  'cuentos>velada': { salen: { pescalibros: 3 } },
  'cuentos>velada-dic': { salen: { globero: 1, reina: 2 }, ancho: { osezna: 0.4, osezno: 0.4 } },
  'domingoreal>gloria': { salen: { osezno: 0.5 } },
  'domingoreal>guardia-dic': { salen: { cantero: 1, colmenera: 2, ronda: 1.5 } },
  'domingoreal>vidrio': { salen: { musico: 1.5 }, ancho: { cartero: 0.4 } },
  'domingoreal>vidrio-dic': { salen: { abuela: 1.5, cantero: 1, colmenera: 3, halconera: 3.5 }, ancho: { aguadora: 0.4, heraldo: 0.4 } },
  'dulces>fogata': { salen: { panadera: 2, maestra: 1 } },
  'dulces>velada': { salen: { panadera: 1.5, ronda: 2.5, vidriera: 3.5 } },
  'estrena>guardia-dic': { salen: { ronda: 1.5 } },
  'feria>guardia': { salen: { heraldo: 0.5, osezna: 3.5, reina: 4, ronda: 2 } },
  'feria>guardia-dic': { salen: { halconera: 1, heraldo: 3, panadera: 2.5, reina: 4, ronda: 3 } },
  'fotografo>guardia': { salen: { osezna: 3 } },
  'genesis>guardia-dic': { salen: { vidriera: 3.5 } },
  'guarda>villancico-dic': { salen: { cantero: 3, reina: 1, vidriera: 4 } },
  'guardia>comereal-dic': { salen: { osezna: 4, ronda: 1.5, vidriera: 3 } },
  'inaugura>guardia': { salen: { vidriera: 3.5 } },
  'lectura>guardia': { salen: { musico: 3.5 } },
  'libros>malabares-dic': { salen: { abuela: 4, colmenera: 1, juglar: 2.5, osezna: 2, vidriera: 0.5 }, ancho: { osezno: 0.3 } },
  'limpia>guardia-dic': { salen: { ronda: 3.5 }, ancho: { osezna: 0.4 } },
  'maestro>guardia': { salen: { ronda: 2 } },
  'malabares>comal': { salen: { reina: 2, vidriera: 3 } },
  'malabares>libros': { salen: { cantero: 2, heraldo: 0.5 } },
  'malabares>libros-dic': { salen: { cantero: 4, juglar: 1, osezna: 2.5 }, ancho: { vidriera: 0.2 } },
  'malabares>villancico-dic': { salen: { juglar: 3, osezna: 3, osezno: 3, vidriera: 1 } },
  'mangos>guardia': { salen: { musico: 3 } },
  // (772) La maestra termina de acercarse a los tomates. El músico sale por detrás antes de que entren la colmenera y el cantero.
  'mercado>feria': { salen: { maestra: 1, colmenera: 10, cantero: 16 } },
  'meta>domingoreal': { salen: { juglar: 2 } },
  'meta>malabares': { salen: { cantero: 2, vidriera: 2 } },
  'meta>malabares-dic': { ancho: { osezno: 0.6 } },
  'meta>siestareal': { salen: { osezno: 3 } },
  'meta>siestareal-dic': { salen: { osezno: 3 } },
  'meta>velada': { ancho: { pescalibros: 0.6 } },
  'meta>vidrio': { salen: { juglar: 1.5 } },
  'meta>vuelo': { ancho: { maestra: 0.6 } },
  // El cantero ya ha dado la vuelta y la aguadora ha llegado cuando pasa la vidriera con su muestra.
  'misa>misareal-dic': { salen: { vidriera: 10 }, ancho: { cantero: 0.6, vidriera: 0.4 } },
  'misareal>docereal-dic': { salen: { cantero: 1.5 }, ancho: { osezno: 0.3 } },
  'musicos>velada': { salen: { panadera: 1, vidriera: 1.5 } },
  'pinta>guardia-dic': { salen: { musico: 4 } },
  'pizarra>villancico-dic': { salen: { abuela: 3, reina: 4 }, ancho: { colmenera: 0.4, vidriera: 0.6 } },
  'playa>guardia': { salen: { musico: 1.5 }, ancho: { heraldo: 0.2 } },
  'posada>velada-dic': { salen: { cartero: 2, osezna: 1 } },
  'ramos>guardia': { salen: { panadera: 1 } },
  'reparte>villancico-dic': { salen: { cartero: 3, colmenera: 0.5, heraldo: 0.5, musico: 1.5, vidriera: 2.5 } },
  'siestareal>obra': { salen: { panadera: 1 } },
  'siestareal>malabares': { salen: { ronda: 0.5 } },
  'siestareal>malabares-dic': { salen: { abuela: 2, juglar: 3.5, osezna: 0.5, vidriera: 2 } },
  'siestareal>vuelo': { salen: { cantero: 0.5 } },
  'siestareal>vuelo-dic': { salen: { halconera: 2.5 }, ancho: { maestra: 0.4 } },
  'sobremesa>malabares': { salen: { colmenera: 2 } },
  'sobremesa>malabares-dic': { salen: { osezna: 1, osezno: 1 } },
  'sobremesa>mejenga': { salen: { osezno: 3 } },
  'sobremesa>paletero': { salen: { abuela: 2.5, halconera: 2 } },
  'sobremesa>sombreros': { salen: { maestra: 2.5 } },
  'sobremesa>tamales-dic': { salen: { heraldo: 3.5 } },
  'sobremesa>vuelo-dic': { salen: { halconera: 1.5, maestra: 4 } },
  'tamales>cenareal': { salen: { maestra: 1 } },
  'velada>apagon': { salen: { musico: 3 } },
  'vidrio>anuncio-dic': { salen: { osezna: 3.5 } },
  'villancico>cuentos-dic': { salen: { maestra: 2.5, osezno: 3, reina: 2 } },
  'villancico>posada-dic': { salen: { colmenera: 2, globero: 1 } },
  'villancico>velada-dic': { salen: { heraldo: 2 } },
  'voceador>guardia': { salen: { musico: 4 } },
  'voceador>guardia-dic': { salen: { heraldo: 3.5, musico: 4 }, ancho: { heraldo: 0.6 } },
  'vuelo>comal': { salen: { cantero: 2.5, halconera: 1.5 } },
  'vuelo>concurso': { salen: { osezna: 1 } },
  'vuelo>libros': { salen: { osezno: 3, reina: 3.5 }, ancho: { aguadora: 0.2, cartero: 0.2, maestra: 0.6, pescalibros: 0.6 } },
  'vuelo>libros-dic': { salen: { heraldo: 1, vidriera: 2 }, ancho: { heraldo: 0.6, osezno: 0.6 } },
  'vuelo>mejenga': { salen: { halconera: 1.5 } },
  'abrepuertas>leccion': { porGuion: true, salen: { aguadora: 2 } },
  'docereal>noche-dic': { salen: { osezno: 2 } },
  'vuelo>cocina': { salen: { halconera: 1 } },
  'comal>telescopio': { salen: { cantero: 1 } },
  'domingoreal>genesis-dic': { salen: { reina: 1 } },
  'domingoreal>voceador': { salen: { aguadora: 1 } },
  'velada>luna': { salen: { musico: 3 } },
  'amistad>velada': { salen: { vidriera: 4 } },
  'vuelo>villancico-dic': { salen: { reina: 2 } },
  'abrepuertas>cruz': { salen: { aguadora: 1 } },
  'inaugura>siestareal': { salen: { panadera: 3.5 } },
  'villancico>fogata-dic': { salen: { cartero: 2.5 } },
  'comal>fogata-dic': { salen: { osezno: 3.5 } },
  // (817) Medidos con días enteros: `movimiento.mjs --dias`.
  'aguacero>comal': { salen: { juglar: 2 } }, 'comal>fogata': { salen: { maestra: 1 } },
};
const turnos = (de, k, navidad) => (navidad && TURNOS[`${de}>${k}-dic`]) || TURNOS[`${de}>${k}`];
export const fino = { holgados, alMueble, alPaso, turnos };
