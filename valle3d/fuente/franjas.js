// (563) Cada pestaña tiene su lugar: por donde va «Tú» para el Resumen, la laguna para Gráficos, la plaza para Historia y el viaducto para
// Movimientos. Al bajar a leer, de la escena queda a la vista solo una franja, la de abajo; aquí está desde dónde se mira cada lugar para que
// quepa entero en ella. El lienzo no cambia de tamaño: arriba de la franja sigue el mismo cuadro (monte y cielo), que se ve si se sube la página.
import * as T from 'three';

/**
 * `o`: el centro de la franja; `de`: desde dónde se mira (rumbo en radianes, 0 es de frente, y metros por encima); `lejos`: a cuántos metros.
 * `alto` y `ancho`: los metros que tienen que caber; en una franja muy ancha manda el alto, y en el teléfono, el ancho. `pie`: el centro en el
 * teléfono, si es otro.
 */
const LUGARES = {
  resumen: { o: null, de: [-0.24, 13], lejos: 60, alto: 11.4, ancho: 24 },
  graficos: { o: [36.5, 2, 95], pie: [36.2, 2, 95], de: [-0.06, 10], lejos: 58, alto: 7.6, ancho: 17 },
  historia: { o: [-37, 2.6, 101], de: [0.04, 13.5], lejos: 52, alto: 7.8, ancho: 19 },
  movimientos: { o: [-58, 9, 26], pie: [-63, 8.6, 26], de: [-0.12, 9], lejos: 74, alto: 12, ancho: 30 },
};
/**
 * @param {string} cual @param {{ an: number, al: number, pie: number, franja: number }} caja el lienzo, lo que tapa la barra y el alto de la franja, en píxeles
 * @param {{ x: number, y: number, z: number }} tu dónde va «Tú»
 * @param {{ p: number[], o: number[] } | undefined} fuera desde dónde se mira al pueblo, si hoy está en otro lado
 */
function toma(cual, { an, al, pie, franja }, tu, fuera) {
  const L = LUGARES[cual], { de: [, sube], lejos, alto, ancho } = L, va = cual === 'historia' && fuera, g = va ? Math.atan2(va.p[0] - va.o[0], va.p[2] - va.o[2]) : L.de[0];
  const [x, y, z] = va ? va.o : L.o ? (an < 1.6 * al && L.pie) || L.o : [tu.x + 0.8, tu.y + 3.1, tu.z], f = Math.min((franja / alto) * lejos, (an / ancho) * lejos);
  const p = new T.Vector3(x + Math.sin(g) * lejos, y + sube, z + Math.cos(g) * lejos);
  // El eje de la cámara pasa por el medio de lo que la barra deja libre: se sube la mirada para que el lugar caiga en la franja.
  const t = Math.atan((al - franja / 2 - (al - pie) / 2) / f) - Math.atan2(sube, lejos), h = Math.cos(t) * lejos;
  return { p, o: new T.Vector3(p.x - Math.sin(g) * h, p.y + Math.sin(t) * lejos, p.z - Math.cos(g) * h), fov: T.MathUtils.radToDeg(2 * Math.atan((al - pie) / 2 / f)), aire: 0.15 };
}
/** La toma de una pestaña, o nada si `cual` no es una. */
export const franja = (cual, ...a) => (cual in LUGARES ? toma(cual, ...a) : null);
