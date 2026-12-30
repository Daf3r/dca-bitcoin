// (876) El anillo de piedra de un arco de medio punto: cuñas que se tocan y siguen la curva, apenas salidas del muro, con la clave un poco más alta. Detrás va una tira oscura, que es la
// junta. Lo usan el viaducto y los arcos de debajo del andén.
import * as T from 'three';

/** Del color más claro al menos, siempre por encima del muro: con uno igual al muro, el anillo parecía de piedras salteadas. */
const TONOS = ['#f1e6cc', '#e8dabc', '#ede0c4', '#e4d5b5'], JUNTA = '#a08d6c';
/** `r`, el radio del hueco; `n`, cuántas cuñas; `alto`, lo que miden hacia afuera; `clave`, lo que mide la de en medio; `sale`, lo que asoman del muro. */
export function anillo(r, { n = 13, alto = 0.5, clave = 0.68, sale = 0.045 } = {}) {
  const C = 3, junta = 0.03 / (r + alto / 2) / 2, medio = (n - 1) / 2;
  const cunas = Array.from({ length: n }, (_, k) => {
    const a0 = (k / n) * Math.PI + junta, a1 = ((k + 1) / n) * Math.PI - junta, r0 = r - 0.012, r1 = r + (k === medio ? clave : alto), h = k === medio ? sale + 0.03 : sale, P = [], I = [], pt = (q, i, z) => { const a = a0 + ((a1 - a0) * i) / C; return [Math.cos(a) * q, Math.sin(a) * q, z]; };
    const cara = (A, B, D, E) => { const b = P.length / 3; P.push(...A, ...B, ...D, ...E); I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    for (let i = 0; i < C; i++) { cara(pt(r0, i, h), pt(r1, i, h), pt(r1, i + 1, h), pt(r0, i + 1, h)); cara(pt(r1, i, h), pt(r1, i, 0), pt(r1, i + 1, 0), pt(r1, i + 1, h)); cara(pt(r0, i, 0), pt(r0, i, h), pt(r0, i + 1, h), pt(r0, i + 1, 0)); }
    cara(pt(r0, 0, 0), pt(r1, 0, 0), pt(r1, 0, h), pt(r0, 0, h)); cara(pt(r0, C, h), pt(r1, C, h), pt(r1, C, 0), pt(r0, C, 0));
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
  });
  const tira = new T.RingGeometry(r, r + alto - 0.02, n, 1, 0, Math.PI);
  /** Lo pone en `m`, con su centro en `x`, `y` y sobre la cara del muro, en `z`. `i` cambia el orden de los tonos. */
  return (m, { x = 0, y = 0, z = 0 }, i = 0) => {
    m.pon(tira, JUNTA, { x, y, z: z + 0.006, de: 'piedra' });
    cunas.forEach((g, k) => { m.pon(g, TONOS[(k * 3 + i) % 4], { x, y, z, de: 'piedra' }); });
  };
}
