// (563) Cada pestaña tiene su lugar: por donde va «Tú» para el Resumen, la laguna para Gráficos, la plaza para Historia y el viaducto para
// Movimientos. Al bajar a leer, de la escena queda a la vista solo una franja, la de abajo; aquí está desde dónde se mira cada lugar para que
// quepa entero en ella. El lienzo no cambia de tamaño: arriba de la franja sigue el mismo cuadro (monte y cielo), que se ve si se sube la página.
import * as T from 'three';
import { altura } from './terreno.js';

/**
 * `o`: el centro de la franja; `de`: desde dónde se mira (rumbo en radianes, 0 es de frente, y metros por encima); `lejos`: a cuántos metros.
 * `alto` y `ancho`: los metros que tienen que caber; en una franja muy ancha manda el alto, y en el teléfono, el ancho. `pie`: el centro en el
 * teléfono, si es otro.
 */
const LUGARES = {
  resumen: { o: null, de: [-0.24, 13], lejos: 60, alto: 11.8, ancho: 24 },
  graficos: { o: [36.5, 2, 95], pie: [36.2, 2, 95], de: [-0.06, 10], lejos: 58, alto: 7.6, ancho: 17 },
  historia: { o: [-37, 2, 102], de: [0.04, 13.5], lejos: 52, alto: 9.2, ancho: 21 },
  movimientos: { o: [-58, 9, 26], pie: [-63, 8.6, 26], de: [-0.12, 9], lejos: 74, alto: 12, ancho: 30 },
};
/** Lo que tapa abajo el borde redondo de la página (styles.css, 563). */
const HOJA = 17;
/**
 * @param {string} cual @param {{ an: number, al: number, pie: number, franja: number }} caja el lienzo, lo que tapa la barra y el alto de la franja, en píxeles
 * @param {{ x: number, y: number, z: number }} tu dónde va «Tú»
 * @param {{ p: number[], o: number[], fov: number } | undefined} fuera desde dónde se mira al pueblo, si hoy está en otro lado
 */
function toma(cual, { an, al, pie, franja: asoma }, tu, fuera) {
  const franja = asoma - HOJA;
  const L = LUGARES[cual], va = cual === 'historia' ? fuera : undefined;
  let { de: [g, sube], lejos, alto, ancho } = L, [x, y, z] = L.o ? (an < 1.6 * al && L.pie) || L.o : [tu.x + 0.8, tu.y + 3.9, tu.z];
  // Con el pueblo en otro lado, desde donde ya se le mira en «Recorrer el valle», pero a la altura de la gente: aquí no cabe lo que tiene encima. Sobre el agua
  // (los barquitos y el andén) no hay suelo que valga.
  if (va) { [x, y, z] = va.o; const suelo = altura(x, z); y = suelo > 0 ? Math.min(y, suelo + 2.1) : Math.max(y, 2.8); const [a, b, c] = [va.p[0] - x, va.p[1] - y, va.p[2] - z]; lejos = Math.hypot(a, b, c); g = Math.atan2(a, c); sube = b; alto = Math.max(8.2, Math.tan((va.fov * Math.PI) / 360) * lejos * 0.9); }
  const plano = Math.sqrt(Math.max(1, lejos * lejos - (va ? sube * sube : 0))), f = Math.min((franja / alto) * lejos, (an / ancho) * lejos), p = new T.Vector3(x + Math.sin(g) * plano, y + sube, z + Math.cos(g) * plano);
  // El eje de la cámara pasa por el medio de lo que la barra deja libre: se sube la mirada para que el lugar caiga en la franja.
  const t = Math.atan((al - HOJA - franja / 2 - (al - pie) / 2) / f) - Math.atan2(sube, plano), h = Math.cos(t) * lejos;
  return { p, o: new T.Vector3(p.x - Math.sin(g) * h, p.y + Math.sin(t) * lejos, p.z - Math.cos(g) * h), fov: T.MathUtils.radToDeg(2 * Math.atan((al - pie) / 2 / f)), aire: 0.15 };
}
/** Si es el lugar de una pestaña. */
export const esFranja = (cual) => cual in LUGARES;
/** La toma de una pestaña, o nada si `cual` no es una. */
export const franja = (cual, ...a) => (esFranja(cual) ? toma(cual, ...a) : null);
