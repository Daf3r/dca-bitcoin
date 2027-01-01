// Las Islas usan los horarios y las medidas del Libro. Solo cambian las posiciones de esta costa.
import { mezcla } from './util.js';
import { vistaTu } from './monte.js';
import { LETREROS as DE_SIEMPRE } from '../mundo.js';
export * from '../mundo.js';
export { PISA, ALZA } from './monte.js';

// Los dos globos siguen el cabo inferior sin torres intermedias. El andén superior es flotante.
export const CABLE_ARRIBA = [80.8, -14], POSTES = [], ALTO_ABAJO = 2.6, ALTO_ANDEN = 29.3;
export const RUTA_GLOBO = [[-7,102.4],[-8.5,107],[-14,111],[-27,112],[-41,108],[-46,96],[-46,80],[-46,63.5],[-37.6,49.4],[-26.4,36.6],[-15,43],[-6,58],[3,75],[3,90],[-3,98.6]];
export const ROTULOS = { c100k: [-1.6, -3.9], c1M: [-12, 7.2], b1M: [0, 3], cima: [-6.4, 16.2] };
// En el encuadre vertical el mástil queda centrado, debajo del saldo.
// A la derecha de la vela hay espacio para la cifra sin cubrir la bandera.
// En la vista ancha el mástil cae en el tercio derecho y conserva el ancla.
export const acomodaRotulo = (k, q, an, en) => {
  // El botón sigue el paño. «Tú» deja sitio para la pata y para el
  // borde de la etiqueta cuando el Libro la coloca bajo la peana.
  if (k === 'bcima') return en(q[0] < an * .6 ? -3.1 : -1.2, 15.65);
  if (k === 'tu') return en(5, 3.8);
  if (k === 'punto') return [q[0], q[1] + 4];
  if (k !== 'cima' || q[0] >= an * .6) return q;
  const [x, y] = en(6, 15.65);
  return [Math.min(an - 76, x), y, '0%'];
};
export const CABANA = false, OTRA_DETRAS = false, COPOS = false, AHORRA = true;
export const ENCUADRE = 890, BAJADA = 260 / 178, PRISA = 1.25;
export const TELE = { alto: 1048, paseo: { cumbre: [1.16, 0, -3.5] } };
export const CUMBRE = { p: [63, 53.2, 43], o: [49.8, 43.2, -11], fov: 39 };
export const VISTAS = {
  tu: vistaTu,
  plaza: { p: [-34.2, 12.4, 138.6], o: [-37.2, 4.9, 100], fov: 36 },
  escuela: { p: [18.2, 13.1, 101.8], o: [18.5, 9.12, 77], fov: 26 },
  milpa: { p: [10.4, 6, 122], o: [12.8, 2.1, 96], fov: 32 },
  laguna: { p: [63.56, 20.01, 55.51], o: [39.34, 21.52, 13.68], fov: 46 },
  playa: () => ({ p: [-63.5, 10.9, -16.2], o: [-70.6, 3.15, -46.8], fov: 35 }),
  tren: { p: [-70.6, 15.6, 72], o: [-59.4, 6.2, 30], fov: 39 },
};
// La cámara acompaña los giros de la amarra y se abre a la altura del timón.
export const GIRO = (L) => [[0,-.12],[20,.06],[46,.34],[70,-.12],[94,.06],[114,.26],[131,-.14],[156,.14],[192,-.12],[225,.23],[L,-.12]];
export const FAROLITO = 1.44, PATAS_CUELGAN = true;
export const AIRE = { dia: { cielo: ['#6aa3e0', '#9dc1ee', '#cfd4f4', '#fbdce4', '#ffd3b4'] } };
export const CUMULOS = [
  [-23.5, 390, 600, 66, 8, 32], [-14, 384, 650, 92, 9, 33], [-4.6, 389, 610, 58, 7, 34],
  [15.4, 386, 640, 84, 8, 36], [24.6, 390, 600, 60, 8, 37], [34, 385, 650, 100, 9, 38], [46, 389, 610, 76, 8, 39],
];
// Reflejo turquesa y rastros de espuma al borde del puerto.
export const MAR = {
  cabeza: '', borde: '',
  fondo: 'c = mix(c, c * vec3(.91,1.08,1.075), .74 * (1. - uNoche));',
  espuma: 'c += (.06+.13*(1.-uNoche))*uBrillo*smoothstep(.75,.93,ruido(q*.89+o*.6+t*.047))*(1.-smoothstep(.4,2.,abs(e)))*(1.-lejos);',
};
export const ALMENDRO = { en: [2.8, 97.6], pericos: [[3, 8.25, 98.9], [1.5, 8.2, 98.6], [4.4, 8.25, 98.6]], libre: [[2.8, 97.6, 3.8], [-15.4, 95.6, 3.4], [-13.7, 92.6, 4.2]] };
// (901) Un árbol redondo crecía alrededor del palo de las velas. (905) Y otro, detrás de la plaza, con la copa metida en la de al lado.
export const SEPARA_RAICES = [[25.378, 84.925, 3, 0], [42.32, 61.288, 205, -85, .05], [-17.692, 75.725, 10, 110, .05]];
export const GATO = {
  tejado: { en: [-30.35, 6.15, 91.5, .05], baja: [[-30.35, 4.903, 89.6], [-30.35, .42, 87.4]], via: [] },
  rosada: { en: [-22.2, 6.526, 68.62, .1], baja: [[-22.2, 5, 66.6], [-22.2, 1.18, 64.2]], via: [] },
  estacion: { en: [78.36,29.36,-15.49,.1], baja: [[77.6,29.434,-15.23],[77,29.508,-14.91],[76.5,29.581,-14.67],[75.83,29.654,-14.32],[75.35,29.728,-14.12],[75.06,29.8,-14]], via: [[74.6,-14],[72,-13.8]], llano: 29.8 },
  // (901) Delante del torno, en el borde de las tablas: donde estaba, el torno le quedaba encima. Baja al pasto y dobla por fuera de la pared.
  cabana: { en: [-18.21,22.9,16.01,.3], baja: [[-18.35,22.578,16.75],[-20.13,22.253,15.73],[-20.53,21.994,14.93]], via: [[-20.8,14],[-20.73,13]], llano: 21.95 },
  // La orilla de la laguna baja más que en el valle: el segundo brinco va donde ya hay arena, antes del pasto.
  barca: { en: [-0.86, 0.02, 0, 0.25], baja: [[30, 0.27, 98], [27.6, 0.09, 101.2]], via: [[26.3, 103], [21.6, 106], [19.6, 109.4], [22.4, 111.3], [25.6, 110.9]], v: 3.2 },
};
// Los farolitos trazan el espacio entre las torres del puerto y la primera isla.
export const SUBEN = (i,w,t) => [mezcla(-36+i*2,-36+i*1.65,w**1.25)+.9*Math.sin(t*.8+i*2),mezcla(4.5,40+i%3*4,w),mezcla(101,30,w)];
export { SUELO } from './tierra.js';
/** (902) El huerto, un metro más cerca del camino: junto a la falda, el pasto le tapaba una esquina a la tierra. */
export const HUERTO = { x: -3.15, z: 80.7, ry: 0.04, an: 6, al: 4.8, claro: 2.6 }, MIRADOR_HUERTO = { p: [2.9, 9.4, 103.7], o: [-3, 2.5, 81.2], fov: 27 };
/** (902) Desde el muelle el camino va sobre tablas, y ahí un letrero de etapa solo cabe en estos sitios: buscados con los rayos de tests/la_subida.mjs, lejos de los faroles y de
 * los puestos de la tripulación, y sin que uno le tape la cifra a otro desde la portada. */
export const LETREROS = { ...DE_SIEMPRE, entre: 8, cuida: true, raiz: 0.3, sobre: [
  [81.3, -1.5, -0.62], [85, 1.8, -0.8], [90, 3.4, -1.02], [99.5, -1.4, 0.59], [101.5, 2.3, 0.2], [121.5, 1.4, -0.34], [129.5, 2.3, 0.73],
  [131, -3, 0.1], [141.5, 1.6, -0.38], [151.5, -1.6, -0.1], [159, -1.8, 0.28], [164, -2.3, -0.22], [189.5, 1.4, 0], [198, 1.4, -0.24],
  [204.5, 3, 0.89], [209.5, 1.5, -0.34], [214.5, -2.6, -0.11], [234.5, -1.4, -0.29], [244, 1.5, -1.08], [248.5, -1.5, 0.78], [250, 3.4, -0.43], [257.5, -1.3, 0.59],
] };
