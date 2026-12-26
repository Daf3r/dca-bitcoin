// (659) Los campos del reino, del pueblo al pie del castillo: por dónde va cada muro, la ruina, la lavanda y sus faroles. Aquí no se dibuja nada: lo leen campo.js, que lo
// levanta, y vegetacion.js, que no siembra encima.
const { hypot, max, min, sin, cos } = Math;

/** Los muros bajos: sus puntos [x, z], y `paso`, entre qué puntos se abre para que pase el caminito. */
export const MUROS = [
  { p: [[-8, 55.6], [-4.6, 54.7], [-0.6, 54.3], [4, 54], [9.4, 53.4], [15, 53.1], [20.4, 52.8], [25.8, 52.2]], alto: 0.95 },
  { p: [[-5.6, 71.5], [-4.3, 70.8], [-2.3, 69.8], [0.4, 68.9], [4.2, 68.2], [8.4, 67]], alto: 0.9, paso: [1, 2] },
];
/** Los setos, podados bajos: el que separa la escuela del prado, y el del campo de arriba. */
export const SETOS = [{ p: [[8.9, 82.2], [8.7, 78], [8.8, 74], [9, 70.4]], alto: 1.15 }];
/** Las ruinas de la ermita: el centro, hacia dónde miran, y a qué altura quedó su piso. */
export const RUINA = { x: 4.4, z: 60.8, ry: -0.16, y: 8.15, r: 4.4 };
/** El caminito de piedras, del sendero a la ermita. */
export const VEREDA = [[-6.3, 73], [-4.6, 71.6], [-3.3, 70.3], [-1.6, 68.2], [0.4, 66.4], [2.6, 65.2], [3.9, 64.6]];
/** La lavanda, por surcos que siguen la ladera: [x desde, x hasta, z a la izquierda, z a la derecha]. */
export const LAVANDA = [0, 1, 2, 3, 4, 5].map((i) => [-8.6 + i * 0.72 + (i > 3 ? 0.5 : 0), 0.3 - i * 0.18, 57.4 + i * 1.62, 56.4 + i * 1.62]);
/** Los almiares del campo de arriba: [x, z, tamaño]. */
export const ALMIARES = [[17.4, 47.6, 1], [21.3, 48.8, 0.86], [24.6, 46.9, 0.95]];

/** Los faroles: [x, y, z, hasta dónde alumbra]. En la entrada del caminito, en la ventana de la ermita, donde el muro de arriba toca el sendero y en el campo de los almiares. */
export const FAROLES = [[-4.4, 3.45, 71, 8], [4.68, 11.05, 59.2, 9.5], [-8.1, 7.85, 55.8, 7.5], [15, 14.35, 53.3, 8.5]];

const tramo = (x, z, l) => l.reduce((d, b, i) => { if (!i) return d; const [ax, az] = l[i - 1], dx = b[0] - ax, dz = b[1] - az, t = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return min(d, hypot(x - ax - dx * t, z - az - dz * t)); }, 99);
/** Las torres de las orillas del pueblo y las paredes donde el azar dejaba una mata o un árbol a medio meter: [x, z, radio]. */
const PAREDES = [[-13.2, 78.5, 2.1], [-86.5, 69, 2.2], [-17.2, 92.4, 0.8], [-67.2, 70.2, 1.3], [-69.3, 84.2, 0.8], [51.7, 50, 0.5]];
/** Lo sembrado al azar no se mete en una pared, en un muro, en la ermita, en la lavanda ni en el caminito. */
export const enCampo = (x, z, r = 0) => PAREDES.some(([a, b, k]) => hypot(x - a, z - b) < k + r) || z > 40 && z < 86 && (hypot(x - RUINA.x, z - RUINA.z) < RUINA.r + r || (z > RUINA.z && z < 72 && Math.abs(x - RUINA.x - 0.8) < 3.4 + r * 0.6)
  || [...MUROS, ...SETOS].some(({ p }) => tramo(x, z, p) < 0.75 + r * 0.8) || tramo(x, z, VEREDA) < 0.7 + r * 0.8 || ALMIARES.some(([a, b, k]) => hypot(x - a, z - b) < 1.5 * k + r) || (x > -9.4 - r && x < 1 + r && z > 55.6 - r && z < 66.8 + r));
/** De las medidas de la ermita al valle. */
export const enRuina = (u, v) => [RUINA.x + u * cos(RUINA.ry) + v * sin(RUINA.ry), RUINA.z - u * sin(RUINA.ry) + v * cos(RUINA.ry)];
