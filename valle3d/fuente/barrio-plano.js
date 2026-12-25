// (631) El plano de la parte nueva del pueblo: dónde va cada casa, por dónde pasa la calle y qué se despeja. Aquí no se dibuja nada: lo leen las casas (barrio.js), lo
// sembrado (vegetacion.js) y los vecinos (vecindad.js). Cada sitio está medido contra las escenas de la plaza: ninguna pasa de x = −61 (docs/campamentos/630).
import { altura } from './terreno.js';

const { sin, cos, min, max } = Math;
/**
 * Cada casa: `paso`, el de app/static/pueblo-crece.js con el que llega; `w`, `d`, `h`, `alto`, ancho, fondo, pared y techo; `atras`, lo que hay en su patio. `fila`: el lugar que le toca entre
 * las cinco de la fila de arriba, que se levantan una por una. Van giradas cada una a su modo: en fila recta, desde la maqueta parecían una cuadrícula.
 */
export const CASAS = [
  { k: 'costura', paso: 'costura', x: -64.6, z: 55.3, ry: 0.1, color: '#c9addf', zoc: '#6c4a94', tejas: 'lila', atras: 'tendedero' },
  { k: 'heladeria', paso: 'heladeria', x: -71.5, z: 97.5, ry: 0.1, w: 4.2, d: 3.3, h: 3.4, quiosco: true, abre: 'heladera' },
  { k: 'floristeria', paso: 'floristeria', x: -82.4, z: 91, ry: 0.16, color: '#fbeedb', zoc: '#3f8f5a', tejas: 'pino', abre: 'florista', atras: 'semillero' },
  { k: 'familia', paso: 'familia', x: -32, z: 55.2, ry: -0.14, color: '#8fd6cf', zoc: '#2f8f9a', tejas: 'barro', atras: 'matas' },
  { k: 'relojeria', paso: 'relojeria', x: -89.4, z: 94, ry: 0.34, w: 4, d: 3.8, h: 5.4, alto: 1.7, color: '#f0dfb8', zoc: '#6b4a34', tejas: 'cafe', atras: 'barril' },
  { k: 'clinica', paso: 'clinica', x: -96.4, z: 95.6, ry: 0.2, w: 6, color: '#f4f8f6', zoc: '#1f8f8c', tejas: 'pino', atras: 'banca' },
  { k: 'carpinteria', paso: 'carpinteria', x: -55.6, z: 54.3, ry: -0.05, w: 6, d: 4.6, h: 3.1, madera: true, tejas: 'cafe', atras: 'lena' },
  { k: 'radio', paso: 'radio', x: -21, z: 57, ry: -0.2, w: 4.6, d: 3.8, h: 2.9, color: '#8a84dc', zoc: '#3d3a7a', tejas: 'azul', atras: 'barril' },
  { k: 'bomberos', paso: 'bomberos', x: -88.4, z: 75, ry: 0.12, w: 5.6, d: 4.4, h: 3.4, color: '#d9573f', zoc: '#7d2c20', tejas: 'cafe', atras: 'manguera' },
  { k: 'casa', paso: 'radio', x: -73.1, z: 56.8, ry: 0.2, color: '#e98f6f', zoc: '#8f4a3a', tejas: 'miel', semi: 2, atras: 'pila' },
  { k: 'casa', paso: 'gemelos', x: -47.4, z: 55.6, ry: 0.06, color: '#8fc3d8', zoc: '#4f6f8a', tejas: 'barro', semi: 5, atras: 'matas' },
  { k: 'casa', paso: 'bomberos', x: -39.8, z: 54.2, ry: -0.1, color: '#fbeedb', zoc: '#4c8f8a', tejas: 'pino', semi: 6, atras: 'tendedero' },
  { k: 'casa', paso: 'bomberos', x: -81.5, z: 58.8, ry: 0.13, color: '#f2bd4c', zoc: '#b0683a', tejas: 'cafe', semi: 1, atras: 'gallinero' },
  { k: 'casa', paso: 'arriba', fila: 0, x: -69.4, z: 46.4, ry: -0.08, color: '#7fcdb4', zoc: '#4c8f8a', tejas: 'miel', semi: 3, atras: 'pila' },
  { k: 'casa', paso: 'arriba', fila: 1, x: -52.8, z: 45.7, ry: 0.12, color: '#f2bd4c', zoc: '#b0683a', tejas: 'musgo', semi: 5, atras: 'gallinero' },
  { k: 'casa', paso: 'arriba', fila: 2, x: -37.3, z: 46.6, ry: -0.13, color: '#8fc3d8', zoc: '#4f6f8a', tejas: 'miel', semi: 2, atras: 'matas' },
  { k: 'casa', paso: 'arriba', fila: 3, x: -76.9, z: 45.2, ry: 0.16, color: '#f4b6a0', zoc: '#8f4a3a', tejas: 'cafe', semi: 4, atras: 'lena' },
  { k: 'casa', paso: 'arriba', fila: 4, x: -45, z: 45, ry: 0.02, color: '#fbeedb', zoc: '#7d3a2c', tejas: 'azul', semi: 7, atras: 'tendedero' },
  { k: 'casa', paso: 'ultima', x: -97, z: 77, ry: 0.22, color: '#e98f6f', zoc: '#4c8f8a', tejas: 'pino', semi: 6, atras: 'semillero' },
].map((c) => ({ w: 5.2, d: 4.2, h: 3, alto: 1.9, semi: 1, ...c }));
/** Un punto de la casa (`u` a lo ancho, `v` hacia el frente) en el valle, y a qué altura queda su piso. */
export const enCasa = ({ x, z, ry }, u, v) => [x + u * cos(ry) + v * sin(ry), z - u * sin(ry) + v * cos(ry)];
export const pisoDe = (c) => altura(c.x, c.z) + 0.05;

/** La calle nueva, de piedras: de la plaza a las filas de atrás, por delante de todas las puertas, y del cuartel a la calle. */
export const CALLE = [
  [[-62.4, 97.6], [-62.3, 90], [-63.4, 80], [-63.9, 71], [-63.7, 64.6], [-64.4, 60.6]],
  [[-64.4, 60.6], [-72, 61.8], [-79, 63.2], [-82.8, 66.8], [-83.6, 73], [-83.6, 80.6], [-86.1, 87.4], [-86.2, 97.2]],
  [[-64.4, 60.6], [-57, 59.4], [-49, 59.9], [-41, 58.9], [-33, 60], [-25.4, 61.4], [-20.4, 61.6]],
];
/** Por dónde se camina de verdad en dos tramos: por la calle de atrás, más cerca de las casas de enfrente, para pasar lejos de quien trabaja delante de su puerta; y entre la floristería y la relojería, por el medio. */
export const A_PIE = [[[-63.8, 61.3], [-57, 60.6], [-49, 60.7], [-43.5, 59.9], [-33.5, 60.75], [-27, 60.6]], [[-86.9, 88.5], [-85.6, 95.4]]];
/** El camino de la fila de arriba y el de la última casa: llegan con ellas. */
export const CALLE_ARRIBA = [[-60.2, 59.4], [-60.6, 53], [-61.6, 50.2]], CALLE_ULTIMA = [[-84.8, 80.4], [-90, 81.4], [-95.2, 81.2]];
export const FAROLES = [[-65.4, 64.2], [-65.7, 78.4], [-76.4, 60.6], [-44, 61.2], [-28, 62], [-75.9, 94.7], [-84.6, 99.2], [-84.2, 113.2]], FAROLES_ULTIMA = [[-93.4, 82.6], [-88.6, 82.2]];

/** Desde dónde se mira la calle: por delante, con el pueblo viejo asomando a la derecha; de pie, un poco más lejos. @param {number} as ancho entre alto */
export const miraLaCalle = (as) => (as < 1 ? { p: [-66, 14, 150], o: [-80, 5, 92], fov: 40 } : { p: [-62, 13, 147], o: [-77, 4.6, 92], fov: min(60, 37 * max(1, 1.7 / as)) });

/** Las obras de cada seis paradas, en el orden de `OBRAS`: dónde y hacia dónde miran, y cuánto despejan. */
export const SITIOS = { palomar: [-33, 77.5, 0, 1.6], horno: [-78, 96.5, 0.3, 1.9], pozo: [-88.5, 111.5, 0, 1.8], juegos: [-82, 119, 0.45, 3.4], pergola: [-97, 110.5, 0.9, 2.4], caballitos: [-81.5, 105.5, 0, 0] };
export const ARBOL = [-64, 108.6];

/** (622) Por donde andan los gemelos, en el prado de los juegos. En la maqueta ahí hay piedras y matas que la portada no tiene. */
export const dondeJuegan = (x, z, r) => Math.hypot(x + 89, z - 119.5) < 5.6 + r;

/** Qué hay que despejar con este pueblo: `(x, z, r) → ¿estorba?`. Una mata se quita cuando su sitio ya tiene estacas, y no antes. `va(c)`: por dónde va una casa, o `null`. */
export function despeja(va, { calle = false, arriba = false, ultima = false, obras = [], arbol = 0 }) {
  const l = CASAS.filter((c) => va(c) !== null), tramos = [...(calle ? [...CALLE, ...A_PIE] : []), ...(arriba ? [CALLE_ARRIBA] : []), ...(ultima ? [CALLE_ULTIMA] : [])].flatMap((p) => p.slice(1).map((b, i) => [p[i], b]));
  const claros = [...obras.map((k) => SITIOS[k]), ...(calle ? FAROLES : []).map(([x, z]) => [x, z, 0, 0.6]), ...(ultima ? FAROLES_ULTIMA : []).map(([x, z]) => [x, z, 0, 0.6]), ...(arbol ? [[...ARBOL, 0, 1.6 + arbol * 0.12]] : [])];
  return (x, z, r) => {
    for (const c of l) {
      const a = x - c.x, b = z - c.z, u = a * cos(c.ry) - b * sin(c.ry), v = a * sin(c.ry) + b * cos(c.ry), izq = c.k === 'bomberos' ? 2.4 : 0, der = c.k === 'radio' ? 1.6 : c.k === 'familia' ? 4 : 0;
      if (u > -c.w / 2 - 0.7 - izq - r && u < c.w / 2 + 0.7 + der + r && v > -c.d / 2 - (c.atras ? 2.3 : 0.7) - r && v < c.d / 2 + 2 + r) return true;
    }
    for (const [x0, z0, , k] of claros) if (k && Math.hypot(x - x0, z - z0) < k + r) return true;
    for (const [[ax, az], [bx, bz]] of tramos) {
      const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
      if (Math.hypot(x - ax - dx * t, z - az - dz * t) < 1 + r) return true;
    }
    return false;
  };
}
