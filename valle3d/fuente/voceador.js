// El voceador del domingo (480): al salir de misa, el osezno vende el periódico del pueblo frente a la panadería. Lo levanta, lo anuncia y
// se agacha por otro. Los demás ya compraron el suyo y leen: cada quien pasa la hoja cuando termina.
import * as T from 'three';
import { arma, enCapa } from './enseres.js';
import { TOMA as V } from './gestos.js';
import { Modelo, paso, semilla } from './util.js';

const { sin, floor } = Math, PAPEL = '#fbf3df', PAPEL2 = '#ece0c4', TINTA = '#3b2f2b', GRIS = '#b3a58c', TEAL = '#2b8f8c', NARANJA = '#ee8a3a', MAD = '#b98147';
const ciclo = (t, c) => t - floor(t / c) * c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));

/** La primera plana, de frente a +z: el nombre, el dibujo del cerro y sus columnas. `an` y `al`, su tamaño. */
function plana(m, an, al, z = 0.7) {
  const raya = (x, y, w, h, c, dz = 0) => m.sin(() => m.bloque(w, h, 0.3, c, { x, y, z: z + dz, r: 0.1 }));
  raya(0, al * 0.4, an * 0.8, al * 0.09, TINTA);
  raya(0, al * 0.31, an * 0.84, al * 0.014, GRIS);
  raya(0, al * 0.12, an * 0.8, al * 0.27, '#bfe0dc');
  m.sin(() => m.pon(cerro(an * 0.62, al * 0.2), TEAL, { y: al * 0.0, z: z + 0.2 }).cil(an * 0.055, an * 0.055, 0.3, NARANJA, { x: an * 0.24, y: al * 0.19, z: z + 0.2, rx: Math.PI / 2, n: 16 }));
  for (const x of [-0.21, 0.21]) for (let i = 0; i < 5; i++) raya(an * x, al * (-0.1 - i * 0.075), an * (i === 4 ? 0.24 : 0.36), al * 0.022, GRIS);
}
function cerro(w, h) {
  const g = new T.Shape();
  g.moveTo(-w / 2, 0); g.lineTo(-w * 0.12, h); g.lineTo(w * 0.08, h * 0.5); g.lineTo(w * 0.2, h * 0.72); g.lineTo(w / 2, 0);
  g.closePath();
  return new T.ShapeGeometry(g);
}
/** Doblado por la mitad: el que se levanta para anunciarlo. En medidas de oso. */
export function doblado() {
  const m = new Modelo();
  m.en({ x: 9, y: 13, z: 5, rz: -0.1 }, () => {
    m.bloque(25, 31, 1.1, PAPEL, { r: 0.4 });
    m.sin(() => m.bloque(24, 30, 0.8, PAPEL2, { x: -0.5, y: -0.6, z: -0.8, r: 0.3 }));
    plana(m, 25, 31);
  });
  return enCapa(arma(m));
}
/** Abierto, entre las dos patitas: quien mira ve la primera plana; quien lee, lo de adentro. */
export function abierto() {
  const m = new Modelo();
  // Una sola hoja doblada en el medio: el pliegue queda entre las dos patitas y cada una sostiene su borde.
  m.en({ x: -20.5, y: 0.5, z: 3.5, rx: -0.42 }, () => { for (const k of [-1, 1]) m.en({ ry: 0.2 * k }, () => m.en({ x: 10.2 * k }, () => {
    m.bloque(20.6, 27, 0.7, PAPEL, { r: 0.2 });
    if (k > 0) plana(m, 20, 26, 0.45);
    else for (const x of [-0.24, 0.24]) for (let i = 0; i < 9; i++) m.sin(() => m.bloque(7.8, 0.8, 0.3, GRIS, { x: 20 * x, y: 10 - i * 2.4, z: 0.45, r: 0.1 }));
  })); });
  return enCapa(arma(m));
}
/** El cajón con los que faltan por vender y su piedra encima, para que no se los lleve el viento. En metros. */
function cajon() {
  const m = new Modelo(), az = semilla(17);
  for (let i = 0; i < 3; i++) for (const z of [-0.42, 0.42]) m.bloque(1.7, 0.16, 0.07, i % 2 ? MAD : '#a8703c', { y: 0.12 + i * 0.2, z, r: 0.02 });
  for (const x of [-0.82, 0.82]) for (let i = 0; i < 3; i++) m.bloque(0.07, 0.16, 0.8, i % 2 ? '#a8703c' : MAD, { x, y: 0.12 + i * 0.2, r: 0.02 });
  for (const x of [-0.8, 0.8]) for (const z of [-0.4, 0.4]) m.bloque(0.1, 0.64, 0.1, '#8a5230', { x, y: 0.32, z, r: 0.02 });
  m.bloque(1.72, 0.06, 0.9, MAD, { y: 0.62, r: 0.02 });
  for (const [x, n] of [[-0.42, 6], [0.42, 4]]) for (let i = 0; i < n; i++) m.bloque(0.72, 0.06, 0.62, i % 2 ? PAPEL2 : PAPEL, { x: x + (az() - 0.5) * 0.05, y: 0.69 + i * 0.066, z: (az() - 0.5) * 0.05, ry: (az() - 0.5) * 0.14, r: 0.02 });
  // El de encima se lee desde la plaza, y la piedra sujeta el otro montón.
  m.en({ x: -0.42, y: 0.69 + 6 * 0.066 - 0.022, rx: -Math.PI / 2, s: 0.023 }, () => plana(m, 28, 24, 0.4));
  m.pon(new T.SphereGeometry(0.15, 14, 10), '#8d8a84', { x: 0.44, y: 0.69 + 4 * 0.066 + 0.04, sy: 0.62, sz: 0.8 });
  return arma(m);
}

/** @param {any} c las manos del motor (momentos.js) @param {number} PISO el suelo de la plaza */
export function voceador({ pieza, lleva }, PISO) {
  // Seis segundos anunciándolo y tres para tomar otro. La patita libre se arrima a la boca, como quien llama.
  const VUELTA = 9, anuncia = (t) => {
    const u = ciclo(t, VUELTA), grita = entre(u, 0.3, 0.9, 5.4, 6.1), busca = entre(u, 6.2, 6.9, 7.7, 8.5), ondea = grita * (0.5 + 0.5 * sin(t * 4.6));
    return {
      propio: true, manos: [{ capas: [[V.junta, 1], [V.bocina, grita], [V.caja, busca]] }, { capas: [[V.vaso, 1], [V.pregon, grita * 0.9 + ondea * 0.1], [V.recibe, busca]] }],
      cielo: 0.26 * grita, baja: 0.62 * busca, gira: grita * 0.5 * sin(t * 0.7) + 0.55 * busca, mece: 0.7 * grita * sin(t * 4.6), brinca: u > 0.5 && u < 1.1 ? (u - 0.5) / 0.6 : 0,
    };
  };
  /** Lee: la cabeza baja, los ojos de un lado a otro, y cada tanto levanta la vista o se ríe de algo. */
  const lee = (f) => (t) => {
    const u = ciclo(t + f * 2.7, 15), pasa = entre(u, 7, 7.5, 7.9, 8.5), mira = entre(u, 10.6, 11.3, 13, 13.8);
    return { propio: true, manos: [{ capas: [[V.diario, 1], [V.junta, pasa * 0.7]] }, V.diario], baja: 0.34 * (1 - mira), gira: 0.1 * sin(t * 1.3 + f) * (1 - mira) + 0.45 * mira * (f % 2 ? 1 : -1), cielo: 0.1 * mira, mece: 0.25 * sin(t * 0.8 + f) };
  };
  const LEEN = ['abuela', 'cartero', 'maestra'];
  return () => ({
    estan: {
      osezno: [-33.4, 105.2, 0.05, anuncia], abuela: [-38.6, 102.0, 0.5, lee(0)], cartero: [-29.3, 102.8, -0.35, lee(1)], maestra: [-42.2, 104.2, 0.8, lee(2)],
      // La osezna viene por el de su casa: lo pide con la patita en alto.
      osezna: [-36.4, 106.6, 1.75, (t) => { const u = ciclo(t + 3, VUELTA), p = entre(u, 1, 1.6, 4.4, 5.2); return { manos: [V.junta, [V.junta, V.brindis, p]], cielo: 0.2, brinca: u > 1.4 && u < 2 ? (u - 1.4) / 0.6 : 0, mece: 0.4 * sin(t * 1.7) }; }],
    },
    saca: () => [pieza('periódicos', cajon, -31.0, PISO, 105.0, -0.14)],
    lleva: () => [lleva('osezno', 'periódico', 1, doblado, V.pregon), ...LEEN.map((q) => lleva(q, 'periódico abierto', 1, abierto, V.diario))],
  });
}
