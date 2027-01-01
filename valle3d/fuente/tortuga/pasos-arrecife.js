// (831) Por dónde andan los diez, que llevan un arco de vidrio, un caracol o una red al hombro. Va en el archivo aparte: lo común no cambia.
import { ANCHA, FIJOS, holgados as deSiempre } from './camina.js';

const { ceil, hypot, max, min } = Math, AIRE = 0.1;
// Además de la puerta de la iglesia tienen otra, por detrás de la última casa: cada quien toma la que le queda más cerca. Así nadie cruza la plaza entera para irse, ni pasa por delante de quien se queda.
const DERECHA = { x: -16, z: 100.5, sigue: [[-14.1, 97.4], [-13.7, 92.2], [-15, 88.4], [-19, 87.4]] };
/** En diciembre el árbol grande está justo ahí: se toma el camino de la montaña y se dobla por detrás, entre él y el almendro. */
const POR_EL_CAMINO = { x: -17.0, z: 103.2, sigue: [[-12.4, 99.8], [-9.2, 95.8], [-8.8, 91], [-10.6, 87.4], [-14.6, 87.2]] };
export const abrePuerta = (navidad) => { ANCHA[1] = navidad ? POR_EL_CAMINO : DERECHA; };
abrePuerta(false);
/** Los muebles, con `mas` metros de más. Lo común solo ensancha los redondos: los puestos, que son largos, también le daban en la cabeza a quien pasaba por delante. */
const holgados = (mas, estorbos = []) => [
  ...deSiempre(mas, estorbos).map(([x, z, r]) => [x, z, r + AIRE]),
  ...[...FIJOS, ...estorbos].filter((e) => e.length === 4 && e[0] > -45 && e[1] < -20 && e[2] > 94).flatMap(([a, b, c, d]) => { const n = max(1, ceil(b - a)), r = (d - c) / 2; return Array.from({ length: n + 1 }, (_, i) => [a + r + ((b - a - 2 * r) * i) / n, (c + d) / 2, r + 0.5 + mas + AIRE]); }),
];
/** Junto a un mueble, con las manos ocupadas: a qué hora y cuánto se hace a un lado, para dejarle medio metro. `donde(u)`: por dónde va. Una banca, la pila o una mesa quedan por debajo de las manos: ahí cuenta solo el cuerpo. */
function alMueble(donde, t0, t1, ancho, estorbos = []) {
  const L = [];
  for (const e of [...FIJOS, ...estorbos]) {
    const recto = e.length === 4, alto = recto || e[2] < 0.2 || (e[2] > 2 && e !== FIJOS[0]), pide = (recto ? 0 : e[2]) + (alto ? 1.15 + ancho * 0.8 : 0.78) + 0.5; let d0 = pide - 0.06, m = null;
    for (let u = t0; u < t1; u += 0.12) { const [x, z] = donde(u), d = hypot(x - (recto ? min(max(x, e[0]), e[1]) : e[0]), z - (recto ? min(max(z, e[2]), e[3]) : e[1])); if (z > 94 && d < d0) { d0 = d; m = [u, x - (recto ? min(max(x, e[0]), e[1]) : e[0]), z - (recto ? min(max(z, e[2]), e[3]) : e[1])]; } }
    if (m && d0 > 0.1) L.push({ t: m[0], x: (m[1] / d0) * (pide - d0), z: (m[2] / d0) * (pide - d0) });
  }
  return L;
}
/** `salen`: quién espera y cuántos segundos antes de echar a andar. `ancho`: más metros a quien los necesita. Con `-dic`, lo de diciembre. */
export const TURNOS = {
  // A la fogata llegan primero los que se sientan más lejos: si no, le pasan por encima a quien ya se acomodó.
  'cantomar>fogata': { salen: { cartero: 9, musico: 9, osezna: 6 } },
  'almuerzoplaya>siestaplaya': { salen: { redera: 1 } },
  'almuerzoplaya>siestaplaya-dic': { salen: { coralero: 1 } },
  'amistad>frascos': { salen: { nidera: 1 } },
  'bienvenida>cocofrio': { salen: { lanchero: 2 }, ancho: { abuela: 0.2 } },
  'cafe>cocofrio': { salen: { cartero: 2, lanchero: 4 } },
  'cantomar>cuentos-dic': { salen: { vidriero: 4 } },
  'cartas>hamaca': { salen: { osezno: 5 } },
  'cenamar>misamar-dic': { salen: { coralero: 2, lanchero: 4, nidera: 1, redera: 1 } },
  'cepillada>antorcha': { salen: { cuidadora: 3 } },
  'cepillada>atolada': { salen: { cuidadora: 2 } },
  'cepillada>cosecha': { salen: { coralero: 1 } },
  'cepillada>musicos': { salen: { surfito: 1 } },
  'cepillada>tendedero': { salen: { vidriero: 2 } },
  'cepillada>tendedero-dic': { salen: { cuidadora: 5.5 } },
  'cine>frascos': { salen: { surfito: 1 } },
  'cocofrio>almuerzoplaya': { salen: { buza: 5.5 } },
  'cocofrio>almuerzoplaya-dic': { salen: { coralero: 1.5 }, ancho: { coralero: 0.4 } },
  'cocofrio>equilibrio': { salen: { buza: 1, lanchero: 1.5, panadera: 1 } },
  'cocofrio>hamaca': { salen: { globero: 8 } },
  'conchatecho>': { salen: { nidera: 0.5 } },
  // La de los cocos echa a andar cuando los tres hermanos ya dejaron la librería: parada en su puesto, los tapaba.
  'correo>almuerzoplaya': { salen: { coquera: 46 } },
  'correo>almuerzoplaya-dic': { salen: { buza: 0.5, coquera: 46 } },
  'cruz>conchatecho': { salen: { nidera: 0.5 } },
  'cuentos>frascos-dic': { ancho: { musico: 0.7 } },
  'dulces>frascos': { salen: { nidera: 0.5 } },
  'equilibrio>hamaca': { salen: { coquera: 1.5 } },
  'equilibrio>misadeplaya': { salen: { coquera: 0.5, redera: 0.5 }, ancho: { caracolero: 0.2, coquera: 0.2 } },
  'equilibrio>pinta-dic': { salen: { surfito: 1.5 } },
  'equilibrio>vivero': { salen: { buza: 5.5, coralero: 0.5 }, ancho: { coralero: 0.4 } },
  'equilibrio>vivero-dic': { salen: { buza: 2, coralero: 1 } },
  'farolitos>frascos': { salen: { surfito: 1 } },
  'fotografo>cocofrio': { salen: { panadera: 4 }, ancho: { lanchero: 0.2 } },
  'frascos>noche-dic': { salen: { nidera: 1 } },
  'hamaca>cepillada-dic': { salen: { coralero: 1, vidriero: 2 } },
  'lanchas>cocofrio': { salen: { buza: 2 }, ancho: { buza: 0.7 } },
  'lanchas>cocofrio-dic': { salen: { buza: 2 }, ancho: { buza: 0.7, lanchero: 0.2 } },
  'mangos>cocofrio': { salen: { lanchero: 1 } },
  'marea>anden': { salen: { surfito: 1 } },
  'marea>cartas': { salen: { surfito: 0.5 } },
  'marea>pinta': { salen: { surfito: 2 } },
  'misadeplaya>amistad': { salen: { redera: 3 }, ancho: { globero: 0.4 } },
  'misadeplaya>fotografo': { salen: { coquera: 1 } },
  'misadeplaya>genesis-dic': { salen: { coquera: 2, osezna: 2 } },
  'misadeplaya>gloria': { salen: { coquera: 1.5, redera: 0.5 }, ancho: { globero: 0.4 } },
  'misadeplaya>inaugura': { salen: { lanchero: 10, osezna: 1, redera: 1 } },
  'misadeplaya>voceador': { salen: { coquera: 0.5 } },
  'misadeplaya>voceador-dic': { salen: { coquera: 7 } },
  'nidos>aniversario-dic': { salen: { galan: 0.5 } },
  'nidos>arbol': { salen: { cuidadora: 2 } },
  'nidos>equilibrio': { salen: { lanchero: 5.5, surfito: 5.5 } },
  'nidos>equilibrio-dic': { salen: { cartero: 4, lanchero: 2 } },
  'nidos>marea': { salen: { cartero: 3 } },
  'nidos>marea-dic': { salen: { cartero: 2, nidera: 3 }, ancho: { cartero: 0.4 } },
  'nidos>lanchas-dic': { salen: { osezna: 1 } },
  'patria>cocofrio': { salen: { lanchero: 3 } },
  'pinta>cocofrio-dic': { salen: { lanchero: 7 }, ancho: { abuela: 0.7 } },
  'pizza>conchatecho': { ancho: { globero: 0.4 } },
  'pizza>frascos': { salen: { maestra: 3 } },
  'plancha>fogata': { salen: { osezno: 7, abuela: 2 } },
  'playa>tendedero': { salen: { cuidadora: 2 } },
  'ramos>cocofrio': { salen: { abuela: 7, lanchero: 7 } },
  'siestaplaya>concurso': { salen: { surfito: 3 } },
  'siestaplaya>padre': { salen: { surfito: 0.5 } },
  'siestaplaya>paletero': { salen: { surfito: 1 } },
  'siestaplaya>sombreros': { salen: { surfito: 0.5 } },
  'tamales>cenamar-dic': { ancho: { lanchero: 0.7 } },
  'tendedero>cantomar': { salen: { caracolero: 1 } },
  'tendedero>cantomar-dic': { salen: { caracolero: 1, cuidadora: 2 } },
  'tendedero>pizarra-dic': { salen: { caracolero: 5.5, cuidadora: 3 } },
  'vivero>anden': { salen: { abuela: 0.5 } },
  'vivero>correo': { salen: { coralero: 3 } },
  'vivero>correo-dic': { salen: { buza: 2, coralero: 7 } },
  'maestro>hamaca': { salen: { osezno: 5 } },
  'nidos>domingo-dic': { salen: { redera: 2 } },
  'boda>plancha': { salen: { novia: 7 } },
  'sombreros>tendedero': { salen: { cuidadora: 1 } },
  'misadeplaya>playa': { salen: { abuela: 0.5 } },
  'abuelos>hamaca': { salen: { osezno: 11 } },
  'noche>limpia-dic': { salen: { osezno: 0.5 } },
  'retrato>cena-dic': { salen: { maestra: 1 } },
  'posada>aniversario-dic': { salen: { osezno: 1 } },
};
const turnos = (de, k, navidad) => (navidad && TURNOS[`${de}>${k}-dic`]) || TURNOS[`${de}>${k}`];
export const fino = { holgados, alMueble, alPaso: () => {}, turnos };
