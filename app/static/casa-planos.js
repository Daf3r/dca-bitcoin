// (575) Tu casa por dentro: dónde está cada cosa en la foto de la sala y qué deja cada meta en el estante. Lo usan la ventana (casa-dentro.js) y quien modela la
// sala (valle3d/fuente/casa.js): así las fotos y los botones no se separan. Solo cuentas: ni DOM ni red.
import { etapasHasta } from './lib.js';

const Z = -62, CAMARA = 1190;
/** Cada foto: lo que se ve de ella (`an`, `al`, y a qué altura mira la cámara), la ventana `V` (de qué a qué lado, el alféizar, dónde empieza el arco y hasta dónde sube) y el estante `E` (de qué a
 * qué lado, dónde va la primera tabla y cada cuánto va otra). En las medidas del valle: un oso de 100. */
export const PLANOS = {
  ancha: { an: 800, al: 470, mira: 133, V: { a: -252, b: -20, y0: 108, y1: 208, alto: 264 }, E: { a: 18, b: 280, y0: 34, paso: 60 }, suelo: 0 },
  alta: { an: 420, al: 800, mira: 200, V: { a: -128, b: 128, y0: 304, y1: 392, alto: 446 }, E: { a: -147, b: 147, y0: 18, paso: 62 }, suelo: -30 },
};
/** Dónde sale en la foto, en porcentaje, lo que está en (x, y) a esa profundidad. */
const enFoto = (p, x, y, z) => { const k = CAMARA / (CAMARA - z); return [50 + ((x * k) / p.an) * 100, 50 - (((y - p.mira) * k) / p.al) * 100]; };

/** El hueco de la ventana, con un poco de más por cada lado: el marco lo tapa. @returns {[number, number, number, number]} izquierda, arriba, ancho y alto, en % */
export function sitioVentana(plano) {
  const p = PLANOS[plano], [x0, y0] = enFoto(p, p.V.a - 3, p.V.alto + 3, Z), [x1, y1] = enFoto(p, p.V.b + 3, p.V.y0 - 3, Z);
  return [x0, y0, x1 - x0, y1 - y0];
}
/** El sitio del recuerdo `i` de los `n` que lleva la tabla `f` (0, la de abajo): izquierda, arriba, ancho, alto y dónde empieza la cifra, en %. */
export function sitioRecuerdo(plano, f, i, n) {
  const p = PLANOS[plano], { a, b, y0, paso } = p.E, ancho = (b - a - 14) / Math.max(5, n), x = (a + b) / 2 + (i - (n - 1) / 2) * ((b - a - 14) / n), y = y0 + f * paso;
  // Por encima de los ojos, el canto de la tabla tapa su fondo: ahí el recuerdo se apoya en el canto.
  const z = y > p.mira ? -23 : -36, [x0, arriba] = enFoto(p, x - ancho / 2, y + paso - 11, z), [x1, abajo] = enFoto(p, x + ancho / 2, y, z), [, canto] = enFoto(p, x, y - 0.6, -21);
  return [x0, arriba, x1 - x0, abajo - arriba, canto];
}

/** Lo que deja cada meta, en orden. El primer estante cuenta el camino, de abajo arriba como se sube: el bosque, el pueblo, el lago y la altura. */
export const RECUERDOS = [
  [['pina', 'La piña del pino'], ['brujula', 'La brújula'], ['pajarera', 'La pajarera'], ['taza', 'La taza de peltre'], ['farol', 'El farol'],
    ['pan', 'El canasto de pan'], ['trompo', 'El trompo'], ['ovillo', 'El ovillo'], ['guitarra', 'La guitarra'], ['buzon', 'El buzón'], ['campana', 'La campana'],
    ['velero', 'El velero'], ['caracol', 'El caracol'], ['pez', 'El pez de madera'], ['salvavidas', 'El salvavidas'], ['faro', 'El faro'],
    ['tren', 'El tren'], ['cabina', 'La cabina'], ['botas', 'Las botas'], ['catalejo', 'El catalejo'], ['maqueta', 'La montaña en miniatura']],
  [['globo', 'El globo terráqueo'], ['camara', 'La cámara'], ['radio', 'El radio'], ['marimba', 'La marimba'], ['tambor', 'El tambor'], ['reloj', 'El despertador'], ['avion', 'El avión'], ['aerostato', 'El globo'],
    ['piscucha', 'La piscucha'], ['ancla', 'El ancla'], ['cofre', 'El cofre'], ['telescopio', 'El telescopio'], ['caballo', 'El caballo de ajedrez'], ['planetario', 'El planetario'], ['cohete', 'El cohete'], ['moneda', 'El bitcoin']],
];
const FILAS = [[5, 6, 5, 5], [4, 4, 4, 4]];
/** Las tablas que se ven a la vez. */
export const TABLAS = 4;

/**
 * Lo que hay en el estante, en orden, con la tabla de cada cosa (la 0, la de abajo) y, al final, lo que sigue. Lo que una meta dejó se queda, aunque después el saldo baje: manda la primera
 * llegada. Desde 10 millones, cada campamento repite los objetos de la segunda hoja.
 * @param {{ m: number, fecha: string | null }[]} camino las metas del libro (`R.camino`)
 */
export function estante(camino) {
  const llego = new Map(camino.filter((q) => q.fecha && q.m >= 1e5).map((q) => [q.m, q.fecha])), ultima = Math.max(0, ...llego.keys());
  const todas = etapasHasta(Math.max(ultima, 1e5) * 10).filter((m) => m >= 1e5), sigue = todas.find((m) => m > ultima);
  const salida = [];
  let k = 0, n = 0, f = 0, f0 = 0, i = 0;
  for (const m of todas) {
    if (m > (sigue ?? ultima)) break;
    if (n === RECUERDOS[k].length) { k = 1; n = 0; f++; f0 = f; i = 0; }
    if (i === FILAS[k][f - f0]) { f++; i = 0; }
    const [cual, nombre] = RECUERDOS[k][n];
    if (llego.has(m) || m === sigue) salida.push({ m, k, n, f, i, de: FILAS[k][f - f0], cual, nombre, fecha: llego.get(m) ?? null });
    n++; i++;
  }
  return salida;
}
/** Cuántos campamentos se han pisado (100k, 1M, 10M, 100M): con cada uno la sala gana algo. */
export const nivelDeSala = (camino) => [1e5, 1e6, 1e7, 1e8].filter((m) => camino.some((q) => q.m === m && q.fecha)).length;
